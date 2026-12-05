import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_CORE || 'playwright-core');
const rawUrl = process.env.BASE_URL;
if (!rawUrl) throw new Error('Set BASE_URL to the synthetic-only demo or local rehearsal.');
const base = new URL(rawUrl);
if (base.protocol !== 'https:' && !(base.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(base.hostname))) {
  throw new Error('Use HTTPS for a hosted demo.');
}

const endpoint = (path) => new URL(path, base).href;
const details = { viewport: { width: 390, height: 850 } };
const demoNote = 'Fictional release smoke note. Do not retain in a receiving summary.';
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
let cleanup;
let withdrawn = false;
const button = (page, name) => page.getByRole('button', { exact: true, name });

function at(route, method = 'POST') {
  return (request) => request.method() === method && request.url() === endpoint(route);
}

async function partner(service, staff, pass) {
  const page = await browser.newPage(details);
  await page.goto(endpoint('/partner.html'));
  await page.getByText('Rehearsal only. Use fictional information and the demo accounts.', { exact: true }).waitFor();
  await button(page, 'Choose a service').click();
  await page.getByLabel('Service', { exact: true }).selectOption(service);
  await page.getByLabel('Staff ID').fill(staff);
  await page.getByLabel('Passphrase').fill(pass);
  await button(page, 'Sign in').click();
  return { page, inbox: await refresh(page) };
}

async function refresh(page) {
  const [response] = await Promise.all([
    page.waitForResponse((response) => at('/api/partner/inbox')(response.request())),
    button(page, 'Refresh inbox').click(),
  ]);
  assert.equal(response.status(), 200, 'Partner inbox must work on this deployment.');
  const inbox = await response.json();
  assert.ok(Array.isArray(inbox));
  return inbox;
}

function openCase(page, hash) {
  return button(page, 'Open report · ' + hash.slice(0, 8));
}

try {
  const survivor = await browser.newPage(details);
  await survivor.goto(endpoint('/'));
  await survivor.getByLabel(/Language/).selectOption('en');
  for (let click = 0; click < 3; click++) await button(survivor, 'My notes').click();

  async function enterPin(pin) {
    await survivor.locator('#pin-h').waitFor();
    for (const digit of pin) await button(survivor, digit).click();
    await survivor.locator('.pin .pad .primary').click();
  }
  async function enterSafety() {
    await survivor.locator('#new-in').fill('6284');
    await survivor.locator('#new-in').press('Enter');
  }
  await enterPin('2473');
  await survivor.locator('#pin-h').filter({ hasText: 'Enter the PIN again' }).waitFor();
  await enterPin('2473');
  await survivor.locator('#cover-h').dispatchEvent('pointerdown');
  await survivor.locator('#pin-h').filter({ hasText: 'Choose a second PIN' }).waitFor();
  await enterPin('6284');
  await survivor.locator('#pin-h').filter({ hasText: 'Enter the PIN again' }).waitFor();
  await enterPin('6284');
  await enterSafety();
  await button(survivor, 'I understand').click();

  let listRequests = 0;
  survivor.on('request', (req) => { if (at('/api/partner/list', 'GET')(req)) listRequests++; });
  await button(survivor, 'Send a private message').click();
  await survivor.getByText('Demo: this message reaches no real service.', { exact: true }).waitFor();
  assert.equal(listRequests, 0, 'Service choices must wait for the user’s tap.');
  await button(survivor, 'Choose a service').click();
  const service = survivor.getByLabel('Service', { exact: true });
  await service.locator('option[value="svc.ewla"]').filter({ hasText: 'DEMO, not a real service' }).waitFor({ state: 'attached' });
  assert.equal(listRequests, 1);

  const forward = survivor.getByRole('checkbox', { name: /may pass a short summary/ });
  await service.selectOption('svc.ewla');
  await forward.check();
  await service.selectOption('demo.osc');
  assert.equal(await forward.isChecked(), false, 'Forwarding approval must reset on recipient changes.');
  await service.selectOption('svc.ewla');
  await survivor.getByRole('checkbox', { name: 'Health care', exact: true }).check();
  await survivor.getByRole('radio', { name: 'Now', exact: true }).check();
  await survivor.getByRole('radio', { name: 'I will contact the service', exact: true }).check();
  await survivor.getByRole('checkbox', { name: /I agree to send these details/ }).check();
  await forward.check();
  await survivor.getByText('Add a note (optional)', { exact: true }).click();
  await survivor.getByLabel('Add a note (optional)', { exact: true }).fill(demoNote);

  const [submission] = await Promise.all([
    survivor.waitForRequest(at('/api/report/send')),
    button(survivor, 'Send message').click(),
  ]);
  const request = submission.postDataJSON();
  assert.equal(request.allowForwarding, true);
  assert.equal(request.envelope.v, 1);
  assert.equal(Object.hasOwn(request.envelope.epk, 'd'), false);
  assert.equal(submission.postData().includes(demoNote), false);
  await survivor.getByRole('heading', { name: 'The service accepted your message.' }).waitFor();
  const code = await survivor.locator('.private-form strong').innerText();
  await button(survivor, 'My messages').click();
  await survivor.getByText('Reference: ' + code, { exact: true }).waitFor();
  const [firstStatus] = await Promise.all([
    survivor.waitForRequest(at('/api/report/status')),
    button(survivor, 'Check status').click(),
  ]);
  cleanup = firstStatus.postDataJSON();
  assert.equal(cleanup.codeHash, request.codeHash);

  const { page: sender } = await partner('svc.ewla', 'ewla.staff01', 'ewla-demo-01');
  const { page: receiver, inbox: receivingBefore } = await partner('demo.osc', 'osc.staff01', 'osc-demo-01');
  assert.equal(receivingBefore.some(({ id }) => id === request.codeHash), false, 'Other partner cannot see the source case.');
  await openCase(sender, request.codeHash).click();
  await sender.getByText(demoNote, { exact: true }).waitFor();
  await button(sender, 'Accept').click();
  await button(sender, 'Start working on it').click();
  await button(sender, 'Choose a service to pass it on to').click();
  await sender.getByLabel('Receiving demo service').selectOption('demo.osc');
  await sender.getByRole('checkbox', { name: /I checked the receiving service/ }).check();
  await button(sender, 'Pass on').click();
  await sender.getByRole('status').filter({ hasText: 'Passed on' }).waitFor();
  assert.equal(await openCase(sender, request.codeHash).count(), 0);

  const referralHash = createHash('sha256').update('referral:' + request.codeHash).digest('base64');
  const receivingAfter = await refresh(receiver);
  assert.equal(receivingAfter.filter(({ id }) => id === referralHash).length, 1);
  await openCase(receiver, referralHash).click();
  await receiver.getByRole('heading', { name: 'Fictional report · ' + code }).waitFor();
  assert.equal(await receiver.getByText(demoNote, { exact: true }).count(), 0);
  await receiver.close();
  await sender.close();
  await survivor.bringToFront();

  if (await button(survivor, 'My notes').isVisible()) {
    for (let click = 0; click < 3; click++) await button(survivor, 'My notes').click();
    await enterPin('2473');
    await enterSafety();
    await button(survivor, 'Messages I sent').click();
  }
  await button(survivor, 'Check status').click();
  await survivor.getByText(/Passed on to Sample Zone/).waitFor();
  await button(survivor, 'Withdraw').click();
  const confirmation = survivor.getByRole('group', { name: 'Withdraw this message from the service?' });
  await button(confirmation, 'Withdraw').click();
  await survivor.getByRole('status').filter({ hasText: 'Withdrawn' }).waitFor();
  withdrawn = true;

  const { page: finalReceiver, inbox: receivingWithdrawn } = await partner('demo.osc', 'osc.staff01', 'osc-demo-01');
  const removed = receivingWithdrawn.find(({ id }) => id === referralHash);
  assert.equal(removed?.state, 'withdrawn');
  assert.equal(removed?.envelope, null, 'Withdrawing the report must remove the active copy.');
  const [logout] = await Promise.all([
    finalReceiver.waitForResponse((response) => at('/api/partner/logout')(response.request())),
    button(finalReceiver, 'Sign out').click(),
  ]);
  assert.equal(logout.status(), 200);
  await finalReceiver.getByText('Signed out.', { exact: true }).waitFor();
  console.log('PASS: encrypted fictional submission, recipient isolation, consent reset, one-hop forwarding, withdrawal and server sign-out.');
} finally {
  if (cleanup && !withdrawn) {
    try {
      const response = await fetch(endpoint('/api/report/withdraw'), {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cleanup),
        signal: AbortSignal.timeout(5000), redirect: 'manual',
      });
      if (!response.ok) console.warn('The fictional smoke case could not be withdrawn automatically.');
    } catch {
      console.warn('The fictional smoke case could not be withdrawn automatically.');
    }
  }
  await browser.close();
}
