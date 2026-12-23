'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, MessageCircle, RotateCcw, Square, User, X } from 'lucide-react';
import Image from 'next/image';
import { advanceChat, startChat } from '@/src/chat/actions';
import type { ChatInput, ChatMessage, ChatState } from '@/src/chat/types';
import { cn } from '@/lib/utils';

interface OpenDetail {
  name?: string;
  phone?: string;
  phoneCountryCode?: string;
  source?: string;
}

type TranscriptItem =
  | { kind: 'bot'; message: ChatMessage }
  | { kind: 'user'; label: string };

/**
 * Web preview of the future WhatsApp qualification assistant.
 * Opens on the `ax:open-chat` event (after enquiry submission, or from any
 * "WhatsApp us" button). All flow/matching logic runs server-side
 * (src/chat) — this component only renders adapter messages and forwards
 * option ids. Clearly labelled as a preview; no real WhatsApp is used.
 */
export default function LeadChat() {
  const [open, setOpen] = useState(false);
  const [transcript, setTranscript] = useState<TranscriptItem[]>([]);
  const [state, setState] = useState<ChatState | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const prevOverflow = useRef('');

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = ((e as CustomEvent<OpenDetail>).detail ?? {}) as OpenDetail;
      setOpen(true);
      setTranscript([]);
      setError('');
      setBusy(true);
      startChat({
        name: detail.name,
        phone: detail.phone,
        phoneCountryCode: detail.phoneCountryCode,
        source: detail.source ?? (typeof window !== 'undefined' ? window.location.pathname : undefined),
      })
        .then((res) => {
          setState(res.state);
          setTranscript(res.messages.map((message) => ({ kind: 'bot' as const, message })));
        })
        .catch(() => setError('The chat preview could not start. Please use the enquiry form instead.'))
        .finally(() => setBusy(false));
    };
    window.addEventListener('ax:open-chat', onOpen);
    return () => window.removeEventListener('ax:open-chat', onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    prevOverflow.current = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const t = setTimeout(() => closeRef.current?.focus(), 80);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = prevOverflow.current;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [transcript, busy, open]);

  const send = useCallback(
    async (input: ChatInput, userLabel?: string) => {
      if (!state || busy) return;
      if (userLabel) setTranscript((t) => [...t, { kind: 'user', label: userLabel }]);
      setBusy(true);
      setError('');
      try {
        const res = await advanceChat(state, input);
        if ('error' in res) {
          setError(res.error);
          return;
        }
        setState(res.state);
        setTranscript((t) => [...t, ...res.messages.map((message) => ({ kind: 'bot' as const, message }))]);
      } catch {
        setError('Something interrupted the chat — you can restart, or talk to an agent.');
      } finally {
        setBusy(false);
      }
    },
    [state, busy],
  );

  if (!open) return null;

  const lastBot = [...transcript].reverse().find((t) => t.kind === 'bot');
  const interactive = !busy && state && !state.done;
  const showFollowUp = Boolean(state?.done && !state.followUpSent);

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center sm:items-center sm:justify-end sm:p-4" role="dialog" aria-modal="true" aria-label="Property assistant chat preview">
      <button aria-label="Close chat preview" onClick={close} className="absolute inset-0 bg-[#0B1F2A]/70 backdrop-blur-sm" />
      <div className="relative flex h-[100dvh] w-full max-w-[26rem] flex-col overflow-hidden bg-[#ECE5DD] shadow-2xl sm:h-[min(42rem,92dvh)] sm:rounded-[20px]">
        {/* Header */}
        <div className="flex items-center gap-3 bg-[#075E54] px-4 py-3 text-white">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15" aria-hidden="true">
            <MessageCircle className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold leading-tight">OPBC Assistant</p>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#25D366]">Preview — not live WhatsApp</p>
          </div>
          <button ref={closeRef} type="button" onClick={close} aria-label="Close chat" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-white/10">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Transcript */}
        <div ref={scrollRef} className="flex-1 space-y-2.5 overflow-y-auto px-3 py-4" aria-live="polite">
          {transcript.map((item, i) => {
            if (item.kind === 'user') {
              return (
                <div key={i} className="flex justify-end">
                  <p className="max-w-[80%] whitespace-pre-line rounded-[14px] rounded-br-[4px] bg-[#DCF8C6] px-3.5 py-2.5 text-[14px] leading-snug text-[#111B21] shadow-sm">{item.label}</p>
                </div>
              );
            }
            const m = item.message;
            const isLast = item === lastBot;
            return (
              <div key={i} className="flex justify-start">
                <div className="max-w-[85%]">
                  <div className="rounded-[14px] rounded-bl-[4px] bg-white px-3.5 py-2.5 text-[14px] leading-snug text-[#111B21] shadow-sm">
                    <p className="whitespace-pre-line">{m.body}</p>
                    {m.kind === 'cards' ? (
                      <span className="mt-2.5 flex snap-x gap-2 overflow-x-auto pb-1">
                        {m.cards.map((c) => (
                          <span key={c.id} className="block w-[220px] shrink-0 snap-start overflow-hidden rounded-[12px] border border-black/10 bg-white">
                            {c.image ? (
                              <span className="relative block aspect-[16/10] w-full">
                                <Image src={c.image} alt={c.title} fill sizes="220px" className="object-cover" unoptimized={c.image.startsWith('http')} />
                              </span>
                            ) : null}
                            <span className="block p-3">
                              <span className="block truncate text-[13px] font-bold text-[#111B21]">{c.title}</span>
                              <span className="block text-[12px] text-black/60">{c.city}, {c.country}</span>
                              <span className="mt-1 block text-[12px] font-semibold text-[#075E54]">{c.priceLabel}</span>
                              <span className="block truncate text-[11px] text-black/50">{c.meta}</span>
                              <a href={c.href} onClick={() => setOpen(false)} className="mt-2 inline-flex min-h-[36px] items-center text-[12px] font-bold uppercase tracking-[0.08em] text-[#075E54] underline underline-offset-2">
                                View property
                              </a>
                            </span>
                          </span>
                        ))}
                      </span>
                    ) : null}
                  </div>
                  {isLast && interactive && m.kind === 'buttons' ? (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {m.options.map((o) => (
                        <button
                          key={o.id}
                          type="button"
                          disabled={busy}
                          onClick={() => send({ type: 'answer', value: o.id }, o.label)}
                          className="min-h-[44px] rounded-full bg-white px-4 text-[13px] font-semibold text-[#075E54] shadow-sm ring-1 ring-black/10 transition-colors hover:bg-[#DCF8C6] disabled:opacity-50"
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  ) : null}
                  {isLast && interactive && m.kind === 'list' ? (
                    <div className="relative mt-1.5">
                      <select
                        aria-label="Choose an option"
                        defaultValue=""
                        disabled={busy}
                        onChange={(e) => {
                          const opt = m.options.find((o) => o.id === e.target.value);
                          if (opt) void send({ type: 'answer', value: opt.id }, opt.label);
                          e.target.value = '';
                        }}
                        className="min-h-[44px] w-full appearance-none rounded-full bg-white py-2.5 pl-4 pr-10 text-[13px] font-semibold text-[#075E54] shadow-sm ring-1 ring-black/10 disabled:opacity-50"
                      >
                        <option value="" disabled>{m.buttonLabel}</option>
                        {m.options.map((o) => (
                          <option key={o.id} value={o.id}>{o.label}</option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#075E54]" aria-hidden="true" />
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
          {busy ? (
            <div className="flex justify-start" aria-label="Assistant is typing">
              <p className="rounded-[14px] rounded-bl-[4px] bg-white px-4 py-3 text-[14px] text-black/50 shadow-sm">…</p>
            </div>
          ) : null}
          {error ? (
            <p role="alert" className="rounded-[12px] bg-[#b03a2e]/10 px-3.5 py-2.5 text-[13px] font-medium text-[#8f2d23]">{error}</p>
          ) : null}
          {showFollowUp ? (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                disabled={busy}
                onClick={() => send({ type: 'followup' })}
                className="min-h-[44px] rounded-full bg-[#075E54] px-4 text-[13px] font-semibold text-white shadow-sm disabled:opacity-50"
              >
                Simulate: follow-up one day later
              </button>
            </div>
          ) : null}
        </div>

        {/* Persistent controls */}
        <div className="flex gap-1.5 border-t border-black/10 bg-white px-3 py-2.5">
          <button type="button" disabled={busy || !state || state.history.length === 0} onClick={() => send({ type: 'back' })} className={cn(ctrlCls)} aria-label="Go back one question">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <button type="button" disabled={busy || !state} onClick={() => send({ type: 'restart' })} className={ctrlCls}>
            <RotateCcw className="h-4 w-4" /> Restart
          </button>
          <button type="button" disabled={busy || !state || state.done} onClick={() => send({ type: 'stop' }, 'Stop')} className={ctrlCls}>
            <Square className="h-4 w-4" /> Stop
          </button>
          <button type="button" disabled={busy || !state || state.done} onClick={() => send({ type: 'agent' }, 'Talk to an agent')} className={cn(ctrlCls, 'text-[#075E54]')}>
            <User className="h-4 w-4" /> Agent
          </button>
        </div>
        <p className="bg-white px-3 pb-2.5 text-center text-[11px] leading-snug text-black/45">
          Prototype preview — the real assistant will run on WhatsApp. Your enquiry-form details are already linked if you arrived from the form.
        </p>
      </div>
    </div>
  );
}

const ctrlCls =
  'inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full px-2 text-[12px] font-bold uppercase tracking-[0.06em] text-[#111B21] ring-1 ring-black/10 transition-colors hover:bg-[#DCF8C6] disabled:opacity-40';
