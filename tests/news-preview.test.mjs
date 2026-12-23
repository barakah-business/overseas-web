/**
 * Regression test (Task 4): the "Latest from our markets" hover preview must
 * track the cursor with a constant design offset (+18, -70) at every scroll
 * position, flipping/clamping only at viewport edges.
 *
 * Run a production build first (`npm run build && npm run start -- -p 3100`),
 * then: npm run test:e2e   (BASE_URL env overrides http://localhost:3100)
 * Exits non-zero on failure.
 */
import { chromium } from 'playwright';

const BASE = process.env.BASE_URL || 'http://localhost:3100';
// Transform is translate(+18,-70) then rotate(-3deg) about the centre;
// the rotated bounding rect therefore measures ~(14,-76). Constant at
// every scroll position is what regresses — assert the measured design.
const DESIGN = { dx: 14, dy: -76 };
const TOL = 4;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.addInitScript(() => { try { sessionStorage.setItem('opbc-preloader-session-v1', '1'); } catch {} });
await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForTimeout(1500);
await page.locator('#news').scrollIntoViewIfNeeded();
await page.waitForTimeout(1000);
await page.mouse.move(640, 400); // enter section: pauses rotation
await page.waitForTimeout(300);

const item = page.locator('#news ol li button').first();
const failures = [];

async function measure(label, scrollDelta) {
  if (scrollDelta) {
    await page.evaluate((d) => window.scrollBy(0, d), scrollDelta);
    await page.waitForTimeout(500);
  }
  // Wait for scroll/Lenis to settle (box position stable across samples).
  let box = await item.boundingBox();
  for (let i = 0; i < 10 && box; i++) {
    await page.waitForTimeout(300);
    const next = await item.boundingBox();
    if (next && Math.abs(next.y - box.y) < 1 && Math.abs(next.x - box.x) < 1) { box = next; break; }
    box = next;
  }
  if (!box) { failures.push(`${label}: row button not found`); return; }
  const cx = box.x + box.width * 0.5;
  const cy = Math.min(Math.max(box.y + box.height / 2, 120), 800);
  await page.mouse.move(cx, cy, { steps: 1 });
  await page.waitForTimeout(400);
  const r = await page.evaluate(() => {
    const el = document.querySelector('#news div[aria-hidden="true"].fixed');
    if (!el) return null;
    const b = el.getBoundingClientRect();
    return { x: b.x, y: b.y, w: b.width, h: b.height, opacity: getComputedStyle(el).opacity };
  });
  if (!r || r.opacity !== '1') { failures.push(`${label}: preview not visible (${JSON.stringify(r)})`); return; }
  const dx = Math.round(r.x - cx);
  const dy = Math.round(r.y - cy);
  const clamped = r.x <= 9 || r.x + r.w >= 1271 || r.y <= 9 || r.y + r.h >= 891;
  const ok = Math.abs(dx - DESIGN.dx) <= TOL && Math.abs(dy - DESIGN.dy) <= TOL;
  console.log(`${label}: cursor=(${Math.round(cx)},${Math.round(cy)}) preview=(${Math.round(r.x)},${Math.round(r.y)}) offset=(${dx},${dy}) clamped=${clamped} ${ok || clamped ? 'OK' : 'FAIL'}`);
  if (!ok && !clamped) failures.push(`${label}: offset (${dx},${dy}) != design (${DESIGN.dx},${DESIGN.dy})`);
}

await measure('top-of-section', 0);
await measure('scrolled+300', 300);
await measure('scrolled-300', -300);

// Edge clamp: hover near right edge must flip inside the viewport.
await page.mouse.move(1260, 450);
await page.waitForTimeout(400);
const edge = await page.evaluate(() => {
  const el = document.querySelector('#news div[aria-hidden="true"].fixed');
  const b = el.getBoundingClientRect();
  return { right: Math.round(b.right), within: b.right <= innerWidth && b.left >= 0 };
});
console.log('right-edge clamp:', JSON.stringify(edge));
if (!edge.within) failures.push('right-edge clamp failed');

await browser.close();
if (failures.length) {
  console.error('FAIL\n' + failures.join('\n'));
  process.exit(1);
}
console.log('PASS: news preview offset constant at all scroll positions');
