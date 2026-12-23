import type { PropertyOpportunity } from '@/lib/siteTypes';
import { BUDGET_BANDS, matchProperties, toCard } from './matching';
import type {
  AdvanceResult,
  ChatAnswers,
  ChatContext,
  ChatIdentity,
  ChatInput,
  ChatMessage,
  ChatState,
  ChatStep,
} from './types';

/**
 * Scripted qualification flow (pure, server-run, UI-independent).
 * One question at a time:
 *   consent → live/invest → country → city → property type → budget →
 *   bedrooms (skipped for Commercial) → timeline → matches → outcome.
 * Controls at any point: back, restart, stop, talk to an agent.
 * Free text routes through scriptedParser (adapter.ts) — the seam where a
 * future AI parser plugs in without touching this state machine.
 */

export const PROPERTY_TYPE_OPTIONS: { id: string; label: string }[] = [
  { id: 'Residential', label: 'Residential' },
  { id: 'Waterfront & Lifestyle', label: 'Waterfront' },
  { id: 'Luxury', label: 'Luxury' },
  { id: 'Commercial', label: 'Commercial' },
  { id: 'Off-Plan & New Launches', label: 'Off-plan' },
  { id: 'Rental Investment', label: 'Rental investment' },
];

const TIMELINE_OPTIONS = [
  { id: 'now', label: 'Now' },
  { id: 'within-3m', label: 'Within 3 months' },
  { id: '3-6m', label: '3–6 months' },
  { id: 'exploring', label: 'Just exploring' },
];

const BEDROOM_OPTIONS = [
  { id: '1', label: '1 bedroom' },
  { id: '2', label: '2 bedrooms' },
  { id: '3', label: '3 bedrooms' },
  { id: '4plus', label: '4+ bedrooms' },
  { id: 'flexible', label: 'Flexible' },
];

export function initialState(identity: ChatIdentity = {}): ChatState {
  return {
    step: 'consent',
    answers: {},
    identity,
    history: [],
    done: false,
    leadSaved: false,
    followUpSent: false,
  };
}

function questionFor(step: ChatStep, a: ChatAnswers, ctx: ChatContext): ChatMessage | null {
  switch (step) {
    case 'consent':
      return {
        kind: 'buttons',
        body: 'Hello — this is a preview of our WhatsApp assistant (not live yet). May we ask a few questions here and save your answers so an advisor can follow up?',
        options: [
          { id: 'yes', label: 'Yes, continue' },
          { id: 'no', label: 'No, stop' },
        ],
      };
    case 'intent':
      return {
        kind: 'buttons',
        body: 'Are you looking to live in the property, or to invest?',
        options: [
          { id: 'live', label: 'Live there' },
          { id: 'invest', label: 'Invest' },
        ],
      };
    case 'country':
      return {
        kind: 'buttons',
        body: 'Which country are you interested in?',
        options: ctx.countries.slice(0, 3).map((c) => ({ id: c.id, label: c.label })),
      };
    case 'city': {
      const cities = a.countryId ? ctx.citiesByCountry[a.countryId] ?? [] : [];
      return {
        kind: 'list',
        body: `Which city in ${a.countryLabel ?? 'that country'}?`,
        buttonLabel: 'Choose a city',
        options: [
          { id: 'anywhere', label: `Anywhere in ${a.countryLabel ?? ''}`.trim(), description: 'Show the best fits anywhere' },
          ...cities.slice(0, 9).map((c) => ({ id: c, label: c })),
        ],
      };
    }
    case 'propertyType':
      return {
        kind: 'list',
        body: 'What type of property?',
        buttonLabel: 'Choose a type',
        options: PROPERTY_TYPE_OPTIONS,
      };
    case 'budget':
      return {
        kind: 'list',
        body: 'What budget should we work to? (Only properties with a verified price can be compared exactly — price-on-request options stay included.)',
        buttonLabel: 'Choose a budget',
        options: BUDGET_BANDS.map((b) => ({ id: b.id, label: b.label })),
      };
    case 'bedrooms':
      return {
        kind: 'list',
        body: 'How many bedrooms?',
        buttonLabel: 'Choose bedrooms',
        options: BEDROOM_OPTIONS,
      };
    case 'timeline':
      return {
        kind: 'list',
        body: 'When are you looking to move ahead?',
        buttonLabel: 'Choose a time',
        options: TIMELINE_OPTIONS,
      };
    default:
      return null;
  }
}

function nextStep(step: ChatStep, a: ChatAnswers): ChatStep {
  switch (step) {
    case 'consent': return 'intent';
    case 'intent': return 'country';
    case 'country': return 'city';
    case 'city': return 'propertyType';
    case 'propertyType': return 'budget';
    case 'budget': return a.propertyType === 'Commercial' ? 'timeline' : 'bedrooms';
    case 'bedrooms': return 'timeline';
    case 'timeline': return 'matches';
    default: return 'done';
  }
}

function applyAnswer(step: ChatStep, value: string, a: ChatAnswers, ctx: ChatContext): ChatAnswers {
  const next = { ...a };
  switch (step) {
    case 'consent':
      next.consent = value === 'yes';
      break;
    case 'intent':
      next.intent = value === 'invest' ? 'invest' : 'live';
      break;
    case 'country': {
      const c = ctx.countries.find((x) => x.id === value);
      next.countryId = value;
      next.countryLabel = c?.label ?? value;
      next.city = undefined;
      break;
    }
    case 'city':
      next.city = value;
      break;
    case 'propertyType':
      next.propertyType = PROPERTY_TYPE_OPTIONS.find((o) => o.id === value)?.id ?? value;
      break;
    case 'budget':
      next.budgetId = value;
      next.budgetLabel = BUDGET_BANDS.find((b) => b.id === value)?.label ?? value;
      break;
    case 'bedrooms':
      next.bedrooms = value;
      break;
    case 'timeline':
      next.timelineId = value;
      next.timelineLabel = TIMELINE_OPTIONS.find((o) => o.id === value)?.label ?? value;
      break;
    default:
      break;
  }
  return next;
}

function matchesMessages(a: ChatAnswers, properties: PropertyOpportunity[], closestOnly: boolean): { messages: ChatMessage[]; matched: PropertyOpportunity[] } {
  const { exact, closest } = matchProperties(properties, a);
  const list = closestOnly ? closest : exact;
  if (list.length > 0) {
    return {
      matched: list,
      messages: [
        {
          kind: 'cards',
          body: closestOnly
            ? 'Nothing matched exactly, so here are the closest options we have active right now:'
            : `Here ${list.length === 1 ? 'is a match' : 'are matches'} from our current listings:`,
          cards: list.map(toCard),
        },
      ],
    };
  }
  return {
    matched: [],
    messages: [
      {
        kind: 'buttons',
        body: 'No active properties match that combination right now. We can show the closest options, or connect you with an agent who can check availability.',
        options: [
          { id: 'closest', label: 'Show closest' },
          { id: 'agent', label: 'Talk to an agent' },
        ],
      },
    ],
  };
}

const OUTCOME_QUESTION: ChatMessage = {
  kind: 'buttons',
  body: 'What would you like to do next?',
  options: [
    { id: 'viewing', label: 'Book a viewing' },
    { id: 'call', label: 'Request a call' },
    { id: 'agent', label: 'Talk to an agent' },
  ],
};

const AGENT_MESSAGE: ChatMessage = {
  kind: 'text',
  body: 'Of course — a member of our advisory team will take it from here. We’ve saved your answers so far; if you came from the enquiry form, your ticket reference still stands.',
};

const STOP_MESSAGE: ChatMessage = {
  kind: 'text',
  body: 'No problem — we’ll stop here. Your answers so far were saved only to help an advisor follow up if you’d like; you can also reach us any time via the contact page.',
};

export function startMessages(state: ChatState, ctx: ChatContext): ChatMessage[] {
  const q = questionFor('consent', state.answers, ctx);
  const msgs: ChatMessage[] = [];
  if (state.identity.name) msgs.push({ kind: 'text', body: `Thanks, ${state.identity.name.split(' ')[0]} — your enquiry is with us.` });
  if (q) msgs.push(q);
  return msgs;
}

/**
 * Advance the flow by one input. `properties` must be active-only.
 * The caller (server action) persists the lead when `state.done` flips.
 */
export function advance(
  state: ChatState,
  input: ChatInput,
  ctx: ChatContext,
  properties: PropertyOpportunity[],
): AdvanceResult {
  const done = (s: ChatState, messages: ChatMessage[]): AdvanceResult => ({
    state: { ...s, done: true, step: 'done' },
    messages,
    leadSaved: s.leadSaved,
  });

  if (input.type === 'restart') {
    const fresh = initialState(state.identity);
    return { state: fresh, messages: startMessages(fresh, ctx), leadSaved: false };
  }
  if (input.type === 'stop') {
    return done({ ...state, stopped: true }, [STOP_MESSAGE]);
  }
  if (input.type === 'agent') {
    return done(state, [AGENT_MESSAGE]);
  }
  if (input.type === 'followup') {
    if (state.followUpSent) return { state, messages: [], leadSaved: state.leadSaved };
    const name = state.identity.name?.split(' ')[0];
    const body = name
      ? `${name}, following up on your property search${state.answers.countryLabel ? ` in ${state.answers.countryLabel}` : ''} — would you like us to hold a viewing slot or send current availability?`
      : 'Following up on your property search — would you like us to send current availability?';
    return {
      state: { ...state, followUpSent: true },
      messages: [
        { kind: 'text', body: '— simulated: one day later —' },
        { kind: 'buttons', body, options: state.done ? [{ id: 'viewing', label: 'Book a viewing' }, { id: 'call', label: 'Request a call' }, { id: 'agent', label: 'Talk to an agent' }] : [{ id: 'agent', label: 'Talk to an agent' }] },
      ],
      leadSaved: state.leadSaved,
    };
  }
  if (input.type === 'back') {
    if (state.history.length === 0) {
      const q = questionFor(state.step, state.answers, ctx);
      return { state, messages: q ? [q] : [], leadSaved: state.leadSaved };
    }
    const prev = state.history[state.history.length - 1];
    const backState: ChatState = { ...state, step: prev, done: false, history: state.history.slice(0, -1) };
    const q = questionFor(prev, backState.answers, ctx);
    return { state: backState, messages: q ? [q] : [], leadSaved: state.leadSaved };
  }
  if (input.type === 'showClosest') {
    const { messages, matched } = matchesMessages(state.answers, properties, true);
    const answers = { ...state.answers, matchedPropertyIds: matched.map((p) => p.id) };
    if (matched.length === 0) return done({ ...state, answers }, [...messages, AGENT_MESSAGE]);
    return { state: { ...state, answers, step: 'outcome' }, messages: [...messages, OUTCOME_QUESTION], leadSaved: state.leadSaved };
  }

  // answer
  const value = input.value;
  if (state.step === 'matches') {
    /* outcome answers arrive while step==='outcome' normally; guard anyway */
    return { state, messages: [], leadSaved: state.leadSaved };
  }
  if (state.step === 'noMatches') {
    if (value === 'closest') return advance(state, { type: 'showClosest' }, ctx, properties);
    return done(state, [AGENT_MESSAGE]);
  }
  if (state.step === 'outcome') {
    const answers: ChatAnswers = { ...state.answers, outcome: value === 'viewing' || value === 'call' ? value : 'agent' };
    const closing =
      answers.outcome === 'viewing'
        ? 'We’ll arrange a viewing and confirm the details with the seller/developer first — availability is always confirmed at source before a visit.'
        : answers.outcome === 'call'
          ? 'We’ve noted your request — an advisor will call you to confirm availability, prices and next steps in writing.'
          : 'An advisor will take it from here and confirm current availability, prices and next steps.';
    return done({ ...state, answers }, [{ kind: 'text', body: closing }]);
  }

  const answers = applyAnswer(state.step, value, state.answers, ctx);

  if (state.step === 'consent' && answers.consent === false) {
    return done({ ...state, answers, stopped: true }, [
      { kind: 'text', body: 'Understood — we won’t ask further questions or save anything beyond this conversation. You can still enquire any time via the contact page.' },
    ]);
  }

  const next = nextStep(state.step, answers);
  const moved: ChatState = {
    ...state,
    answers,
    step: next,
    history: [...state.history, state.step],
  };

  if (next === 'matches') {
    const { messages, matched } = matchesMessages(answers, properties, false);
    const withMatches = { ...moved, answers: { ...answers, matchedPropertyIds: matched.map((p) => p.id) } };
    if (matched.length > 0) {
      return { state: { ...withMatches, step: 'outcome' }, messages: [...messages, OUTCOME_QUESTION], leadSaved: state.leadSaved };
    }
    return { state: { ...withMatches, step: 'noMatches' }, messages, leadSaved: state.leadSaved };
  }

  const q = questionFor(next, answers, ctx);
  return { state: moved, messages: q ? [q] : [], leadSaved: state.leadSaved };
}
