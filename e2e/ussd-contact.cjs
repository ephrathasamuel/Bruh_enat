const { chromium } = require(process.env.PW_CORE || 'playwright-core');
const BASE = (process.env.BASE_URL || 'http://localhost:5180').replace(/\/$/, '');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  let pass = 0, fail = 0;
  const ok = (c, m) => { c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', m); };
  for (const lang of ['en', 'am']) {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
    page.on('pageerror', (e) => console.log('ERR', e.message));
    await page.goto(`${BASE}/ussd.html`); await page.waitForTimeout(1200);
    await page.selectOption('#ussd-lang', lang);
    const scr = () => page.locator('.ussd-text').textContent();
    const tap = async (s) => { for (const k of s) await page.getByRole('button', { name: `Key ${k}` }).click(); await page.getByRole('button', { name: 'Send', exact: true }).click(); await page.waitForTimeout(150); };
    await tap('*123#'); await tap('2'); ok((await scr()).includes('5 '), lang + ' health menu shows 5');
    await tap('5'); const empty = await scr(); ok(!empty.includes('{') && /0 /.test(empty), lang + ' empty contact asks for a number: ' + JSON.stringify(empty.slice(0, 40)));
    await tap('12'); ok((await scr()) !== empty, lang + ' bad number shows a retry screen');
    await tap('0911223344'); const saved = await scr(); ok(saved.includes('0911223344'), lang + ' number saved');
    await tap('*123#'); await tap('2'); await tap('5'); const has = await scr(); ok(has.includes('0911223344'), lang + ' second visit shows the contact');
    await tap('1'); ok((await scr()).includes('0911223344'), lang + ' send check on me (demo)');
    await tap('*123#'); await tap('2'); await tap('5'); await tap('2'); await tap('0922000000'); ok((await scr()).includes('0922000000'), lang + ' change number');
    await tap('*123#'); await tap('2'); await tap('5'); await tap('3'); await tap('*123#'); await tap('2'); await tap('5');
    ok(!(await scr()).includes('0922000000'), lang + ' removed, asks again');
    await tap('0'); ok((await scr()).includes('5 '), lang + ' 0 goes back to health menu');
    ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), lang + ' no overflow');
  }
  console.log('TOTAL', pass, '/', pass + fail);
  await browser.close();
})();
