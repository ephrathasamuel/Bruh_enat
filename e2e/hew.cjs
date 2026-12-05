const { chromium } = require(process.env.PW_CORE || 'playwright-core');
const BASE = (process.env.BASE_URL || 'http://localhost:5180').replace(/\/$/, '');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const results = []; const ok = (m, c, x = '') => { results.push([m, c]); console.log(c ? 'PASS' : 'FAIL', m, x); };
  for (const [w, h] of [[1024, 768], [390, 844]]) {
    const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
    const errs = []; page.on('pageerror', (e) => errs.push(e.message));
    await page.goto(`${BASE}/hew.html`); await page.waitForTimeout(1000);
    await page.fill('#hew-id', 'hew.demo01'); await page.fill('#hew-pass', 'hew-demo-01');
    await page.getByRole('button', { name: 'Sign in' }).last().click(); await page.waitForTimeout(800);
    const body = await page.locator('body').innerText();
    ok(w + ' login works on main server', /A woman is here/.test(body) && !/Wrong ID|Could not reach/.test(body));
    ok(w + ' SYNTHETIC banner', /SYNTHETIC/.test(body));
    ok(w + ' no overflow, no errors', !(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) && errs.length === 0, errs.join('; '));
  }
  console.log('TOTAL', results.filter((r) => r[1]).length, '/', results.length);
  await browser.close();
})().catch((e) => { console.error('SCRIPT', e.message.split('\n')[0]); process.exit(1); });
