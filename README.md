# AURELIA Developments — Web (Home)

Premium Gulf real-estate home page. **Next.js (App Router) + TypeScript + Tailwind CSS v4**
(CSS variables + utilities) plus a hand-written component stylesheet (`styles/components.css`,
prefix `ax-`) for the bespoke sections. Motion is the **Web Animations API** + a tiny spring
helper (`lib/motion.ts`) and an IntersectionObserver reveal engine — no GSAP/Framer.
**Lenis** runs only on fine-pointer desktops ≥1280px. The globe uses **three.js**, loaded as a
dynamic ES module only by the section that mounts `[data-globe]`.

> Build status: **Group 1 + Group 2 complete** — config/tokens, layout, Preloader, Header
> (mega-menu, mobile drawer, search), sticky Hero + launch rail, StatsGlance, SpaceGlobeTour,
> FootprintBento, AssetPanels, NewsRotator, InvestCTA, Footer, InquiryModal, BackToTop and the
> optional SeasonalLayer.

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
├── config/site.ts          ★ SINGLE CONFIG — brand, contacts, hero media, locales,
│                             feature flags (preloader, heroLoop, seasonalLayer,
│                             seasonalSlogan, recaptchaKey, globe) and dwell times
├── app/
│   ├── layout.tsx          # fonts (Cormorant Garamond + Vazirmatn, size-adjust fallbacks),
│   │                       # meta/OG/Twitter/hreflang, JSON-LD, noscript fallback, footer/modal
│   ├── globals.css         # Tailwind v4 @theme tokens + :root variables (see below)
│   ├── page.tsx            # section order; post-hero content slides over the sticky hero
│   └── api/forms/inquiry/  # stub POST endpoint (reCAPTCHA slot) for the inquiry modal
├── styles/components.css   # ★ hand-written ax- CSS for every bespoke section
├── data/                   # typed seed data — EVERYTHING renders from here
│   ├── markets.ts          # 5 markets: counts, distances, lat/lng, tour notes, flagships
│   ├── projects.ts         # 12 sample projects (2 images each) + 5 categories
│   └── content.ts          # 4 stats, 6 news items, investor downloads
├── lib/
│   ├── motion.ts           # WAAPI helper + spring(stiffness/damping/mass) + wait()
│   ├── searchIndex.ts      # search index generated from data/* (projects+news+markets+pages)
│   └── utils.ts            # cn/pad, reduced-motion, Lenis access, preloader-done flag
└── components/
    ├── Preloader.tsx       # once/24h (localStorage), frame stroke, shimmer meta,
    │                       # masked-gold logo + counter, fly-to-header exit, split panels
    ├── Header.tsx          # utility bar (collapses >40px) + main bar + 2px gold progress
    ├── MegaMenu.tsx        # Markets/Stage left, stacked crossfade panels right
    ├── MobileDrawer.tsx    # full-height drawer, staggered serif links, Markets accordion
    ├── SearchOverlay.tsx   # frosted live search ("/" or ⌘K), <mark> highlighting
    ├── Hero.tsx            # sticky video hero, word reveal after preloader-done,
    │                       # scroll scale/rise/fade, video pause control, bottom bar
    ├── LaunchRail.tsx      # newly-launched glass rail, segmented progress (6s dwell)
    ├── StatsGlance.tsx     # sand stats, 40%-visible count-up, line-art backdrop
    ├── SpaceGlobeTour.tsx  # "Around the region": card + controls + timeline, 7s auto-tour
    ├── globe.ts            # three.js module (dynamic import): sphere/clouds/arcs,
    │                       # DOM markers w/ occlusion, focus/setActive/drawArc API
    ├── FootprintBento.tsx  # bento grid + filters; big first card, portfolio tile,
    │                       # <768px scroll-snap carousel with dots
    ├── AssetPanels.tsx     # expanding panels (→ accordion <1024px), arrow-key support
    ├── NewsRotator.tsx     # self-rotating lead/list (6s), timer bar, cursor preview
    ├── InvestCTA.tsx       # dark photo CTA, 3D-tilted document books, 3 steps
    ├── Footer.tsx          # conversation header, link columns, newsletter, bottom bar
    ├── InquiryModal.tsx    # listens for ax:open-inquiry; focus trap, validation,
    │                       # spinner, drawn-check success + ticket, 6s auto-close
    ├── CountryCodePicker.tsx # flag+dial popover, ~40 countries, searchable
    ├── BackToTop.tsx       # floating button with SVG progress ring (>120px)
    ├── SeasonalLayer.tsx   # optional: waving logo flag + balloons + glowing pill
    │                       # (?preview=1 on · ?preview=0 off · config flag default)
    ├── SmoothScrollProvider.tsx  # Lenis ONLY: fine pointer + ≥1280px, starts post-preloader
    ├── RevealProvider.tsx  # IO reveals (-12% rootMargin, 0.1s stagger), preloader-gated
    └── Logo.tsx            # shared monogram + light/dark wordmark ([data-nav-logo])
```

## Design tokens (`app/globals.css`)

`--ink #3b3e40 · --ink-2 #6b6e70 · --bronze #978b81 · --bronze-d #7d7168 · --sand #e6e4e0 ·
--sand-2 #efede9 · --card #dfddd7 · --line rgba(59,62,64,.16) (–soft .11) · --night #121314 ·
--gold #c9a77c · --gold-light #e2c08f` + gold gradient `#f3dcb4 → #e2c08f → #c79a5e`,
`--ease cubic-bezier(.22,1,.36,1)`, radii 18/12/8px, pill buttons. Theme-color `#171717`.
Type scale: H1 `clamp(2.6rem,5.4vw,4.75rem)`, H2 `clamp(2.1rem,3.8vw,3.5rem)`, eyebrow `.75rem`
uppercased with a fading flex line. Container max `100rem`, padding 1rem → 2rem (≥1024) → 5rem (≥1280).

## Rebrand / extend

| Change | Where |
|---|---|
| Brand name, tagline, phone/email/address, hero media | `config/site.ts` |
| Colours | `app/globals.css` `:root` + `@theme` (mirror hexes in `config/site.ts → tokens`) |
| Fonts | `app/layout.tsx` (`next/font` variables) |
| Feature flags (preloader, hero loop, seasonal + slogan, reCAPTCHA key, globe) | `config/site.ts → features` |
| Dwell times (hero rail 6000ms · globe tour 7000ms · news 6000ms) | `config/site.ts → dwell` |
| Add a market | append to `data/markets.ts` (lat/lng + note) — mega-menu, search, chips, globe markers/arcs and timeline pick it up |
| Add a project | append to `data/projects.ts` (set `featured`/`newlyLaunched` to surface in menus/rail/globe card) |
| Add news / change stats | `data/content.ts` |

## Notes

- **Preloader:** once per 24h (`localStorage ax-preloader-at`). Disable with
  `features.preloader: false`, the `no-preloader` class on `<html>`. `<noscript>` hides it.
  It locks scroll (scrollbar-compensated) and dispatches `preloader-done`.
- **Events:** CTAs dispatch `ax:open-inquiry` (optional `{projectName, subject}` detail);
  market chips/cards dispatch `ax:filter-market` (slug) which the bento grid listens to.
- **Globe module API** (also on the canvas): `focus(lat,lng,ms,zoom)`, `setActive(id)`,
  `drawArc(id)`, `drawAllArcs()`, `hideArcs()`, `highlightArc(id)`. Textures load from
  threejs.org examples; self-host them under `public/` for production reliability.
- **Seasonal layer:** off by default. Set `features.seasonalLayer: true` (optionally dated in
  your CMS) or preview with `?preview=1` / `?preview=0`. Slogan: `features.seasonalSlogan`.
- **i18n/RTL:** logical properties throughout (`margin-inline`, `inset-inline`, `text-align:start`,
  `[dir=rtl]` overrides). Vazirmatn (Arabic included) is the body font; add an `/ar` route with
  `lang="ar" dir="rtl"` and translated `data/*` copy to ship Arabic.
- **Performance:** no `backdrop-filter` on touch or <1280px (CSS-enforced), Lenis desktop-only,
  hero video only on good connections (poster otherwise, pauses off-screen), lazy images with
  reserved aspect ratios, globe renders on-demand and pauses off-screen.
- Imagery: Unsplash/Pixabay royalty-free placeholders — swap URLs in `data/*` / `config/site.ts`.
