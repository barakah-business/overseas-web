import puppeteer from 'puppeteer-core';

const lum = (hex) => {
  const c = hex.replace('#', '');
  const v = [0, 2, 4].map((i) => parseInt(c.substr(i, 2), 16) / 255).map((s) => (s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4));
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
};
const ratio = (a, b) => { const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x); return Math.round(((l1 + 0.05) / (l2 + 0.05)) * 100) / 100; };
console.log('CONTRAST teal-on-paper', ratio('#0B7A5F', '#F7F5F0'), '| white-on-teal', ratio('#FFFFFF', '#0B7A5F'), '| teal-on-paper-2', ratio('#0B7A5F', '#EEF3F4'));

const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--no-sandbox', '--enable-unsafe-swiftshader'],
});
const setup = async (w, h, mobile = false) => {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile });
  await page.evaluateOnNewDocument(() => { try { sessionStorage.setItem('opbc-preloader-session-v1', '1'); } catch {} });
  await page.goto('http://localhost:3100/', { waitUntil: 'domcontentloaded', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 2500));
  return page;
};

for (const [w, h, m] of [[360, 640, true], [390, 844, true], [640, 900, false], [1024, 768, false], [1440, 900, false], [1920, 1080, false]]) {
  const page = await setup(w, h, m);
  const out = await page.evaluate(() => {
    const headerBtns = [...document.querySelectorAll('header a, header button')].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && getComputedStyle(el).display !== 'none';
    }).map((el) => {
      const r = el.getBoundingClientRect();
      return (el.getAttribute('aria-label') || el.textContent.trim().slice(0, 18)) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' right=' + Math.round(r.right);
    });
    return {
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      headerItems: headerBtns,
      shortHeader: headerBtns.filter((s) => { const m = s.match(/ (\d+)x(\d+) /); return m && (Number(m[1]) < 44 || Number(m[2]) < 44); }),
    };
  });
  console.log(w, 'overflowX=' + out.overflowX, 'shortHeader=', JSON.stringify(out.shortHeader));
  await page.close();
}

// Drawer focus trap at 390
{
  const page = await setup(390, 844, true);
  await page.click('[aria-label="Open menu"]');
  await new Promise((r) => setTimeout(r, 900));
  const focusedInDrawer = await page.evaluate(() => {
    const d = document.querySelector('.ax-mobile-drawer');
    return d ? d.contains(document.activeElement) : false;
  });
  let stayedIn = true;
  for (let i = 0; i < 14; i++) {
    await page.keyboard.press('Tab');
    const inside = await page.evaluate(() => document.querySelector('.ax-mobile-drawer')?.contains(document.activeElement));
    if (!inside) stayedIn = false;
  }
  await page.keyboard.press('Escape');
  await new Promise((r) => setTimeout(r, 500));
  const restored = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'));
  console.log('drawer focusIn=', focusedInDrawer, 'tabCycleStaysIn=', stayedIn, 'focusRestoredTo=', restored);
  await page.close();
}
await browser.close();
