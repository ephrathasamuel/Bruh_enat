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
  // Talk to someone now with no person yet
  await go('Now', 'Talk to someone now');
  ok('no person: shows Add my person', await page.getByRole('button', { name: 'Add my person' }).count() > 0);
  await clickNoNav(page.locator('a[href="tel:7711"]').first()); await blur();
  ok('Call 7711 + focus lost: still in B', await inB());
  await page.getByRole('button', { name: 'Add my person' }).click(); await page.waitForTimeout(300);
  ok('Add my person opens My plan with empty fields', (await page.locator('#plan-person').inputValue()) === '');
  await page.fill('#plan-person', 'Hanna'); await page.fill('#plan-phone', '0911223344'); await page.fill('#plan-codeWord', 'blue cup');
  await page.getByRole('textbox', { name: 'Link code' }).fill('Ab12cd34ef'); await page.getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByRole('checkbox', { name: /send where I am/ }).check();
  await page.getByRole('button', { name: 'Allow location now' }).click(); await blur(); await page.waitForTimeout(600);
  ok('location question + focus lost: still in B', await inB());
  await page.getByRole('button', { name: 'Save my plan' }).click(); await page.waitForTimeout(600);
  ok('plan saved', (await page.locator('.status-msg').allTextContents()).some((t) => t.includes('Saved')));
  await go('Now', 'Talk to someone now');
  const sms = page.locator('a[href^="sms:"]');
  ok('SMS button for Hanna', (await sms.count()) > 0, await sms.first().getAttribute('href'));
  await clickNoNav(sms.first()); await blur();
  ok('Send message + focus lost: still in B', await inB());
  await page.getByRole('button', { name: /Ask my people to check on me/ }).click(); await page.waitForTimeout(800);
  ok('check on me gives honest result', (await page.locator('.status-msg').last().textContent()).length > 10);
  await page.getByRole('button', { name: /^Loud sound/ }).click(); await page.waitForTimeout(200);
  ok('loud sound starts', await page.locator('.ui-alarm-stop').count() > 0);
  await page.locator('.ui-alarm-stop').click(); await page.waitForTimeout(200);
  ok('loud sound stops, still in B', (await page.locator('.ui-alarm-stop').count()) === 0 && await inB());
  // notes
  await go('My space', 'My private notes');
  const on = page.getByRole('button', { name: /Turn on|Start/ }).first(); if (await on.count()) { await on.click(); await page.waitForTimeout(300); }
  const ta = page.locator('textarea').first();
  if (await ta.count()) { await ta.fill('Synthetic test note'); await page.getByRole('button', { name: /Save/ }).first().click(); await page.waitForTimeout(500); }
  ok('notes entry saved', (await page.locator('.item-row').count()) > 0);
  // report with attached notes + confirm
  await go('My space', 'Send a private message');
  await page.getByRole('button', { name: 'Choose a service' }).click(); await page.waitForTimeout(800);
  const svcText = await page.locator('.chip-row').first().innerText();
  ok('service chips show taking cases today', /open today/.test(svcText) && /full today/.test(svcText), svcText.split(String.fromCharCode(10)).join(' / '));
  await page.locator('.chip-row').first().locator('button').first().click();
  ok('chosen service shows hours and status', /taking new messages|full today/.test(await page.locator('.b-main').innerText()));
  await page.getByRole('button', { name: /Someone to talk to/ }).click();
  await page.getByRole('button', { name: /^Today/ }).first().click();
  const att = page.getByRole('checkbox', { name: /notes|attach/i }); if (await att.count()) await att.first().check();
  const boxes = page.locator('label.card.check-label input'); for (let i = 0; i < await boxes.count(); i++) await boxes.nth(i).check();
  ok('pass on tick is optional and shown', /pass my message/.test(await page.locator('.b-main').innerText()));
  await page.getByRole('button', { name: /Send privately/ }).click(); await page.waitForTimeout(3000);
  ok('report sent (confirm box did not lock B)', await inB() && (await page.locator('body').innerText()).match(/code|Code/) !== null);
  await go('My space', 'Messages I sent'); await page.waitForTimeout(800);
  ok('my report listed', (await page.locator('.b-main').innerText()).length > 50);
  // voice command: tap mic, she says "places near me", the places screen opens
  await page.getByRole('button', { name: 'Now' }).first().click(); await page.waitForTimeout(300);
  await page.locator('button:visible', { hasText: /^Home$/ }).first().click(); await page.waitForTimeout(300);
  await page.getByRole('button', { name: 'Speak instead of typing' }).click(); await page.waitForTimeout(900);
  ok('voice command opens the screen she named', /Places that can help/.test(await page.locator('.page-title').textContent()), await page.locator('.page-title').textContent());
  // chat, osc, learn share
  await go('Now', 'Chat with the helper');
  await page.locator('.ui-ask-row input').fill('I want a trusted contact'); await page.getByRole('button', { name: 'Send', exact: true }).click(); await page.waitForTimeout(300);
  const chips = await page.locator('.ui-msg.is-bot').last().locator('button').allTextContents();
  ok('chat answers trusted contact', chips.length > 0, chips.join(', '));
  await page.locator('.ui-msg.is-bot').last().locator('button').first().click(); await page.waitForTimeout(300);
  ok('chat button opens a screen in B', await inB(), await page.locator('.page-title').textContent());
  await go('Find help', 'Private talk with services');
  await page.getByRole('button', { name: /A private room/ }).click(); await page.locator('label.card.check-label input').first().check();
  await page.getByRole('button', { name: 'Send my request privately' }).click(); await page.waitForTimeout(500);
  ok('OSC request opens the private message', (await page.locator('.page-title').textContent()).includes('private message'));
  await go('Good to know', 'Good to know');
  await page.locator('.ui-path').first().click(); await page.waitForTimeout(300);
  await page.locator('.ui-row-btn').first().click(); await page.waitForTimeout(300);
  ok('lesson opens', (await page.locator('.b-main').innerText()).length > 100);
  await page.getByRole('button', { name: 'Do you want to share?' }).last().click();
  await page.getByRole('button', { name: /Talk to someone now/ }).first().click(); await page.waitForTimeout(300);
  ok('share -> talk now', (await page.locator('.page-title').textContent()).includes('Talk'));
  // places
  await page.getByRole('button', { name: 'Find help' }).first().click(); await page.waitForTimeout(300);
  console.log('after Find help:', await page.locator('.page-title').textContent(), '| tabs:', (await page.locator('.ui-subtabs .chip').allTextContents()).join(' / '));
  ok('Help near me loads', (await page.locator('.b-main').innerText()).length > 50);
  await page.locator('.b-main .ui-tile-btn').last().click(); await page.waitForTimeout(200);
  await page.locator('.b-main .ui-tile-btn', { hasText: 'Addis' }).first().click(); await page.waitForTimeout(200);
  if (await page.locator('.b-main .ui-tile-btn', { hasText: 'Kirkos' }).count()) await page.locator('.b-main .ui-tile-btn', { hasText: 'Kirkos' }).first().click();
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: 'Show places that joined' }).click(); await page.waitForTimeout(600);
  const reg = await page.locator('.ui-reg').innerText();
  ok('registered places show after tap', /SYNTHETIC/.test(reg), reg.split(String.fromCharCode(10)).join(' / ').slice(0, 120));
  await clickNoNav(page.locator('.ui-reg a[href^="tel:"]').first()); await blur(); await page.waitForTimeout(300);
  ok('call a registered place keeps her in B', await inB());
  // idle reading with wheel: still in B
  await page.mouse.wheel(0, 300);
  ok('still in B at end', await inB());
  await page.getByRole('button', { name: 'Quick exit' }).click(); await page.waitForTimeout(500);
  ok('quick exit to calendar', !(await inB()) && await page.locator('.cal-cell').count() > 0);
  // USSD all branches
  const u = await ctx.newPage(); await u.goto(`${BASE}/ussd.html`); await u.waitForTimeout(1200); await u.selectOption('#ussd-lang', 'en');
  const tap = async (s) => { for (const k of s) await u.getByRole('button', { name: `Key ${k}` }).click(); await u.getByRole('button', { name: 'Send', exact: true }).click(); await u.waitForTimeout(150); };
  const screen = () => u.locator('.ussd-text').textContent();
  const end = () => u.getByRole('button', { name: 'End', exact: true }).click();
  for (const [path, want] of [[['1', '1'], 'Today'], [['1', '2'], 'calendar'], [['2', '1'], '7711'], [['2', '2', '1'], 'SMS'], [['2', '3', '2'], 'Reference'], [['2', '4'], 'tips'], [['3'], 'Thank'], [['2', '9'], 'Health info']]) {
    await end(); await tap('*123#'); for (const p of path) await tap(p);
    const s = await screen(); ok('USSD ' + path.join('>'), s.toLowerCase().includes(want.toLowerCase()), s.replace(/\n/g, ' / ').slice(0, 90));
  }
  console.log('TOTAL', results.filter((r) => r[1]).length, '/', results.length);
  await browser.close();
})().catch((e) => { console.error('SCRIPT', e.message.split('\n')[0]); console.log('TOTAL', results.filter((r) => r[1]).length, '/', results.length); process.exit(1); });
