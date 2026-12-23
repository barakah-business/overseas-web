# Accessibility & visual clarity report (Task 7)

Method: axe-core via Playwright (`tests/audit/audit-axe.mjs`) on **every page** in Chromium, plus WebKit/Firefox spot checks (home/contact/properties); Lighthouse mobile (Accessibility/SEO/Performance) on home/contact/destinations; manual keyboard walk (Tab order, visible focus, Escape closes drawer/modal with focus returned), touch-target measurement at 390px, simulated 200% text zoom (Task 1), and screenshot review at 320–1920px. Automated tools miss text-over-video contrast and focus-order sense — noted below where checked by hand.

Raw axe output: `screenshots/after/axe-report.json` (final run: **0 violations on all 17 pages in Chromium; 0 in WebKit/Firefox spot checks**).

## Issues found and fixed

| # | Issue | Page(s) | Severity | Fix | Status |
|---|-------|---------|----------|-----|--------|
| 1 | `label-content-name-mismatch` — timeline stop buttons’ `aria-label` ("Show X") didn’t contain/match visible text | Home (destinations) | Serious | Accessible name now comes from visible content only (aria-label removed); re-verified clean in all 3 engines | Fixed |
| 2 | `landmark-unique` — two `<nav aria-label="Markets">` landmarks (hero bottom bar + footer) | Home (all engines) | Moderate | Hero nav renamed to “Featured destinations” | Fixed |
| 3 | `landmark-main-is-top-level` / duplicate `<main>` — About page rendered its own `<main>` inside the layout `<main id="main">` | About | Moderate | Inner `<main>` replaced with fragment | Fixed |
| 4 | `color-contrast` — privacy-consent subtext at 70% ink (`text-ink-2/70`) below 4.5:1 | Careers, Contact forms | Serious | Full-strength `text-ink-2` | Fixed |
| 5 | Touch targets < 24px: footer company/market links (20px), card “Explore …” links (17px), footer Partner/back-to-top buttons (17–20px), breadcrumb links (17px) | Sitewide | Moderate (WCAG 2.5.8 AA) | min-height 28px (+py-1) on footer/card links, 44px on back-to-top, CSS rule giving breadcrumb links 28px targets. Inline in-sentence links (e.g. “Careers page” inside a paragraph) are exempt under 2.5.8 and left as text links | Fixed |
| 6 | Consent checkboxes measure 20×20px | Forms | Low | The clickable label row (text + box) is the effective target (~44px+ row); box itself kept at design size. Not measured as a failure by axe | Accepted (label is the target) |

## Manual checks (pass)

- **Keyboard:** skip link is first Tab stop with a 2px solid focus outline (`:focus-visible` global rule); Tab reaches header controls in order; Escape closes mobile drawer/search/mega-menu and the enquiry modal, with focus returned to the trigger (verified for the drawer).
- **Structure:** exactly one `<h1>` per page (all 17 pages measured); landmarks unique after fixes; form errors use `role="alert"` + `aria-describedby`; success uses `role="status"`.
- **Motion:** carousels (destinations, news) pause on hover/focus and have pause/play controls; `prefers-reduced-motion` disables auto-advance and the WhatsApp pulse.
- **Reflow:** no horizontal page overflow at 320–1920px (Chromium/WebKit/Firefox spot checks) or under simulated 200% text zoom.
- **Contrast over media:** hero/globe copy sits over dark scrims by design; axe (which can evaluate text over images where determinable) reports no violations. Video-region text was screenshot-reviewed — legible, but automated contrast over moving video cannot be certified; flagged as residual risk below.

## Lighthouse (mobile, simulated throttling)

| Page | Metric | Before (6573c77) | After (this branch) |
|------|--------|------------------|---------------------|
| Home | Performance | 77 | 79 (re-run; first run 49 — high variance from external hero media) |
| Home | Accessibility | 100 | 100 |
| Home | SEO | 100 | 100 |
| Home | LCP | 6.2s | 5.8s (target <2.5s **not met** — pre-existing: external hero video/image over throttled network) |
| Home | CLS | 0.009 | 0.009 |
| Contact | Perf / A11y / SEO | — (not captured) | 100 / 100 / 100 (LCP 1.1s) |
| Destinations | Perf / A11y / SEO | — (not captured) | 100 / 100 / 100 (LCP 1.2s) |

INP is not reported by simulated-throttling Lighthouse runs (`interaction-to-next-paint` audit absent); TBT was 10–120ms on the stable runs.

## Still open / not verified

- **Home LCP < 2.5s target not met** (before or after): the hero depends on external media (Pexels poster/videos, Unsplash) under simulated 4G. Needs client-supplied/locally-hosted hero media or a poster strategy decision — not a regression from this work.
- Text-over-video contrast is screenshot-reviewed only; cannot be certified by tooling.
- Screen-reader testing with VoiceOver/NVDA was not performed (no SR available in this environment); keyboard/axe/manual DOM checks only.
- Lighthouse “before” scores for contact/destinations were not captured pre-work (only home was reconstructed from commit `6573c77`).
