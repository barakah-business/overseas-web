'use server';

/**
 * Chat server actions — the server half of the channel boundary.
 * The client sends the full session state each turn; this action validates
 * it (Zod), loads live DB context (countries + active properties only),
 * runs the pure flow engine, adapts messages for the web channel, and
 * persists a chat lead when the flow finishes (admins-only collection).
 * If the DB is unconfigured the preview chat still works but no lead is
 * saved (leadSaved=false) — same contract as the forms pipeline.
 */
import { headers } from 'next/headers';
import { z } from 'zod';
import { getPayloadClient, hasDatabaseConfig } from '@/src/server/payload';
import { getMarkets, getProperties } from '@/src/server/queries';
import { advance, initialState, startMessages } from './flow';
import { webAdapter, scriptedParser } from './adapter';
import { scoreLead } from './scoring';
import type { AdvanceResult, ChatContext, ChatInput, ChatState } from './types';

const stateSchema = z.object({
  step: z.enum(['consent', 'intent', 'country', 'city', 'propertyType', 'budget', 'bedrooms', 'timeline', 'matches', 'noMatches', 'outcome', 'done']),
  answers: z.record(z.unknown()).transform((v) => v as ChatState['answers']),
  identity: z
    .object({
      name: z.string().max(100).optional(),
      phone: z.string().max(32).optional(),
      phoneCountryCode: z.string().max(8).optional(),
      source: z.string().max(300).optional(),
    })
    .default({}),
  history: z.array(z.string()).max(30).default([]),
  done: z.boolean().default(false),
  stopped: z.boolean().optional(),
  leadSaved: z.boolean().default(false),
  followUpSent: z.boolean().default(false),
});

const inputSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('answer'), value: z.string().min(1).max(120) }),
  z.object({ type: z.literal('back') }),
  z.object({ type: z.literal('restart') }),
  z.object({ type: z.literal('stop') }),
  z.object({ type: z.literal('agent') }),
  z.object({ type: z.literal('followup') }),
  z.object({ type: z.literal('showClosest') }),
]);

const startSchema = z.object({
  name: z.string().max(100).optional(),
  phone: z.string().max(32).optional(),
  phoneCountryCode: z.string().max(8).optional(),
  source: z.string().max(300).optional(),
});

async function buildContext(): Promise<ChatContext> {
  const [markets, properties] = await Promise.all([getMarkets(), getProperties()]);
  const live = markets.filter((m) => m.status === 'live');
  const citiesByCountry: Record<string, string[]> = {};
  for (const m of live) {
    const cities = [...new Set(properties.filter((p) => p.marketId === m.id).map((p) => p.city))].sort();
    citiesByCountry[m.id] = cities;
  }
  return { countries: live.map((m) => ({ id: m.id, label: m.label })), citiesByCountry };
}

function makeTicket(): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `OPBC-CHAT-${new Date().getFullYear()}-${rand}`;
}

/* In-memory rate limit per IP (single replica — same caveat as forms). */
const buckets = new Map<string, number[]>();
async function rateLimited(): Promise<boolean> {
  let ip = 'unknown';
  try {
    const h = await headers();
    ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown';
  } catch { /* ignore */ }
  const now = Date.now();
  const hits = (buckets.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  hits.push(now);
  buckets.set(ip, hits);
  return hits.length > 60;
}

async function saveLead(state: ChatState): Promise<boolean> {
  if (!hasDatabaseConfig() || state.leadSaved) return false;
  if (state.answers.consent !== true) return false;
  try {
    const payload = await getPayloadClient();
    const complete = Boolean(state.answers.outcome);
    const { score } = scoreLead(state.answers, complete);
    await payload.create({
      collection: 'chat-leads',
      data: {
        ticketNumber: makeTicket(),
        channel: 'web-preview',
        fullName: state.identity.name || undefined,
        phoneCountryCode: state.identity.phoneCountryCode || undefined,
        phone: state.identity.phone || undefined,
        consentChat: true,
        consentAt: new Date().toISOString(),
        answers: state.answers as never,
        score,
        status: 'new',
        sourcePage: state.identity.source || undefined,
      },
      overrideAccess: true,
      depth: 0,
    });
    return true;
  } catch {
    return false;
  }
}

export async function startChat(raw: unknown): Promise<AdvanceResult> {
  const parsed = startSchema.safeParse(raw ?? {});
  const identity = parsed.success ? parsed.data : {};
  const ctx = await buildContext();
  const state = initialState(identity);
  return { state, messages: webAdapter.render(startMessages(state, ctx)), leadSaved: false };
}

export async function advanceChat(rawState: unknown, rawInput: unknown): Promise<AdvanceResult | { error: string }> {
  const s = stateSchema.safeParse(rawState);
  const i = inputSchema.safeParse(rawInput);
  if (!s.success || !i.success) return { error: 'Invalid chat state.' };
  if (await rateLimited()) return { error: 'Too many messages — please pause a moment.' };

  const ctx = await buildContext();
  const properties = await getProperties();

  // Free-text seam: answers always arrive as option ids from the UI today.
  // A future AI parser maps raw text → answer value here (see adapter.ts).
  void scriptedParser;

  const result = advance(s.data as ChatState, i.data as ChatInput, ctx, properties);
  let leadSaved = result.state.leadSaved;
  if (result.state.done && !leadSaved) {
    leadSaved = await saveLead({ ...result.state, leadSaved: false });
  }
  return {
    state: { ...result.state, leadSaved },
    messages: webAdapter.render(result.messages),
    leadSaved,
  };
}
