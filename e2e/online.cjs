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
const results = [];
const ok = (name, pass, extra = '') => { results.push([name, pass]); console.log((pass ? 'PASS ' : 'FAIL ') + name + (extra ? ' | ' + extra : '')); };
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: ['geolocation'], geolocation: { latitude: 11.59, longitude: 37.39 } });
  { const rp = await browser.newPage(); await rp.goto(`${BASE}/ussd.html`);
    console.log('real Edge on-device voice:', await rp.evaluate(async () => { const C = window.SpeechRecognition || window.webkitSpeechRecognition; if (!C) return 'no API'; if (C.available) return C.available({ langs: ['en-US'], processLocally: true }); return 'cloud only (no on-device check)'; }).catch((e) => 'error ' + e.message)); await rp.close(); }
  // partner side sets "taking cases today" so her list shows it
  for (const [pid, st, pw, taking] of [['svc.ewla', 'ewla.staff01', 'ewla-demo-01', true], ['demo.osc', 'osc.staff01', 'osc-demo-01', false]]) {
    const l = await (await fetch(`${BASE}/api/partner/login`, { method: 'POST', body: JSON.stringify({ partnerId: pid, staffId: st, pass: pw }) })).json();
    await fetch(`${BASE}/api/partner/status/save`, { method: 'POST', body: JSON.stringify({ session: l.session ?? l.token, taking, hours: 'Mon to Fri 8:30 to 17:00', langs: ['am', 'en'] }) });
  }
  await ctx.addInitScript(() => {
    class FakeRec { static available() { return Promise.resolve('available'); }
      start() { setTimeout(() => { this.onresult && this.onresult({ results: [[{ transcript: window.__said || 'places near me' }]] }); this.onend && this.onend(); }, 300); }
      abort() {} }
    window.SpeechRecognition = FakeRec;
  });
  const page = await ctx.newPage();
  page.on('dialog', (d) => d.accept());
  page.on('pageerror', (e) => ok('no JS error', false, e.message));
  const inB = () => page.locator('.b-shell').count().then((n) => n > 0);
  const blur = async () => { await page.evaluate(() => { window.dispatchEvent(new Event('blur')); }); await page.waitForTimeout(200); };
  const go = async (group, item) => {
    const g = page.getByRole('button', { name: group }).first(); if (await g.count()) await g.click();
    await page.getByRole('button', { name: item, exact: true }).first().click(); await page.waitForTimeout(300);
  };
  const clickNoNav = async (loc) => { await loc.evaluate((a) => a.addEventListener('click', (e) => e.preventDefault(), { once: true })); await loc.click(); };
  await page.goto(URL); await page.waitForTimeout(800);
  for (let k = 0; k < 3; k++) await page.locator('.top-actions button').last().click(); await page.waitForTimeout(400);
  await keys(page, '1111'); await keys(page, '1111');
  await hold(page);
  if (await page.locator('.picture-key').count()) { await page.locator('.pin-cancel').first().click(); await page.waitForTimeout(200); }
  await keys(page, '2234'); await keys(page, '2234'); await page.waitForTimeout(2500);
  ok('enter B after setup', await inB());
  await page.selectOption('.b-top select', 'en'); await page.waitForTimeout(300);
  await page.getByRole('button', { name: 'I understand' }).click().catch(() => {});
  await go('Find help', 'Photos or messages online');
  ok('online screen opens', await page.getByRole('heading', { name: 'Photos or messages online' }).count() > 0);
  ok('7711, 991 and EWLA call links', (await page.locator('a[href="tel:7711"]').count()) > 0 && (await page.locator('a[href="tel:991"]').count()) > 0 && (await page.locator('a[href="tel:+251115508783"]').count()) > 0);
  ok('no outside link', (await page.locator('.b-main a[href^="http"]').count()) === 0);
  const ow = async () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok('390 no overflow', (await ow()) <= 0); await page.screenshot({ path: out + 'online-390.png', fullPage: true });
  await page.setViewportSize({ width: 320, height: 700 }); await page.waitForTimeout(300);
  ok('320 no overflow', (await ow()) <= 0); await page.screenshot({ path: out + 'online-320.png' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.selectOption('.b-top select', 'am'); await page.waitForTimeout(400);
  ok('am no raw keys', !(await page.locator('.b-main').innerText()).includes('online.'));
  ok('am 390 no overflow', (await ow()) <= 0); await page.screenshot({ path: out + 'online-am.png', fullPage: true });
  await page.selectOption('.b-top select', 'en'); await page.waitForTimeout(300);
  await page.getByRole('button', { name: 'Send a private message to a service' }).click(); await page.waitForTimeout(400);
  ok('send opens report form', (await page.locator('.b-main').innerText()).length > 0 && await page.getByRole('heading', { name: /private message|Report|Send/i }).count() > 0);
  await page.screenshot({ path: out + 'online-send.png' });
  await page.getByRole('button', { name: 'Now' }).first().click(); await page.waitForTimeout(400);
  const box = page.getByRole('textbox').first(); await box.fill('my photos leaked'); await page.getByRole('button', { name: 'Go', exact: true }).click(); await page.waitForTimeout(400);
  await page.screenshot({ path: out + 'online-helper.png' }); console.log(await page.locator('.b-main').innerText().then(s=>s.slice(0,600))); ok('helper finds the screen', await page.getByRole('button', { name: 'Photos or messages online' }).count() > 0);
  console.log(results.filter(([, p]) => p).length + '/' + results.length);
  await browser.close();
})();
