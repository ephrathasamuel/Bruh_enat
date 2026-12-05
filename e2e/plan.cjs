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
(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  for (const [name, w, h, scheme] of [['desk', 1280, 800, 'light'], ['phone', 390, 844, 'dark']]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme });
    const page = await ctx.newPage();
    await page.goto(URL); await page.waitForTimeout(800);
    for (let k = 0; k < 3; k++) await page.locator('.top-actions button').last().click(); await page.waitForTimeout(400);
    await keys(page, '1111'); await keys(page, '1111');
    await hold(page);
    if (await page.locator('.picture-key').count()) { await page.locator('.pin-cancel').first().click(); await page.waitForTimeout(200); }
    await keys(page, '2234'); await keys(page, '2234');
    await page.waitForTimeout(4000); await page.screenshot({ path: out + name + '-B0.png' });
    console.log(name, 'in B:', await where(page), await msg(page));
    await page.selectOption('.b-top select', 'en'); await page.waitForTimeout(300);
    await page.getByRole('button', { name: 'I understand' }).click().catch(() => console.log('no welcome'));
    const go = async (group, item) => {
      const g = page.getByRole('button', { name: group }).first();
      if (await g.count()) await g.click();
      await page.getByRole('button', { name: item }).first().click();
      await page.waitForTimeout(300);
    };
    await go('My space', 'My plan');
    await page.fill('#plan-person', 'Hanna');
    await page.fill('#plan-phone', '0911 22 33 44');
    await page.fill('#plan-codeWord', 'blue cup');
    await page.fill('#plan-place', 'My aunt in Bole');
    await page.getByRole('button', { name: 'ID card' }).click();
    await page.getByRole('button', { name: 'Save my plan' }).click(); await page.waitForTimeout(500);
    console.log(name, 'saved msg:', await page.locator('.status-msg').textContent().catch(() => '-'));
    await page.screenshot({ path: out + name + '-plan.png', fullPage: true });
    await go('Now', 'Talk to someone now');
    console.log(name, 'sms href:', await page.locator('a[href^="sms:"]').getAttribute('href').catch(() => 'none'));
    const over = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    console.log(name, 'overflow:', over);
    await page.screenshot({ path: out + name + '-help.png', fullPage: true });
    await page.getByRole('button', { name: /Loud sound/ }).click(); await page.waitForTimeout(300);
    await page.screenshot({ path: out + name + '-alarm.png' });
    await page.locator('.ui-alarm-stop').click(); await page.waitForTimeout(200);
    console.log(name, 'alarm stopped:', (await page.locator('.ui-alarm-stop').count()) === 0);
    await ctx.close();
  }
  await browser.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
