import type { ChatButtonsMessage, ChatListMessage, ChatMessage } from './types';

/**
 * Channel adapter boundary.
 *
 * The flow engine emits neutral ChatMessages. An adapter enforces its
 * channel's limits and renders:
 *   - WebAdapter (now): clamped/truncated copies for the on-site panel.
 *   - WhatsAppAdapter (later, src/chat/whatsapp-adapter.ts): maps buttons →
 *     reply buttons (≤3, titles ≤20 chars), lists → list messages (≤10 rows),
 *     cards → carousel template (WhatsApp requires 2–10 cards; a single match
 *     must be sent as a single-card/image template instead), text → text.
 */

export interface ChannelAdapter {
  readonly channel: string;
  render(messages: ChatMessage[]): ChatMessage[];
}

export const truncateLabel = (label: string, max = 20): string =>
  label.length > max ? `${label.slice(0, max - 1).trimEnd()}…` : label;

function renderButtons(m: ChatButtonsMessage): ChatButtonsMessage {
  return { ...m, options: m.options.slice(0, 3).map((o) => ({ ...o, label: truncateLabel(o.label) })) };
}

function renderList(m: ChatListMessage): ChatListMessage {
  return { ...m, options: m.options.slice(0, 10) };
}

export const webAdapter: ChannelAdapter = {
  channel: 'web-preview',
  render(messages) {
    return messages.map((m) => {
      if (m.kind === 'buttons') return renderButtons(m);
      if (m.kind === 'list') return renderList(m);
      return m;
    });
  },
};

/** Free-text understanding hook for a future AI/NLU provider.
 *  Scripted logic only today: free text is acknowledged and the user is
 *  steered back to the buttons/list of the current step. */
export interface NluIntent {
  intent: 'unknown' | 'greeting' | 'agent' | 'stop';
  confidence: number;
}

export interface FreeTextParser {
  parse(text: string): NluIntent;
}

export const scriptedParser: FreeTextParser = {
  parse(text: string): NluIntent {
    const t = text.toLowerCase().trim();
    if (/\b(agent|human|person|call me|real person)\b/.test(t)) return { intent: 'agent', confidence: 0.9 };
    if (/\b(stop|quit|end|bye)\b/.test(t)) return { intent: 'stop', confidence: 0.9 };
    if (/\b(hi|hello|hey)\b/.test(t)) return { intent: 'greeting', confidence: 0.8 };
    return { intent: 'unknown', confidence: 0 };
  },
};
