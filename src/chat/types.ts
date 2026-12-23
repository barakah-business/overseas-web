/**
 * Lead-qualification chat — shared types.
 *
 * The flow engine (flow.ts) produces platform-neutral messages; a channel
 * adapter (adapter.ts) renders them. The web adapter renders today; a
 * WhatsApp Cloud API adapter will render the same messages later.
 * Limits mirror WhatsApp: ≤3 reply buttons, ≤10 list rows, ≤20-char button
 * labels, 2–10 carousel cards on WhatsApp (web renders 1–3).
 */

export type ChatTextMessage = { kind: 'text'; body: string };

export interface ChatButtonsMessage {
  kind: 'buttons';
  body: string;
  /** ≤3 items, labels ≤20 chars (enforced by the adapter). */
  options: { id: string; label: string }[];
}

export interface ChatListMessage {
  kind: 'list';
  body: string;
  buttonLabel: string;
  /** ≤10 rows. */
  options: { id: string; label: string; description?: string }[];
}

export interface ChatPropertyCard {
  id: string;
  title: string;
  city: string;
  country: string;
  image: string;
  href: string;
  /** e.g. "Price on request" or "From AED 850,000" — never invented. */
  priceLabel: string;
  meta: string;
}

export interface ChatCardsMessage {
  kind: 'cards';
  body: string;
  cards: ChatPropertyCard[];
}

export type ChatMessage = ChatTextMessage | ChatButtonsMessage | ChatListMessage | ChatCardsMessage;

export type ChatStep =
  | 'consent'
  | 'intent'
  | 'country'
  | 'city'
  | 'propertyType'
  | 'budget'
  | 'bedrooms'
  | 'timeline'
  | 'matches'
  | 'noMatches'
  | 'outcome'
  | 'done';

export interface ChatAnswers {
  consent?: boolean;
  intent?: 'live' | 'invest';
  countryId?: string;
  countryLabel?: string;
  /** 'anywhere' or a city name present in the property data. */
  city?: string;
  propertyType?: string;
  budgetId?: string;
  budgetLabel?: string;
  bedrooms?: string;
  timelineId?: string;
  timelineLabel?: string;
  outcome?: 'viewing' | 'call' | 'agent';
  matchedPropertyIds?: string[];
}

export interface ChatIdentity {
  name?: string;
  phone?: string;
  phoneCountryCode?: string;
  source?: string;
}

export interface ChatState {
  step: ChatStep;
  answers: ChatAnswers;
  identity: ChatIdentity;
  /** Steps visited, for Back navigation. */
  history: ChatStep[];
  done: boolean;
  stopped?: boolean;
  leadSaved: boolean;
  followUpSent: boolean;
}

/** Data the flow needs, built server-side from the DB (src/chat/server.ts). */
export interface ChatContext {
  countries: { id: string; label: string }[];
  /** Distinct cities that actually have active properties, per country id. */
  citiesByCountry: Record<string, string[]>;
}

export type ChatInput =
  | { type: 'answer'; value: string }
  | { type: 'back' }
  | { type: 'restart' }
  | { type: 'stop' }
  | { type: 'agent' }
  | { type: 'followup' }
  | { type: 'showClosest' };

export type LeadScore = 'hot' | 'warm' | 'cold';

export interface AdvanceResult {
  state: ChatState;
  messages: ChatMessage[];
  /** Set when the lead was persisted in this turn. */
  leadSaved: boolean;
}
