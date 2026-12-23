# WhatsApp lead assistant — going live (checklist)

Status: **web preview only.** The chat panel on the site (`components/chat/LeadChat.tsx`)
is a prototype of the future WhatsApp flow. No real WhatsApp messages are sent and no
paid AI API is used. The flow/matching logic already lives server-side in `src/chat/`
and is channel-independent — going live means writing one new adapter, not rewriting the flow.

## Architecture (already in place)

- `src/chat/flow.ts` — pure state machine: consent → live/invest → country → city →
  property type → budget → bedrooms (skipped for Commercial) → timeline → matches →
  book a viewing / request a call / talk to an agent. Back / restart / stop / agent at any point.
- `src/chat/matching.ts` — ranks **active** properties (`getProperties()` already excludes
  drafts, deactivated, soft-deleted, inactive-city and coming-soon properties).
  Budget is a soft signal (most prices are on-request, never invented); bedrooms are
  parsed from the `unitMix` text; no exact match → "closest options" fallback.
- `src/chat/scoring.ts` — transparent hot/warm/cold rules (see file header).
- `src/chat/adapter.ts` — `ChannelAdapter` interface + `FreeTextParser` seam.
  `webAdapter` renders today. A future AI provider implements `FreeTextParser`
  (map free text → current step's option id / agent / stop) without touching the flow.
- Leads are saved to the Payload `chat-leads` collection (consent, answers, score).
  **Admin-only** read access. Writes happen only via the chat Server Action
  (`src/chat/actions.ts`, Zod-validated + rate-limited), never via public REST.

## WhatsApp constraints the adapter must honour

- Reply buttons: ≤ 3, titles ≤ 20 characters (the web adapter already truncates).
- List messages: ≤ 10 rows.
- Carousel templates: **2–10 cards** on WhatsApp. The web preview shows 1–3 cards;
  for a single match the WhatsApp adapter must send a single image/card template
  instead of a carousel (or pad with an agent card).
- Template messages are required outside the 24-hour customer-service window
  (e.g. the "one day later" follow-up). Those templates need Meta approval.
- Buttons/lists are interactive messages — they need the Cloud API, not just `wa.me` links.

## To go live (client + developer steps)

1. **Meta developer app** — create/find the Meta Business portfolio; register an app.
2. **WhatsApp Business (WABA)** — create a WhatsApp Business Account, register the
   dedicated business number (the site currently links `wa.me/919848035871` from
   `config/site.ts` — confirm this is the number to use, or supply a new one).
3. **Cloud API access token** — system-user permanent token; store server-side only
   (`WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_VERIFY_TOKEN` env vars — never client-side).
4. **Webhook** — public HTTPS endpoint (e.g. `POST /api/chat/whatsapp`) that verifies
   Meta's `hub.verify_token` handshake, receives inbound messages, feeds them into
   `advance()` as `ChatInput`, and sends the returned messages via the Cloud API.
   Persist session state server-side per WhatsApp ID (today the web preview round-trips
   state through the client; on WhatsApp the server must own it).
5. **Message templates** — submit the 24h-window-external templates for approval:
   follow-up ("one day later"), viewing confirmation, call-back confirmation.
6. **Opt-in compliance** — the consent step already mirrors WhatsApp opt-in rules;
   confirm the privacy policy covers chat processing and lead scoring before launch.
7. **24-hour window handling** — inside the window: free-form replies (buttons/lists/cards).
   Outside it: approved templates only; expired-window inbound starts a new session.
8. **AI free-text (optional, later)** — implement `FreeTextParser` with an LLM:
   classify into the current step's option ids, `agent`, or `stop`; always fall back
   to buttons when confidence is low. Needs a paid API key + a data-processing review
   before any chat text leaves the server.
9. **Testing** — Meta test numbers first; verify button/list/card rendering limits,
   template approval states, and the no-match/agent paths on real WhatsApp clients.
10. **Cut-over** — point the site's "WhatsApp us" buttons at the live number (or keep
    opening the web preview until the client is ready), keep `chat-leads` admin view
    as the lead inbox, and monitor delivery/read errors in the Cloud API dashboard.

## Known prototype limitations

- Budget bands are currency-agnostic numbers; with real inventory the client should
  confirm bands per market/currency.
- Session state is client-held in the web preview; live WhatsApp must store it server-side.
- Lead saving requires the database (same behaviour as the enquiry form); without it
  the preview chat still runs but nothing is persisted.
