# AGENTS.md — handoff for future agents/developers

> Update this file in the **same commit** as any change it describes. No secrets in this file — names/examples only.

## Project summary

Website for **Overseas Property & Business Consultants**, an international property & business advisory. Four live markets (**Türkiye, UAE, United Kingdom, Greece**; Greece has no cities supplied yet). Premium advisory site (property listings, destinations, insights, enquiry forms) with a Payload CMS at `/admin` and a forms dashboard for submissions. Do not redesign the frontend; preserve the locked homepage section order and motion system.

## Stack

- Next.js **15.4.11** (App Router; pinned — Payload 3.97 peers exclude 15.5.x), React 19.1, TypeScript 5.8, Tailwind CSS **v4** (plus hand-written `styles/components.css`, prefix `ax-`)
- Payload CMS **3.97.0** (`payload`, `@payloadcms/next`, `@payloadcms/db-mongodb`, `@payloadcms/richtext-lexical`, `@payloadcms/storage-s3` + `@payloadcms/plugin-cloud-storage`), Lexical rich text
- MongoDB **7/8** (Coolify service, no replica set → no transactions; writes are single-document by design)
- Media storage: **local persistent Docker volume** in Coolify (`media-data` → `/app/media`, env `MEDIA_DIR`). No S3/MinIO/R2 in production — the client uploads only CMS images/PDFs for display and accepts single-replica + off-VPS-backup responsibility.
- Package manager: **npm** (`package-lock.json`; Coolify build uses it too). `overrides.undici ^8` is pinned for Node ≥22.19/26 compatibility with Payload's CLI.
- Forms: Zod 3 (Server Actions), reCAPTCHA v3 (server-side verify), nodemailer SMTP, sharp for Payload image resizing.

## Repo map

```
app/(frontend)/        public site (route group; URLs unchanged) — layout, pages, api/forms/inquiry legacy route
app/(payload)/         Payload admin + REST/GraphQL (root layout for /admin only)
payload.config.ts      Payload config: Mongo adapter, collections, globals, email, S3 storage, custom admin view
src/collections/       Payload collections + access rules + validation/revalidation hooks
src/server/            server-only: payload.ts (client), queries.ts (read path), actions.ts (form Server Actions)
lib/siteTypes.ts       type-only re-exports of the /data contracts (no runtime data)
data/                  typed seed source (seed script input + pre-seed fallback) — pages no longer import it at runtime
components/            UI sections (motion/preloader/globe unchanged); components/admin/ = custom submissions view
config/site.ts         brand/copy/feature flags (non-CMS config)
lib/                   client-safe helpers (search types/matcher, motion, utils)
scripts/               seed.ts, create-admin.ts, backup-*.sh, restore-*.sh, make-logo-variants.py
public/                logo artwork, videos, favicon
docker-compose.coolify.yml  Coolify services: app + mongo + minio
Dockerfile             app image (node:22-alpine)
.env.example           env var names (no secrets)
```

## Route map

Public: `/` `/about` `/expertise` `/destinations` `/destinations/[slug]` `/properties` `/properties/[slug]` `/news` `/news/[slug]` `/partnerships` `/careers` `/contact` `/privacy-policy` `/terms` `/disclaimer` `/cookie-policy`
Payload: `/admin` (+ `/admin/form-submissions` custom view), `/api/[...slug]` (REST), `/api/graphql`, `/api/graphql-playground`
Legacy/forms: `POST /api/forms/inquiry` (delegates to the same Server Action functions; forms themselves use Server Actions)

## Data model

Access shorthand: **A**=admin, **E**=editor, **P**=public. Editors create/edit content + view submissions; only A manages users/delete submissions.

- **users** (Payload auth): `name*`, `role*` (`admin|editor`, default editor). Create/update/delete: A. Read: A+E (assignment lists).
- **media** (upload, local volume): allowed MIME only — `image/jpeg|png|webp|avif|gif`, `application/pdf` (SVG/HTML/JS/ZIP/executables rejected by hook + Payload restrictions); max size `MAX_UPLOAD_MB` (default 25MB) enforced in `beforeValidate`; stored filenames are Payload-generated (path separators/illegal chars stripped, de-duplicated). `alt*`, `caption`. Read P; create/update A+E; delete A. Image sizes: thumbnail/card/hero.
- **markets (Countries in admin)**: `label*`, `slug*` unique, `cities[]`, `summary*`, `heroImage`→media, `heroImageUrl` (seed fallback), `panelEyebrow*`, `panelCopy*`, `ctaLabel*`, `lat*`, `lng*`, `note`, `order*`, `inventoryCount?` (only when verified — UI renders nothing otherwise). Read P(published)/A+E.
- **cities**: `name*`, `slug*` (unique per country, hook + compound index), `country*`→markets, `isActive` default true, `order`. Deactivating a city hides its properties publicly without changing their status. Delete blocked while properties reference it.
- **properties** (drafts+preview): `title*`, `slug*` unique, `market*`→markets (Country), `city` text (legacy/fallback), `cityRel`→cities (must belong to the market), `district`, `country*`, `isActive` default true (deactivate hides publicly), `deletedAt` (soft delete; Remove action, restorable), `propertyType*` enum (Residential | Waterfront & Lifestyle | Luxury | Commercial | Off-Plan & New Launches | Rental Investment), `stage*` enum (New Launches | Off-Plan | Under Development | Ready to Move | Completed | Resale), `priceFrom?`, `currency?` (AED|GBP|TRY|EUR|USD), `priceOnRequest` default true, `unitMix*`, `areaRange*`, `summary*`, `images[]`{image→media,imageUrl,alt} (1st primary, 2nd hover), `sellerOrDeveloper`, `lastVerifiedAt` date, `sourceStatus*` (verified|subject-to-confirmation), `isPlaceholder`, `featured`.
- **categories**: `title*`, `description*`, `image`→media, `imageUrl`, `order*` (6).
- **services**: `title*`, `description*`, `icon?`, `order*` (6).
- **journey-steps**: `number*`, `title*`, `description*`, `order*` (5).
- **resources**: `title*`, `description*`, `coverImage`→media, `pdfFile`→media, `pdfUrl`, `status*` (approved|pending|on-request; only approved+file is linked publicly), `order*`.
- **news** (drafts+preview): `title*`, `slug*` unique, `date?` (never invent), `excerpt*`, `heroImage`→media, `heroImageUrl`, `readingTime` default TBD, `category*` enum (Market updates|Buyer guides|Destination articles|Investment explainers), `market?`→markets, `body` richText, `authorName/Role/Bio`, `isPlaceholder`.
- **pages** (drafts+preview): `title*`, `slug*` unique (home|about|expertise|partnerships|careers|contact|legal…), `heroEyebrow`, `heroTitle`, `heroBody`, `seoTitle`, `seoDescription`, `sections` blocks (hero|text|cta).
- **form-definitions**: `formKey*` unique (enquiry|contact|careers|partnership), `title*`, `fields[]`{name,label,type,required,options}, `active*`. Read A+E (fields can change without deploy; validation rules in code are authoritative).
- **form-submissions**: `formKey*`, `ticketNumber*` unique, `fullName*`, `email*`, `phoneCountryCode`, `phone*`, `countryOfInterest`, `enquiryPurpose`, `companyName`, `cvLink`, `attachment`→media, `message*`, `consentPrivacy*`, `consentMarketing` default false, `honeypot` hidden, `recaptchaScore`, `sourcePage`, `status*` (new|contacted|closed), `assignedTo`→users. **Public REST create is denied** — writes happen only via Server Actions (Local API, overrideAccess) after checks. Read/update A+E, delete A.
- **settings** (global): `publicName*`, `workingName*`, `legalName?` (never rendered until supplied), `contact{phone,email,whatsappHref,address}` (only if supplied), `socials[]`, `legalUrls{privacyPolicy,terms,disclaimer,cookiePolicy}`, `features{heroLoop,globe,seasonalLayer,preloaderEnabled}`, `defaultSeo{title,description}`, `servicePrinciples[]` (the four H04 principles — no stats published until verified).

### Enforced rules (collection hooks in `src/collections/`)

- **Greece**: live like every other market; `cities=[]` until cities are supplied (city list derives from the Cities collection / seed data, nothing invented).
- **Prices**: verified `priceFrom`+`currency` XOR `priceOnRequest=true` — never both.
- `priceOnRequest=false` + no `lastVerifiedAt` ⇒ `sourceStatus` must be `subject-to-confirmation`.

## Env vars (see `.env.example`; set service-level in Coolify, never commit)

| Var | Purpose | Req | Where |
|---|---|---|---|
| `NODE_ENV` | runtime mode | yes | Coolify app |
| `NEXT_PUBLIC_SITE_URL` | canonical/site URL, Payload serverURL | yes | Coolify app (build+runtime) |
| `PAYLOAD_SECRET` | Payload auth/encryption secret | yes | Coolify app |
| `MONGODB_URI` | internal Docker hostname e.g. `mongodb://mongo:27017/overseas-property` | yes | Coolify app |
| `MEDIA_DIR` | uploads directory (`/app/media` prod, `./media` dev) | yes | Coolify app |
| `MAX_UPLOAD_MB` | max upload size, default 25 | no | Coolify app |
| `MONGO_USER` / `MONGO_PASSWORD` | Mongo auth (compose builds `MONGODB_URI`) | yes | Coolify (mongo+app) |
| `BACKUP_DIR` / `BACKUP_REMOTE` | backup output dir / off-VPS copy target (see Backups) | no | Coolify app |
| `RECAPTCHA_SITE_KEY` | client-side v3 key (forms use the flag in config when real) | yes (prod) | Coolify app |
| `RECAPTCHA_SECRET_KEY` | server verify secret | yes (prod) | Coolify app |
| `SMTP_HOST/PORT/SECURE/USER/PASS/FROM` | notification email | yes (prod) | Coolify app |
| `FORM_NOTIFICATION_EMAIL` | inbox for new-submission mail (fallback `SMTP_FROM`) | no | Coolify app |
| `FIRST_ADMIN_*` | create-admin bootstrap only | one-off | shell, unset after |

## Local dev

```bash
npm install
docker compose -f docker-compose.coolify.yml up -d mongo   # or: mongod locally
cp .env.example .env.local   # set MONGODB_URI=mongodb://127.0.0.1:27017/overseas-property, PAYLOAD_SECRET=…, MEDIA_DIR=./media
npm run dev                  # http://localhost:3000  (site works pre-seed via /data fallback)
npm run seed                 # writes /data records (isPlaceholder) into Mongo via Local API
FIRST_ADMIN_EMAIL=you@example.com FIRST_ADMIN_PASSWORD='…' npm run create-admin
npm run generate:importmap   # after changing admin components in payload.config.ts
```

Without `MONGODB_URI`/`PAYLOAD_SECRET`, `src/server/queries.ts` falls back to the `/data` seed records so the frontend still builds/runs. Form submissions require the DB env (they return a typed error otherwise — never fake success). Payload CLI (`payload generate:*`) needs Node 22/24 in some environments; the repo's importMap was generated programmatically — regenerate in Coolify/CI if the CLI misbehaves on Node 26.

## Deployment (Coolify)

Services (`docker-compose.coolify.yml`, one Coolify project, internal network — Mongo port **not** published):

- **app** — Next.js (`Dockerfile`, port 3000). Assign the main domain; Coolify terminates TLS (or via your proxy). Healthcheck: `GET /` 200.
- **mongo** — `mongo:7`, volume `mongo-data:/data/db`, auth via env in the connection string, healthcheck `mongosh ping`. Single-node ⇒ no transactions (fine per data model).
- **Media volume** — named volume `media-data` mounted at `/app/media` on the app (`MEDIA_DIR=/app/media`). No MinIO/R2/S3 service. First deploy seeds volume ownership from the image dir (`/app/media`, owned by `nextjs:nodejs`); if a pre-existing volume is root-owned, fix once with a one-off container (`docker run --rm -v <project>_media-data:/app/media alpine chown -R <uid>:<gid> /app/media` — get uid/gid via `id nextjs` inside the app container). **Never delete `media-data` (or `mongo-data`)** — redeploys preserve them.
- Optional volume `next-image-cache` at `/app/.next/cache/images` (next/image optimizer cache; safe to delete anytime).
- Resource limits in compose: app 1g, mongo 1g (`--wiredTigerCacheSizeGB 0.5`); `restart: unless-stopped` on both; Mongo port never published.

Redeploy: `git push` → Coolify webhook rebuilds **app only**; mongo/media volumes persist. After first deploy: `npm run seed` + `npm run create-admin` inside the app container (Coolify terminal). Backups are the client's responsibility (below) — **a VPS volume alone is NOT a backup: a disk failure loses media and database if backups are not copied off-VPS.** Optional hardening: restrict `/admin` by IP via Coolify proxy labels.

## Backups

**VPS volumes are not backups.** Media (`media-data`) and Mongo (`mongo-data`) both live on the single VPS disk; copy them off-VPS (client's local machine, another VPS, or an S3-compatible target they choose later).

Scripts (in the app image; `mongodb-tools` + `openssh-client` included):

```bash
sh scripts/backup-media.sh    # tar of MEDIA_DIR -> $BACKUP_DIR/media/YYYY-MM-DD.tar.gz (keep 14d)
sh scripts/backup-mongo.sh    # mongodump --archive --gzip -> $BACKUP_DIR/mongo/ (keep 14d)
sh scripts/restore-media.sh /backups/media/media-YYYY-MM-DD.tar.gz   # FORCE=1 to overwrite non-empty dir
CONFIRM_DROP=1 sh scripts/restore-mongo.sh /backups/mongo/mongo-YYYY-MM-DD.archive.gz
```

Set `BACKUP_REMOTE` to copy each backup off-box: a local path (second mount) or an SCP target like `user@backup-host:/path` (key auth from the VPS required). Empty = VPS-only (not a real backup).

**Coolify Scheduled Task:** app service → Scheduled Tasks/Jobs → daily, e.g. `02:00`: `sh scripts/backup-media.sh && sh scripts/backup-mongo.sh`. The `backups-data` volume (`/backups`) persists between runs. Test one restore before relying on backups. Restore order: Mongo first, then media, then restart/verify the app.

## Media storage & serving

Uploads land in `MEDIA_DIR` (Payload `upload.staticDir`, local disk; type/size validated by the Media `beforeValidate` hook; filenames are Payload-sanitised on upload). The frontend serves them same-origin via `app/(frontend)/media/[...path]/route.ts` (URL `/media/<filename>`; the query layer maps Payload media `filename` → `/media/…`): GET only, traversal-proof (segments with `..`/separators/null bytes rejected, resolved path must stay inside `MEDIA_DIR`), extension allowlist only (`.jpg/.jpeg/.png/.webp/.avif/.gif/.pdf` — everything else 404, incl. SVG/HTML/JS), no directory listing. Filenames are original (not content-hashed) so `Cache-Control: public, max-age=3600, stale-while-revalidate=86400` + ETag (mtime+size, 304 supported). Payload's own `/api/media/file/…` also works (admin previews). PDFs are only *linked* publicly when `Resources.status = approved` (enforced in `src/server/queries.ts`); unapproved PDFs get no public URL from the site. `next.config` remotePatterns cover only seed/stock placeholder hosts now — never `/media`.

## Cache & revalidation

Collection `afterChange`/`afterDelete` hooks (`src/collections/hooks.ts`) call `revalidatePath` for affected routes + `revalidateTag(<collection>)`/`revalidateTag('site')`. Self-hosted Next.js only — no Vercel ISR/tags. **Single-replica assumption:** with 2+ Next containers, path revalidation does not fan out to other replicas; use sticky sessions or a shared on-demand invalidation layer if scaled. Form writes also `revalidateTag('form-submissions')`.

## Forms pipeline

Form → Server Action (`src/server/actions.ts`: `submitEnquiry|submitContact|submitCareerApplication|submitPartnershipRequest`) → Zod validation (+sanitise/length caps) → honeypot → per-IP+form rate limit (in-memory, single replica) → reCAPTCHA v3 verify (when secret set) → `payload.create` FormSubmissions (overrideAccess; typed `{ok,ticketNumber}|{ok,fieldErrors,formError}`) → optional attachment to Media **only when storage is configured** (otherwise careers uses the CV-link field) → notification email (best-effort) → ticket shown to user. The EnquiryModal routes subject “Partnerships” to `submitPartnershipRequest`. Dashboard: custom admin view `/admin/form-submissions` (filters, detail panel with consent/reCAPTCHA, assign, mark contacted/closed, grouped counts from the loaded set, CSV via authenticated Server Action).

## Motion system (do not break)

Existing conventions are locked: `lib/motion.ts` (WAAPI spring helpers), `RevealProvider` (`data-reveal`), `Preloader` (waits for `preloader-done`; no-JS/reduced-motion fallbacks in layout), Lenis smooth scroll (fine-pointer ≥1280px), hero rail 5000ms / news 6000ms dwell (`config/site.ts`). The globe (SpaceGlobeTour) no longer has an auto-tour — it never rotates on its own; it turns only on user action (country tab/marker click → `focus()`). New components must reuse these, not introduce competing animation systems. Read-path changes must pass data as props — do not restructure sections.

## Copy guardrails

No developer language in UI copy. No fabricated figures/prices/offices/partners/testimonials. Greece is live everywhere (no cities supplied yet). **No “Broker Portal”/“Partner Login” UI** (none exists). `[XX]+` stat placeholders remain visible-as-placeholders in `data/stats.ts` contracts only — never rendered as numbers. Placeholder records stay flagged `isPlaceholder` (dev banner `NEXT_PUBLIC_PLACEHOLDER_BANNER`).

## Known gaps (client input still missing)

Founder name/quote · verified statistics ([XX]+ definitions in `data/stats.ts`) · offices (owned/partner) · phone/WhatsApp/email/socials · approved resource PDFs (all `on-request` until supplied) · legal text (privacy/terms/disclaimer/cookie pages are stubs marked LEGAL REVIEW REQUIRED) · real reCAPTCHA keys · production domain/SMTP inbox · off-VPS backup destination.

## Known caveats

- Pre-seed fallback: if the DB is unreachable **or a collection is empty**, queries fall back to `/data` (dev convenience). After seeding, DB wins; deleting *all* records of a collection in admin resurrects seed data for that collection — don't mass-delete. Remove the fallback in `src/server/queries.ts` once live data is verified.
- Remaining `/data` runtime imports: `data/legal.ts` only (legal stub links) — everything else reads via `src/server/queries.ts` props; types via `lib/siteTypes.ts`.
- Media is a local volume ⇒ **single Next.js replica only**. Scaling to 2+ replicas later requires shared media storage (e.g. move back to S3-compatible object storage then).
- Rate limiting is in-memory per container (resets on restart, not shared across replicas).

## Changelog

- 2026-12-24 — Mobile hero cutoff + duplicated panel numbers fixed: the short-viewport (`max-height ≤840px`) hero rules from the previous entry are now also scoped to `min-width: 1024px` (Hero.tsx arbitrary variants, globals.css H1 rule, components.css CTA rule) — at phone heights the nowrap CTA row forced the copy column wider than the viewport and text was cut at the right edge; mobile now returns to its prior wrapping layout (verified no horizontal overflow at 390×667/390×844, H1 back to 41.6px; 1360×768 compact layout unchanged). AssetPanels: `.ax-panel-index` hidden below 1024px (styles/components.css) — the mobile closed-panel title already carries the index, so both showing produced offset ghost numbers.
- 2026-12-24 — Hero compact at short viewports (1360×768 report): at `max-height ≤840px` only, hero H1 drops to `clamp(2.25rem,4vw,3.25rem)` (globals.css), hero CTAs shrink to 2.75rem/no-wrap (components.css), and Hero.tsx tightens top/bottom padding, grid gap, margins, paragraph width/size and bottom-bar height — all three CTAs now fit one row and the bottom bar is fully visible at 1360×768 (verified by Playwright screenshot `screenshots/after/hero-1360x768-compact.png`). Tall viewports unchanged.
- 2026-12-24 — Coming Soon removed site-wide (per client instruction): the market `status` concept is deleted end to end — `MarketStatus`/`status` dropped from `data/markets.ts` + `lib/siteTypes.ts`, the `status` select + coming-soon city/property validation removed from the Markets/Properties collections, read-side exclusion removed in `src/server/queries.ts` (legacy DB values are ignored, so a stored coming-soon Greece record now renders live with no DB flip needed), and every UI branch unwrapped (Hero bottom bar, MarketSelector/MarketCard, destinations index + detail notice, PropertyListing/News disabled chips, Careers location select, sitemap priority, expertise meta copy, search subtitle). Stray `data/markets.ts.bak` deleted. Hero keeps its neutral grey video overlay for text readability.
- 2026-12-24 — Contact country codes on `feat/contact-country-code` (pending approval): `CountryCodePicker` expanded from 37 to the full international dial list (~240 entries, searchable by name/ISO/dial); Contact form defaults to India (+91) — enquiry modal picker default unchanged (GB). Contact page WhatsApp channel now uses the shared green `WhatsAppButton` pill like the homepage.
- 2026-12-24 — Global Presence globe replaces Our Destinations (`feat/mobile-header-home-footer`, still unmerged) + Greece goes live: new `GlobalPresence` section (sticky textured 3D globe left, scrollable country list right) fed by existing `getMarkets()`/`getProperties()` props — counts and ongoing/completed derived from property stages at render, hub = most-projects country used silently as arc origin (no HQ claim), no km/flags (absent in data). Globe (`components/Globe.tsx`, plain three, code-split via next/dynamic) auto-rotates slowly per client spec (paused on hover/drag/focus; reduced-motion disables), drag with inertia that never hijacks vertical scroll, row hover/focus rotates to the country. Textures self-hosted in `public/textures/` (NASA Blue Marble derivatives via three.js examples; regenerate with `scripts/fetch-globe-textures.mjs`), poster shown until first frame. Greece: slug-specific coming-soon locks removed from queries/collections/data — Greece is a live market (no cities supplied yet); **live DB still needs its status flipped to Live in Payload admin** (or re-seed) because the stored record remains coming-soon until edited. “Become a Partner” removed from the header (drawer retained).
- 2026-12-24 — Mobile-first header/home/footer pass on `feat/mobile-header-home-footer` (NOT merged — awaiting client approval): full header restored per client correction (inline nav + search + “Speak to an Advisor” CTA from **1240px** up, MENU/CLOSE three-line button below 1240px opening the full-screen menu; Partnerships removed from `siteConfig.nav`); Logo gains a nowrap “PROPERTY & BUSINESS CONSULTANTS” tagline under the wordmark (header, drawer, footer); Greece market card now links “Explore Greece” like other markets (badge removed; `/destinations/greece` exists and renders its coming-soon detail page); SpaceGlobeTour restored to the earlier full-screen cover-globe design from git history (8ad56f6) with auto-tour removed — globe never rotates on its own, country changes only on user action (tab-design rendering improvements retained); AssetPanels closed-label pill darkened (.68) with heavier type; footer gains Contact Us link, legal-stub text removed (links kept), and “Developed & Maintained by **BMA**” credit linking bluemonkey.agency.
- 2026-12-24 — Header wrap fix at 1312px and 1920px (`fix/header-wrap-1312`): the header row had ~1px slack at 1312px (5rem container gutters from 1280px) and wrapped again at ≥1920px when “Become a Partner” appears. Container 5rem padding now starts at 1440px; nav gaps tighten in the 1280–1439 band (gap-3 → gap-5 → gap-6 at 1440/1680), header row gap-x-3 below 1440, CTA px-4 below 1440. Verified single-row header at 1280/1312/1360/1440/1920.
- 2026-12-24 — AssetPanels closed-label readability (`fix/panel-label-readability`): closed panel photos dimmed (`brightness(.68)`) so inactive panels recede, and the vertical label gains a frosted dark pill backing (blurred, translucent) with slightly larger/heavier type — white serif directly over bright photos failed contrast in the panel middles.
- 2026-12-24 — RWD fixes at 1360×768 (`fix/rwd-1360`): primary nav now shows from 1280px (was 1440px; burger/drawer hide ≥1280px, matching `MobileDrawer`); hero LaunchRail vertically centered against the copy column (`items-center`/`self-center`, per client), stronger dark-glass card background for contrast over bright video, property title wraps to 2 lines instead of truncating, tighter hero top padding below 840px viewport height; AssetPanels closed vertical labels left-aligned inside the panel via physical `left` + individual `rotate` (logical `inset-inline-start` resolved to `top` under vertical writing-mode and clipped glyphs at the panel edge) with fluid font-size; MarketSelector grid is 4 columns at xl (was 5 with an empty column) with bottom-aligned CTAs.
- 2026-12-23 — Hero video fix (fix/hero-video-playback, merged to release/development): `preload="auto"`, MP4 sources ordered before WebM, `muted` set as a property via callback ref, and the error-advance cycle capped at one pass through the playlist so unreachable files leave the poster instead of remount-looping. Globe redesign on `feat/globe-redesign` (merged to release/development): SpaceGlobeTour rebuilt as country tabs (real active-property counts) + country card (image/count/cities/properties/Explore) beside a contained globe panel; auto-tour removed — globe turns only on tab/marker user action; DPR cap raised to 2 with antialias on all pointers, day-map-only material (bump/clouds/specular layers removed for land/water contrast), only the active marker's label rendered. Tabs/card are server-rendered and work if WebGL fails.
- 2026-12-23 — Lead chat preview on `feat/lead-chatbot-preview` (merged to release/development): server-side scripted flow + matching + hot/warm/cold scoring in `src/chat/` behind a channel adapter (`webAdapter` now, WhatsApp Cloud API later — see `docs/whatsapp-go-live.md`); new admin-only `chat-leads` Payload collection written via Zod-validated Server Action; web panel (`components/chat/LeadChat.tsx`, labelled preview) opens via `ax:open-chat` after enquiry submission (reusing name/phone, replacing the wa.me auto-redirect) and from `WhatsAppButton` (now a client component intercepting clicks to open the preview; href remains the real wa.me link). Flow tests: `npm run test:chat`.
- 2026-12-22 — Added Payload CMS 3.97 (MongoDB adapter) in route group `app/(payload)`; 13 collections + Settings global with Greece/price validation and revalidation hooks; MinIO S3 storage (R2-interchangeable); server-only `src/server/queries.ts` read path (Local API + pre-seed `/data` fallback) and all pages/components switched to prop-fed data; form Server Actions (Zod, honeypot, rate-limit, reCAPTCHA v3, ticket numbers, email) replacing the fetch stub (legacy route delegates to the same functions); custom `/admin/form-submissions` dashboard (filters, detail, assign, status actions, CSV export); `npm run seed` / `create-admin`; Coolify compose + Dockerfile; this AGENTS.md. Merged `release/development` (f8002fb) into `feat/cms-payload-forms` first. Verified locally: typecheck, production build (no-DB fallback and with seeded Mongo), seed + create-admin against real Mongo, admin login 200, unauthenticated submissions API 403, form submission issued ticket `OPBC-…`, Greece page shows no cities.
- 2026-12-23 — Replaced production S3/MinIO media storage with Coolify persistent volume at /app/media; added media serving route, upload validation, and backup scripts. Removed MinIO service + `@payloadcms/storage-s3`/`plugin-cloud-storage`; Dockerfile runner now sets up `/app/media` (nextjs-owned), copies seed/backup sources, installs mongodb-tools/openssh-client; compose drops MinIO/R2 env, adds `media-data`/`backups-data`/`next-image-cache` volumes, mem limits, `restart: unless-stopped`, authenticated Mongo healthcheck, `NEXT_PUBLIC_SITE_URL` build arg.
- 2026-12-23 — Merged fix/ui-a11y-seo-enquiry into release/development (a5c05ac). Rebuilt admin hierarchy on feat/admin-country-city-property: Markets labelled Countries, new Cities collection (per-country unique names, isActive), Properties gain cityRel/isActive/deletedAt soft-delete, custom Property Manager view (/admin/property-manager, country+city filters, deactivate/reactivate/remove/restore via authenticated server actions), Dubai folded under UAE (URL redirects, data migrated by scripts/migrate-country-city.ts). City lists on the public site now derive from active City records when present. Seed now creates-if-missing for countries/cities/sample properties and skips sample properties in production. Fixed pre-existing Local API bug surfaced by this work: queries used overrideAccess:false, whose access-Where sanitisation fails on Payload 3.97 and silently fell back to seed data — queries now use explicit where filters with overrideAccess:true.
