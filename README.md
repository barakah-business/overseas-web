# Overseas Property & Business Consultants — Web

Editorial international property advisory site ("The International Advisory Atlas").
**Next.js (App Router) + TypeScript + Tailwind CSS v4** (CSS variables + utilities) plus a
hand-written component stylesheet (`styles/components.css`, prefix `ax-`). Motion is the
**Web Animations API** + a small spring helper (`lib/motion.ts`) and an IntersectionObserver
reveal engine. **Lenis** runs only on fine-pointer desktops ≥1280px.

> **Phase 1 + Phase 2 (this build):** config/tokens, layout + providers, the loading-state
> system, paper preloader, header (destinations mega-menu, search, mobile drawer), editorial
> split hero with video, Featured Property Opportunities rail, plus the lower homepage —
> About, Expertise, Destinations detail, How Guidance Works, Insights (honest
> in-preparation state from the typed contract), FAQ and the Partnerships/Careers CTA.
> Branch: `revamp/overseas`.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build
npm run typecheck
```

## Structure

```
web/
├── config/brand.ts         ★ SINGLE CONFIG — public/legal name, logo paths, palette,
│                             fonts, locales EN/AR, feature flags, exact copy strings,
│                             SEO, hero media. No phone/email/address (none supplied).
├── public/                 logo-light.svg · logo-dark.svg · logo-mark.svg
│                             (drop the supplied logo files over these paths to rebrand)
├── app/
│   ├── layout.tsx          # Newsreader + Manrope + IBM Plex Sans Arabic, metadata/
│   │                       # hreflang/JSON-LD, noscript fallback, shell (header/footer/modal)
│   ├── globals.css         # Tailwind v4 @theme + :root design tokens (brand blue/teal)
│   ├── page.tsx            # Hero + FeaturedProperties + Phase-2 lower sections (footer in layout)
│   └── api/forms/inquiry/  # stub POST endpoint (honeypot + reCAPTCHA slot)
├── styles/components.css   # ★ hand-written ax- CSS: buttons, reveals, skeletons,
│                             #   preloader, header/mega/drawer/search, hero, rail, modal
├── data/
│   ├── markets.ts          # Türkiye · Dubai · UAE · United Kingdom · Greece (coming-soon,
│   │                       #   no cities). Inventor counts only when verified.
│   ├── properties.ts       # CMS-shaped placeholder records: isPlaceholder/sourceStatus,
│   │                       #   priceOnRequest, lastVerifiedAt — prices are NEVER invented.
│   └── content.ts          # Phase-2 contracts (news/stats) — intentionally empty.
├── lib/
│   ├── motion.ts           # WAAPI helper + spring(stiffness/damping/mass)
│   ├── searchIndex.ts      # index generated from data/* (properties+markets+pages)
│   └── utils.ts            # cn/pad, reduced-motion, Lenis access, preloader-done flag
└── components/
    ├── Preloader.tsx       # paper overlay, stroking frame, shimmer meta, tabular counter
    │                       # tied to real poster/font load (min preloaderMinMs), mark wipe,
    │                       # fly-to-header exit, paper panel split. Once/24h (localStorage).
    ├── Header.tsx          # utility bar (exact copy, collapses >40px) + paper main bar,
    │                       # reading-progress line, Become a Partner / Speak to an Advisor
    ├── DestinationsMegaMenu.tsx  # Explore Markets + stage chips; featured/market panels;
    │                             # Greece = Coming soon. No counts unless verified.
    ├── MobileDrawer.tsx    # paper drawer, staggered serif links, Destinations accordion
    ├── SearchOverlay.tsx   # frosted paper search: debounced skeletons, <mark>, exact
    │                       # placeholder + no-results copy, focus trap, ⌘K / "/" / Esc
    ├── Hero.tsx            # editorial split hero, framed video panel (16:10 / 4:5),
    │                       # word-rise H1, Destination Index with route line
    ├── FeaturedProperties.tsx    # CMS cards: status chip, Price on request, verification
    │                             # line; skeleton + factual empty states; disclaimer
    ├── AboutSection.tsx          # who we are: advisory positioning + text-only dossier facts
    ├── ExpertiseSection.tsx      # five advisory services + advisor CTA tile
    ├── DestinationsSection.tsx   # one dossier card per market; Greece = coming-soon card
    ├── HowItWorks.tsx            # 5-step process on a drawing route line
    ├── InsightsSection.tsx       # renders data/content.ts contract; empty → in-preparation
    ├── FaqSection.tsx            # accessible accordion, guardrail-safe answers
    ├── PartnershipCta.tsx        # night band: Become a Partner + careers-interest routing
    ├── LoadingPrimitives.tsx     # PropertyCard/PropertyGrid/Search skeletons, Spinner
    ├── Footer.tsx          # slim night footer: exact tagline + disclaimer, no invented
    │                       # contact details or socials
    ├── InquiryModal.tsx    # ax:open-inquiry event; validation, spinner, drawn-check
    │                       # success + ticket, 6s auto-close, focus trap
    ├── CountryCodePicker.tsx     # flag + dial popover (~40 countries, searchable)
    ├── BackToTop.tsx       # floating button with SVG progress ring
    ├── SmoothScrollProvider.tsx  # Lenis ONLY: fine pointer + ≥1280px, post-preloader
    ├── RevealProvider.tsx  # IO reveals (data-reveal, -12% rootMargin, stagger)
    └── Logo.tsx            # supplied-logo renderer ([data-nav-logo] fly-to target)
```

## Design tokens (`app/globals.css`)

`--brand-blue #0B6FB8 · --brand-blue-deep #064C84 · --brand-teal #0E9B78 · --brand-green #2BAE85 ·
--ink #172A36 · --ink-2 #52616B · --paper #F7F5F0 · --paper-2 #EEF3F4 · --card #E3E8EA ·
--line rgba(23,42,54,.14) (–soft .09) · --night #0B1F2A · --night-2 #102F3D`. Radii 14/10/8px,
pill buttons. Display: **Newsreader**; body: **Manrope**; Arabic: **IBM Plex Sans Arabic**.
Container max 1600px (100rem), padding 1rem → 2rem (≥1024) → 5rem (≥1280).

## How to…

- **Swap the logo:** the supplied master is `public/image.png` (kept untouched). Transparent
  variants are derived from it — `public/logo-dark.png` (colour lockup, paper), `logo-light.png`
  (pale recolour for night surfaces), `logo-mark.png` / `logo-mark-light.png` (swoosh crop) and
  the `app/icon.png` favicon — by `scripts/make-logo-variants.py` (needs Pillow + NumPy).
  Re-run that script after replacing `image.png`, and keep the width/height constants in
  `components/Logo.tsx` in sync with its output. The lockup renders black-and-white by default
  and animates to full colour on hover/focus (`.ax-logo-svg`); the preloader mark flies to the
  swoosh portion of `[data-nav-logo]`, so keep that attribute on the header logo wrapper.
- **Change palette/fonts:** tokens live in `app/globals.css` (`:root` + `@theme`); fonts are
  loaded in `app/layout.tsx`. Mirror hex changes in `config/brand.ts → palette`.
- **Add a market:** append to `data/markets.ts` (id/label/slug/cities/summary/heroImage/status,
  optional `inventoryCount` only when verified). Mega-menu, destination index, search index and
  featured filters update automatically. Greece stays `coming-soon` with `cities: []` until
  cities are supplied.
- **Add a property:** append a typed record to `data/properties.ts`. Keep `priceOnRequest: true`
  until a verified price exists; set `lastVerifiedAt` (ISO date) and `sourceStatus` as the CMS
  verifies it. Strict rule: no invented prices, dates or availability.
- **Tune the preloader:** `features.preloaderMinMs` (default 2000). It plays once per 24h
  (`localStorage ax-preloader-at`); disable via `features.preloaderEnabled: false`, the
  `no-preloader` class on `<html>`, or `?no-preloader` in the URL for testing.
- **Hero video:** `brandConfig.media.heroVideoMp4` / `heroVideoWebm` (WebM preferred when set),
  `features.heroVideo` kill-switch. Poster loads first; video streams only on good connections,
  pauses off-screen, and retries after the first user interaction.

## Guardrails baked in

- Brand/copy strings (utility bar, CTAs, search placeholder/no-results, footer tagline and the
  full disclaimer) live in `config/brand.ts` and render verbatim.
- No statistics, offices, phone numbers, emails, socials, partner names or testimonials are
  rendered anywhere — none have been supplied. `legalName` stays `[CLIENT INPUT REQUIRED]`
  and is never rendered publicly.
- “Become a Partner” is the only partner CTA (no login/portal exists yet).
- Events: `ax:open-inquiry` ({projectName, subject}), `ax:filter-market` (market id),
  `ax:filter-stage` (stage label) — the Phase-2 modal/sections already in `InquiryModal`
  and `FeaturedProperties` consume them.
- Accessibility/perf: landmarks + single H1, focus rings, `aria-current/selected`, keyboard
  menus/search/modal, ≥44px targets, reserved aspect ratios, priority hero poster,
  no `backdrop-filter` on touch/<1280px, Lenis desktop-only, reduced-motion fallbacks
  throughout (simple fades, no split/parallax/autoplay).

Imagery is Unsplash/Pixabay royalty-free placeholder stock — replace URLs in `data/*` and
`config/brand.ts` with licensed client/CMS media for launch.
