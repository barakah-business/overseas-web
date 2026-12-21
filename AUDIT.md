# Homepage Audit — Overseas Property & Business Consultants

Branch: `audit/homepage` (from `revamp/overseas` @ `f3df839`) · Report-only pass — no fixes applied.
Method: impeccable `audit` playbook; detector run once (`impeccable detect --json app components styles`);
real-browser captures at 1920 / 1440 / 1280 / 1024 / 768 / 390 / 360 (headless Chrome) plus in-app
Chromium at 846px for interactions; manual interaction tests (preloader cold, logo hover, drawer,
search, modal validation, filters, panels, globe drag/markers). Lighthouse is unavailable in the
in-app browser (noted, not scored). No `PRODUCT.md`/`DESIGN.md` exists yet (`context` reported
`NO_PRODUCT_MD` / `EXISTING_VISUAL_SYSTEM`) — the incumbent implementation was used as authority.

## Audit Health Score

| # | Dimension | Score | Key Finding |
|---|-----------|-------|-------------|
| 1 | Accessibility | 2 | Teal small text on paper is 3.22:1 (WCAG AA fail); several sub-44px targets |
| 2 | Performance | 3 | Lean JS (127 kB first load), lazy globe chunk; hero files are large but streamed by segment |
| 3 | Responsive Design | 2 | Header content overflows the container from ~1024–1670px; mobile CTA visibility bug |
| 4 | Theming | 3 | Token system consistent; ~53 hard-coded hex literals remain (mostly overlays/white-on-dark) |
| 5 | Implementation Integrity | 3 | Coherent locked layout; detector: 5 warnings, all intentional patterns (see below) |
| **Total** | | **13/20** | **Acceptable — significant work needed (responsive + a11y)** |

## Implementation Integrity Verdict

**Pass, with responsive defects.** The implementation expresses one coherent, product-specific
system: locked section order, shared tokens, data-driven rendering, and consistent motion
primitives. Detector run: **5 warnings, all in `styles/components.css`** — 1× `gradient-text`
(preloader shimmer meta, line 164 — intentional decorative loading text, false-positive in
context) and 4× `layout-transition` (utility-bar `max-height` collapse, bento tagline
`max-height`, mobile panel `height`, news-row `max-height/padding` collapse). These are
single-property accordion/collapse animations that don't thrash in practice; flagged for
awareness, not failure. Zero detector findings in TSX.

## Executive Summary

- Audit Health Score: **13/20 (Acceptable)**
- Issues: **0× P0 · 3× P1 · 6× P2 · 4× P3**
- Top critical issues:
  1. Header overflows its container at 1200–1670px widths — primary CTA clipped, nav links wrap raggedly.
  2. “Speak to an Advisor” renders below 640px despite `hidden` (unlayered `.ax-btn` beats Tailwind's layered `hidden`), crowding the mobile header.
  3. Brand teal `#0E9B78` small text on paper is 3.22:1 — fails WCAG AA for normal text.

## Detailed Findings

### [P1] Desktop header overflows its container (≈1024–1670px)
- **Location:** `components/Header.tsx:114-160`, `styles/components.css:281` (`.ax-nav-link`)
- **Category:** Responsive
- **Evidence:** Measured intrinsic widths — logo 130px + nav 885px + actions ~511px + gaps ≈ **1,637px**, vs container content width 1,136px @1200, 1,120px @1280, 1,280px @1440, max 1,440px @1600+. Rendered results: at 1440 the CTA's right edge lands at 1517px (clipped, “SPEAK TO AN AD…”); at 1280 the “Become a Partner” link also clips; at 1024 the CTA extends 16px past the viewport. Nav links “About Us”, “Our Expertise”, “News & Insights” wrap to two lines at 1440, misaligning the bar.
- **Impact:** Primary conversion CTA is partially off-screen on common laptop widths; header looks broken/alignment-ragged.
- **Recommendation:** Below ~1680px hide “Become a Partner” and/or reduce nav gap (32px→20px) and link tracking; alternatively raise the burger breakpoint. Pick one and re-measure at 1200/1280/1440/1920.
- **Suggested command:** `$impeccable adapt`

### [P1] “Speak to an Advisor” visible below 640px and clips the mobile header
- **Location:** `components/Header.tsx:137`, `styles/components.css:8` (`.ax-btn { display:inline-flex }`)
- **Category:** Responsive / Implementation Integrity
- **Evidence:** At 390px the button computes `display:flex` (241px wide, right edge 460px) despite `hidden min-[640px]:inline-flex`. Cause: hand-written `components.css` is unlayered CSS, which wins over Tailwind v4's layered utilities — `.ax-btn`'s `display:inline-flex` beats `.hidden` at every width. Screenshot confirms the clipped blue pill at 390/360px.
- **Impact:** Mobile header is overcrowded and the CTA text is cut off — the exact failure the breakpoint existed to prevent.
- **Recommendation:** Wrap the header CTA visibility in an `ax-` class with its own media query (e.g. `.ax-header-cta` hidden <640px), or put component CSS in a layer below utilities. Re-check all `hidden` + `ax-btn` combinations.
- **Suggested command:** `$impeccable adapt`

### [P1] Brand teal small text fails WCAG AA on paper (3.22:1)
- **Location:** token `--brand-teal #0E9B78` used for small text on `--paper` (e.g. principles/journey indices, panel indices, hover states)
- **Category:** Accessibility
- **Evidence:** Computed ratios: teal/paper **3.22:1**, ink-2/paper 5.87:1 ✓, white/brand-blue 5.28:1 ✓, brand-green/night 6.03:1 ✓, light-teal/night 9.35:1 ✓. Only teal-on-paper fails AA for normal text (<4.5:1); several usages are 11–15px semibold — below the large-text threshold.
- **Impact:** Low-vision users can't reliably read teal labels/indices on light sections.
- **Recommendation:** Reserve `#0E9B78` on paper for large/decorative elements; use `--brand-blue-deep` (#064C84, ~8:1 on paper) for small text on light backgrounds.
- **Suggested command:** `$impeccable harden`

### [P2] Sub-44px touch targets (×14 measured near-viewport)
- **Location:** header search (42×42), burger (48×36), hero market links (~20px tall), footer legal links (~16px), filter pills (~38px), back-to-top (48px at rest, 29px while scaled-in state measured)
- **Category:** Accessibility / Responsive
- **Impact:** WCAG 2.5.8 (AA) minimum 24px is met for text links in sentences, but standalone controls (search, burger, pills) fall short of the 44px platform convention — harder taps on mobile.
- **Recommendation:** min-height 44px on icon buttons/pills; add vertical padding to footer legal links and hero market strip links.
- **Suggested command:** `$impeccable harden`

### [P2] Mobile drawer has no focus trap or initial focus
- **Location:** `components/MobileDrawer.tsx`
- **Category:** Accessibility
- **Evidence:** Drawer locks scroll and closes on Escape (verified), but Tab moves focus behind the overlay into the page. Search overlay and inquiry modal both trap correctly (verified) — drawer is the inconsistent one.
- **Impact:** Keyboard/screen-reader users can tab into occluded content while the drawer is open.
- **Recommendation:** Reuse the modal's Tab-cycle handler and autofocus the close button on open.
- **Suggested command:** `$impeccable harden`

### [P2] Globe section is very tall and empty-right on tablet/mobile
- **Location:** `components/SpaceGlobeTour.tsx`, `styles/components.css` `.ax-globe-section`
- **Category:** Responsive / Layout
- **Evidence:** At 846px the section is 1,684px tall: card (~368px wide, left/centred) sits over a large empty navy area, then the globe mounts below it. The canvas itself works (idle rotation, drag verified: markers moved 146–318px on drag; marker click switches card + arc). At desktop the composition matches the reference intent (card left, earth right, strip below).
- **Impact:** Tablet/phone users scroll a long, half-empty section; the globe — the section's subject — appears late.
- **Recommendation:** On <1024px, order the globe above the card (flex order) with the heading retained above it, and/or overlap the card onto the globe's lower edge (reference mobile pattern).
- **Suggested command:** `$impeccable layout`

### [P2] Clip-reveal headings depended on a manual-check fallback (fixed during prior pass, fragile)
- **Location:** `components/RevealProvider.tsx:27-42`
- **Category:** Implementation Integrity
- **Evidence:** IntersectionObserver accounts for `clip-path`, so `data-reveal="clip"` headings reported as non-intersecting forever (7/7 stuck hidden in the pre-fix audit). Current build adds a manual viewport check on scroll/resize — verified 7/7 clip headings and 36/36 reveals trigger on a slow scroll. Residual risk: instant anchor jumps that skip a heading past the viewport leave it hidden until scrolled back.
- **Recommendation:** Keep the manual check; consider also revealing clip elements whose rect has passed above the viewport after a one-time full-page scan.
- **Suggested command:** `$impeccable harden`

### [P2] Hero video payloads are heavy; first-clip start depends on streaming luck
- **Location:** `config/site.ts` (`media.heroVideos`), `components/Hero.tsx`
- **Category:** Performance
- **Evidence:** Files: Lagos 720p 38MB (30-min source, streamed by range — only the 14s segment loads), Riviera HD 7.6MB, Mediterranean HD 30.8MB, Pixabay 15.9MB. Playback verified (readyState 4, rotation Lagos→Riviera confirmed). On the client's real mobile/laptop connections the first frame can lag several seconds behind the poster moment.
- **Impact:** Poster covers the wait gracefully, but LCP-adjacent smoothness and data cost vary; the 60fps Mediterranean clip is the heaviest per-second.
- **Recommendation:** Re-encode hero clips to ≤10s seamless loops at 1080p (or ship the 720p Mediterranean), and consider a WebM encode. Keep poster-first + connection gating.
- **Suggested command:** `$impeccable optimize`

### [P2] No PRODUCT.md / DESIGN.md (documentation gap)
- **Location:** repo root
- **Category:** Implementation Integrity
- **Evidence:** `impeccable context` → `NO_PRODUCT_MD`, `designPath: null`.
- **Impact:** Brand/layout guardrails currently live only in chat history and code comments; future agents must re-derive them.
- **Recommendation:** Run `$impeccable init` to capture product truth, then `$impeccable document` for the token/component system.
- **Suggested command:** `$impeccable init`

### [P3] Detector: layout-transition warnings (intentional patterns)
- **Location:** `styles/components.css:268, 671, 746, 775`
- **Category:** Performance
- **Evidence:** Utility-bar `max-height`, bento tagline `max-height`, mobile panel `height`, news-row `max-height/padding` transitions. Single-property, infrequent, and already grid-row based where applicable (accordion).
- **Recommendation:** Accept, or switch utility/tagline reveals to `grid-template-rows`/`transform` in a polish pass.
- **Suggested command:** `$impeccable polish`

### [P3] Preloader corner meta runs together at wide viewports
- **Location:** `components/Preloader.tsx` (`.ax-pre-meta` corners)
- **Category:** Layout (polish)
- **Evidence:** At 1566px capture, top-left markets line and top-right brand name sit ~30px apart on one line; readable but tight. Mobile sizing is handled (media query <640px).
- **Recommendation:** Shorten the top-right to the short brand name or drop letter-spacing to .22em at ≥1024px.
- **Suggested command:** `$impeccable polish`

### [P3] Globe texture limb speckle + Dubai/UAE marker proximity
- **Location:** `components/globe.ts` (cloud alphaMap, specular map), market coords
- **Category:** Theming / Polish
- **Evidence:** Cloud layer at 0.12 opacity still speckles at the limb (source texture); Dubai and Abu Dhabi markers are one merged UAE marker now, so no overlap remains there — this item is only the cloud speckle.
- **Recommendation:** Accept, or drop the specular map entirely (it contributes most speckle).
- **Suggested command:** `$impeccable polish`

### [P3] SeasonalLayer ships disabled
- **Location:** `components/SeasonalLayer.tsx`, `config/site.ts` (`features.seasonalLayer: false`)
- **Category:** Implementation Integrity
- **Evidence:** Component returns null by default but is bundled and mounted in layout.
- **Recommendation:** Keep (config-gated) or lazy-load it when the flag flips on.
- **Suggested command:** `$impeccable distill`

## Patterns & Systemic Issues

- **Unlayered component CSS vs Tailwind layers:** `styles/components.css` (unlayered) silently overrides layered utilities of equal specificity — already caused one visible bug (mobile CTA) and is a systemic trap for any future `hidden`/`flex` utility on `ax-` classes. Fix once, centrally (layer ordering or ax-prefixed responsive helpers), not per-instance.
- **Breakpoint assumptions at exactly 1200px:** the header switches nav on at 1200px but its content needs ~1,637px — the 1200–1670 band was never visually captured in earlier passes (browser window was 846px). Any future fixed-header work should be measured at 1200/1280/1440/1920.
- **Reveal system fragility:** opacity-based IO reveals are robust; clip-path reveals needed a manual fallback. New reveal types must be checked against IO's clipping behaviour.

## Positive Findings

- Zero horizontal page overflow at 360–1920 (body `overflow-x: clip` + contained absolutes); no broken images in the final pass.
- All 36 reveal elements trigger on a slow scroll (7/7 clip headings after the provider fix); reduced-motion paths verified in code for preloader, logo, globe and reveals.
- Globe: idle rotation, drag (146–318px marker travel), marker clicks, tour auto-advance and arc drawing all verified working; markers occlude correctly on the far side.
- Hero playlist: all four clips rotate with crossfades (Lagos→Riviera confirmed live), pause/off-screen behaviour correct, poster seamless.
- Search (debounced skeletons, `<mark>` highlighting, exact empty copy), inquiry modal (focus trap, validation incl. required privacy, success state) and drawer all pass interaction tests with no console errors.
- Content guardrails clean: no gold hexes/classes, no QAR/Gulf markets, no fabricated stats/prices/offices/contacts, Greece has no published cities, disclaimer present in footer and under listings.

## Recommended Actions

1. **[P1] `$impeccable adapt`** — Fix desktop header overflow (1200–1670px) and the <640px CTA visibility bug; re-measure at 1200/1280/1440/1920/390.
2. **[P1] `$impeccable harden`** — Teal-on-paper contrast (3.22:1) on small text; sub-44px targets; drawer focus trap.
3. **[P2] `$impeccable layout`** — Tablet/mobile globe section order and height (globe before/below card without the empty right field).
4. **[P2] `$impeccable optimize`** — Re-encode hero loops (short seamless ≤10s clips, WebM), drop globe specular speckle.
5. **[P2] `$impeccable init`** — Capture PRODUCT.md, then document the design system.
6. **[P3] `$impeccable polish`** — Preloader meta spacing, layout-transition animations, SeasonalLayer gating.

You can ask me to run these one at a time, all at once, or in any order you prefer.

Re-run `$impeccable audit` after fixes to see your score improve.

---

## Resolution — `$impeccable adapt` pass (responsive header only)

Both P1 header findings fixed; no other components touched.

- **Cascade root cause:** `styles/components.css` is now wrapped in `@layer components`
  (keyframes extracted and kept global), so Tailwind's layered utilities — notably
  `hidden` / responsive display variants — correctly win over `.ax-btn` at equal
  specificity. The 390px mobile CTA clip is gone.
- **Desktop fit (content-driven breakpoints):** full nav + “Become a Partner” now show
  only where they genuinely fit — nav at ≥1440px with tighter spacing/type
  (gap 32→20px, .75rem/.2em → .72rem/.12em, restored at ≥1680px), partner link at
  ≥1920px, CTA padding reduced, logo one step smaller below 1440px, and the burger
  breakpoint raised to match (drawer available <1440px, incl. destinations accordion).
- **Validation (headless Chrome, measured):** 360/390/640/768/1024/1280/1440/1670/1920 —
  zero horizontal overflow at every width; no header element extends past the viewport
  at any tested width (remaining “offenders” are the intentionally clipped globe wrap
  and a footer button at exactly 1024px, out of scope for this pass). Drawer opens/Esc
  closes at 1280px; destinations mega-menu opens on hover at 1440px. Remaining from the
  audit: P1 contrast, P2 targets/drawer trap/globe tablet order, P2 hero payloads.
