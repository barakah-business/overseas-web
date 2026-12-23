/**
 * Chat flow unit tests (scripted logic, no DB/network).
 * Run: npm run test:chat   (tsx tests/chat-flow.test.ts)
 */
import { advance, initialState, startMessages } from '../src/chat/flow';
import { matchProperties, parseBedrooms } from '../src/chat/matching';
import { scoreLead } from '../src/chat/scoring';
import type { PropertyOpportunity } from '../lib/siteTypes';
import type { ChatContext } from '../src/chat/types';

let failures = 0;
function check(name: string, cond: boolean, extra = '') {
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${extra ? ` — ${extra}` : ''}`);
  if (!cond) failures += 1;
}

const base = {
  country: 'Türkiye', district: '', stage: 'Off-Plan' as const, areaRange: '',
  summary: '', images: ['', ''] as [string, string], lastVerifiedAt: null,
  sourceStatus: 'subject-to-confirmation' as const, isPlaceholder: false,
};
const props: PropertyOpportunity[] = [
  { ...base, id: 'p1', slug: 'p1', title: 'Istanbul A', marketId: 'turkiye', city: 'Istanbul', propertyType: 'Residential', unitMix: '1–3 bedroom apartments' },
  { ...base, id: 'p2', slug: 'p2', title: 'Antalya B', marketId: 'turkiye', city: 'Antalya', propertyType: 'Waterfront & Lifestyle', unitMix: '2–4 bedroom units' },
  { ...base, id: 'p3', slug: 'p3', title: 'Dubai C', marketId: 'uae', city: 'Dubai', country: 'UAE', propertyType: 'Luxury', unitMix: '3 bedroom residences' },
];
const ctx: ChatContext = {
  countries: [{ id: 'turkiye', label: 'Türkiye' }, { id: 'uae', label: 'UAE' }],
  citiesByCountry: { turkiye: ['Antalya', 'Istanbul'], uae: ['Dubai'] },
};

check('parseBedrooms range', parseBedrooms('1–3 bedroom apartments')?.max === 3);
check('parseBedrooms single', parseBedrooms('3 bedroom residences')?.min === 3);
check('parseBedrooms unparseable', parseBedrooms('Villas') === null);

check('exact match', matchProperties(props, { countryId: 'turkiye', city: 'Istanbul', propertyType: 'Residential' }).exact[0]?.id === 'p1');
check('no exact → closest', matchProperties(props, { countryId: 'turkiye', city: 'Istanbul', propertyType: 'Luxury' }).closest.length > 0);
check('other country excluded', matchProperties(props, { countryId: 'uae', city: 'anywhere', propertyType: 'Luxury' }).exact[0]?.id === 'p3');

check('hot score', scoreLead({ timelineId: 'now', outcome: 'viewing', budgetId: '500k-1m', matchedPropertyIds: ['p1'] }, true).score === 'hot');
check('cold score', scoreLead({}, false).score === 'cold');

// Full happy path: consent → invest → Türkiye → Istanbul → Residential → budget → bedrooms → timeline → match → viewing
let s = initialState({ name: 'Test User', phone: '+44 7000' });
check('start messages include consent question', startMessages(s, ctx).some((m) => m.kind === 'buttons'));
const answers: [string, string][] = [
  ['yes', 'consent'], ['invest', 'intent'], ['turkiye', 'country'], ['Istanbul', 'city'],
  ['Residential', 'type'], ['flexible', 'budget'], ['2', 'bedrooms'], ['now', 'timeline'],
];
for (const [value] of answers) {
  const r = advance(s, { type: 'answer', value }, ctx, props);
  s = r.state;
}
check('reached outcome after timeline', s.step === 'outcome', `step=${s.step}`);
check('matched p1', s.answers.matchedPropertyIds?.includes('p1') === true);
const end = advance(s, { type: 'answer', value: 'viewing' }, ctx, props);
check('done after outcome', end.state.done === true && end.state.answers.outcome === 'viewing');
check('hot lead end-to-end', scoreLead(end.state.answers, true).score === 'hot');

// Commercial skips bedrooms
let c = initialState({});
for (const v of ['yes', 'live', 'uae', 'anywhere', 'Commercial', 'flexible']) {
  c = advance(c, { type: 'answer', value: v }, ctx, props).state;
}
check('commercial skips bedrooms (lands on timeline→matches flow)', c.step === 'timeline' || c.step === 'noMatches' || c.step === 'outcome', `step=${c.step}`);

// Back navigation
const b1 = advance(initialState({}), { type: 'answer', value: 'yes' }, ctx, props).state;
const b2 = advance(b1, { type: 'back' }, ctx, props).state;
check('back returns to consent', b2.step === 'consent');

// Stop and agent from mid-flow
const mid = advance(b1, { type: 'answer', value: 'live' }, ctx, props).state;
check('stop finishes', advance(mid, { type: 'stop' }, ctx, props).state.done === true);
check('agent finishes', advance(mid, { type: 'agent' }, ctx, props).state.done === true);

// No-consent stops immediately
const noConsent = advance(initialState({}), { type: 'answer', value: 'no' }, ctx, props);
check('declined consent stops', noConsent.state.done === true && noConsent.state.answers.consent === false);

// Restart keeps identity, resets answers
const re = advance(mid, { type: 'restart' }, ctx, props).state;
check('restart resets', re.step === 'consent' && re.answers.consent === undefined);

// Follow-up once only
const fu1 = advance(end.state, { type: 'followup' }, ctx, props);
const fu2 = advance(fu1.state, { type: 'followup' }, ctx, props);
check('follow-up sent once', fu1.state.followUpSent === true && fu2.messages.length === 0);

console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
