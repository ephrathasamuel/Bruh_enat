const { chromium } = require(process.env.PW_CORE || 'playwright-core');
const BASE = (process.env.BASE_URL || 'http://localhost:5180').replace(/\/$/, '');
const out = require('path').join(__dirname, 'out') + '/'; require('fs').mkdirSync(out, { recursive: true });
const URL = `${BASE}/`;
const ORDER = '1234567890';
async function keys(page, digits) {
  for (const d of digits) await page.locator('.pin-grid button.pin-key').nth(ORDER.indexOf(d)).click();
  await page.locator('.pin-key-ok').click();
  await page.waitForTimeout(3500);
}
async function hold(page) {
  const b = await page.locator('.app-title').first().boundingBox();
  await page.mouse.move(b.x + 5, b.y + 5); await page.mouse.down(); await page.waitForTimeout(2300); await page.mouse.up();
  await page.waitForTimeout(500);
}
const msg = (page) => page.locator('.setup-msg').textContent().catch(() => '-');
const where = (page) => page.evaluate(() => document.querySelector('.cover-screen') ? 'A' : document.querySelector('.pin-grid') ? 'pad' : document.querySelector('.cal-grid, .calendar') ? 'calendar' : 'B?');
const overflow = (page) => page.evaluate(() => {
  const W = window.innerWidth; const bad = [];
  if (document.documentElement.scrollWidth > W + 1) bad.push('page ' + document.documentElement.scrollWidth);
  for (const el of document.querySelectorAll('.b-main *, .b-top *')) {
    const r = el.getBoundingClientRect();
    if (r.width && r.right > W + 1 && getComputedStyle(el).position !== 'fixed' && !el.closest('.ui-subtabs')) { bad.push((el.className || el.tagName) + ' ' + Math.round(r.right)); if (bad.length > 3) break; }
  }
  return bad;
});
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const problems = [];
  for (const [name, w, h, scheme] of [['desk-light', 1280, 800, 'light'], ['desk-dark', 1280, 800, 'dark'], ['phone-light', 390, 844, 'light'], ['phone-dark', 390, 844, 'dark']]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => problems.push(name + ' JS ' + e.message));
    await page.goto(URL); await page.waitForTimeout(800);
    const cov = await overflow(page); if (cov.length) problems.push(name + ' calendar ' + cov.join(','));
    for (let k = 0; k < 3; k++) await page.locator('.top-actions button').last().click(); await page.waitForTimeout(400);
    await keys(page, '1111'); await keys(page, '1111');
    await hold(page);
    if (await page.locator('.picture-key').count()) { await page.locator('.pin-cancel').first().click(); await page.waitForTimeout(200); }
    await keys(page, '2234'); await keys(page, '2234'); await page.waitForTimeout(2500);
    for (const lang of ['en', 'am', 'om', 'ti', 'so']) {
      await page.selectOption('.b-top select', lang); await page.waitForTimeout(300);
      const heads = await page.locator('.ui-nav-head').count();
      let n = 0;
      for (let g = 0; g < heads; g++) {
        await page.locator('.ui-nav-head').nth(g).click(); await page.waitForTimeout(150);
        const desk = await page.locator('.ui-nav-group').nth(g).locator('.ui-nav-item').first().isVisible();
        const sel = desk ? page.locator('.ui-nav-group').nth(g).locator('.ui-nav-item') : page.locator('.ui-subtabs .chip');
        const subs = Math.max(1, await sel.count());
        for (let i = 0; i < subs; i++) {
          if (await sel.count()) { await sel.nth(i).click(); await page.waitForTimeout(250); }
          n++;
          const bad = await overflow(page);
          const raw = await page.evaluate(() => (document.body.innerText.match(/(what|bot|tg|share|speak|plan|ask)\.[a-zA-Z.]+/g) || []).slice(0, 3));
          if (raw.length) bad.push('RAW KEY ' + raw.join(' '));
          if (!(await page.locator('.ui-what').count())) bad.push('no what line');
          const title = (await page.locator('.page-title').textContent().catch(() => '?')).slice(0, 30);
          if (bad.length) { problems.push(`${name} ${lang} ${title}: ${bad.join(', ')}`); await page.screenshot({ path: out + `sw-${name}-${lang}-${g}-${i}.png`, fullPage: true }); }
        }
      }
      if (lang === 'en') console.log(name, 'screens per language:', n);
    }
    await ctx.close();
  }
  for (const [p, w] of [['partner.html', 390], ['ussd.html', 390], ['partner.html', 1280]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 844 } }); const page = await ctx.newPage();
    await page.goto(`${BASE}/` + p); await page.waitForTimeout(1000);
    const bad = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (bad) problems.push(p + ' ' + w + ' overflow');
    await ctx.close();
  }
  console.log('PROBLEMS', problems.length); for (const p of problems) console.log(p);
  await browser.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
