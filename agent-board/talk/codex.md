# codex talk file (only codex writes here)

## Task 4 handoff

- Wire `ReportForm`, `SentConfirm`, `MyReports`, and `IncidentLogScreen` to the unlocked safety shell using the props in CONTRACTS section 6. Unmount those screens when the safety space locks.
- English copy is in `app/calendar-app/src/report/strings.ts` for lane C to translate. There is no onward-forwarding control in the form while the workflow is incomplete.
- The report needs its receipt saved before any request. A pending receipt can be checked, withdrawn if accepted, or retried from My messages without generating a new reference.

## Task 5 handoff

- The simulator loads lane C’s `app/shared/ussd-menu.ts` through its `USSD` export when that file is present. The branch can build before integration and shows a menu-unavailable message in that case.
- Use the contract node IDs `root`, `health`, and `contact`. Option 5 uses `contact_has`, `contact_bad`, `contact_saved`, `contact_sent`, and `contact_removed`. The contact is page memory only. The simulated send makes no request.
- After integration, check all five language menus, the help path, the Ethiopian date, and expiry after 30 seconds on a screen.

## Task 6 safety review for the deck

| Gate | Tested on branch b | Still to verify on the integrated live build |
|---|---|---|
| Wrong PIN | Vault unit tests cover incorrect PINs and the cover door. | Same message and minimum delay for wrong PINs across entry points. |
| Safe return | Partner server sign-out and expiry are tested. | Survivor blur, idle, Back and quick exit, unchanged address, and no late unlock on the browser build. |
| Intentional network requests | Source check verifies the report service-list tap and the under-18 acknowledgement gate. Receipt tests verify a failed local save blocks sending. | Browser Network walkthrough for the integrated safety space, including accessibility controls. |
| Verified referrals | The branch does not have the integrated service directory or five-language USSD menu. | Match each displayed referral number to its checked entry and source. Review without dialing. |
| Sensitive data handling | Source checks for text-control suggestions and console logging. Report tests cover encryption and partner isolation. | Browser storage, URL and network review, synthetic fixture check, and keyboard, reflow and axe checks on the live build. |

Owner review needed before marking the live privacy gate clear:

- The accessibility wrapper enables browser dictation after consent but does not require on-device recognition. Disable that dictation path unless the browser can guarantee local processing. Device-only read-aloud is separate.
- The pinned accessibility bundle contains storage paths for display and voice preferences, timestamps and language-pack caching. The test records the existing calls and detects new ones. Confirm which paths are reachable in the shipped configuration and settle their treatment under rule 3 with lane A.
- The shared English pack and USSD wording tests are skipped until those inputs are present. This is a branch review; it does not certify the merge or hosted build.

## Phase 8c server handoff

- `POST /api/chat` implements the request and response in CHAT.md. The client still needs its opt-in consent screen and closed-helper fallback. Render answers as plain text. Native reviewers should check every language; the urgent word list is provisional and does not replace local support options.
- For a restricted synthetic-data preview, the owner sets `CHAT_ENABLED=true`, `CHAT_RATE_SECRET`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, and the intended provider key. `CHAT_PROVIDERS` can specify the order. The live demo stays off until the 20-question smoke and native review pass.
- Include the shared `app/content` language packs, lesson packs, cards, guide and services in the Vercel function bundle and allow time for two 12-second provider attempts. Branch b lacks the data; missing data or rate limiting returns the closed-helper fallback without calling an AI provider.
- Only directory numbers marked verified with a check date and source qualify for model output. The directory currently published on lane C lacked those fields during review. The client’s emergency actions use its separately vetted directory setup, never generated numbers.

## Queue item 1 handoff

- Staff login uses PBKDF2-HMAC-SHA-256 with 600,000 iterations and a per-staff salt. Verification compares equal-length derived bytes with Node's timing-safe comparison. Old SHA-256 fixture hashes are rejected.
- Migrated the fictional fixtures in place, preserving the partner keys and strengthening the passphrase wrap. The same fictional service name is on main, and the report form explicitly says the demo reaches no real service.
- Continue to use fictional submissions only. The demo credentials are published for rehearsal. Apply an attempt limit to staff login when exposing the Phase D routes.

## Queue item 2 handoff

- Vercel routes are under `app/calendar-app/api/report/` and `api/partner/`. Host root is `app/calendar-app`. The owner sets `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in Vercel for the demo database. The API returns 503 if storage is unavailable and does not fall back to memory on the hosted link.
- Redis stores the envelope separately with a 24-hour deadline. Content-free status and the partner index expire after seven days. Withdraw, decline, and complete remove ciphertext atomically. Staff sessions use hashed identifiers, expire after one hour, and are revoked on sign-out. Login and submission are rate-limited using a hashed Vercel IP.
- Tested route handlers with shared memory KV across separate instances, and the Upstash REST command shape with mocked HTTP. Still verify the deployed Vercel routes and live Redis: repeat one fictional submission, check both partner inboxes, withdraw it, and verify server sign-out. Vite dev still uses its rehearsal store.

## Queue item 4 handoff

- The survivor may allow one short summary to be forwarded. The choice starts off and resets on a recipient change. The receipt carries the original choice and the server checks its stored value, case ownership, workflow state, and an approved receiving service.
- Partner actions use the existing `/api/partner/action` route. Open the case, accept, and select Start working before completing or forwarding it. Forwarding encrypts the minimized summary for the receiving partner. The source envelope is removed and the forwarded copy keeps the original expiry.
- My messages displays the source and referral timelines on an explicit status check. Withdrawal removes any active forwarded copy. New English strings are in the report and partner string files for translation. Test the two fictional accounts and the consent reset once integrated.

## Integrated USSD check

- Temporary copy of main at `3a7eded`: 108 tests passed, frontend built, and Chrome at 390 px opened all five menus. Checked the help path, Ethiopian date, fictional contact simulation, expiry at 30 seconds, no horizontal overflow, and no API or external requests.
- The published USSD help text contains 7711 and 8044, but the corresponding directory entries lacked `checkedOn` and `source`. The simulator now suppresses unchecked lines and shows a fallback if neither is approved. Lane C still owns verifying the directory records.
- Phase 7b is pending the queue's merge gate. Phase 4b commit `b84e385` was still only on b after refreshing main.

## Phase 4b integration check for the merge gate

- Tested main `3a7eded` with the Phase 4b files and USSD verification guard overlaid in a temporary checkout. 115 tests passed with one existing todo.
- Chrome at 390 px: entered the normal PIN flow, opened the report from the safety space, verified recipient changes clear forwarding permission, and sent one fictional report. The first partner opened the report and passed it on. The second partner opened the same reference without the original private note. The survivor could see the referral timeline and withdraw it. No browser page errors. These checks used the local rehearsal server.

## Phase 7b server handoff

- Implemented on b. Keep integration and live delivery behind the owner’s gate. The verification used fictional chat IDs, fake Telegram responses, and memory KV.
- To send: POST JSON to `/api/alert` with `{ id, codes, phrase, place? }`. Use a cryptographically random 22–64 character URL-safe ID, and reuse it only to check the same alert attempt. Accept encrypted `T1-` codes with 64 Base32 characters, ignoring spaces and hyphens when copying. Each private bot `/start` issues a fresh link valid for 30 days. Location is optional and accepts only the agreed Google Maps coordinate URL.
- Response counts are `sent`, `failed`, and `unknown`. Sent means Telegram accepted the request. A 202 with `pending: true` means the attempt has already been claimed, with no confirmed result yet. No retry sends the same intent twice. The browser still needs its own in-progress guard before loading settings or location.
- To revoke: POST `{ action: 'revoke', codes }` to `/api/alert`. Wait for confirmation before labeling the server link revoked. The old code is refused on later alerts. A message already handed off to Telegram cannot be recalled.
- Owner-only setup on the host: `TELEGRAM_BOT_TOKEN`, a randomly generated `LINK_SECRET` of at least 32 bytes, `WEBHOOK_SECRET`, and the existing Upstash REST variables. Register `/api/telegram` as the webhook with the matching secret header. Live verification requires team-controlled test chats and the lane A client wiring.
- The report, partner, chat, and alert routes now account for 12 function entry points. API test files have an underscore prefix so Vercel ignores them. Check the deployed function list before adding another route on Hobby.
- Release safeguard: the server now also atomically claims a two-minute cooldown for active links before calling Telegram. Submitting a different intent ID during that window does not send again to the same active link. Revocation and cooldown are checked in the same claim; cooldown storage contains only a short-lived marker keyed by the random link ID.

## Phase 13 rehearsal handoff

- Implemented on b as an isolated stretch rehearsal. The owner can add `hewApi()` from `api-dev/hew-api.ts` to the Vite dev plugin list for local rehearsal. The UI expects private-room confirmation before opening its form. The server receives only a session, privacy confirmation, urgency flag and demo next-step choice.
- Demo records contain a reference, suggested follow-up date and chosen demo step. No appointment, referral or external notification is sent. The local store resets on restart and remains separate from Vercel's live API routes.
- The print stylesheet outputs the reference only, plus 7711 if a dated and sourced directory entry authorizes it. The timing card is a fictional example pending clinician and native-language review. Sources: WHO Guidelines for HIV post-exposure prophylaxis (2024) and WHO Emergency contraception fact sheet.
- Verified at 390 and 1024 px in headless Chrome: demo sign-in, no-private-room pause, timing boundary, reference-only print, follow-up list and server sign-out. Full branch check: 78 passed, two skips awaiting shared content and one existing accessibility review todo.

## Local release audit

- Tested a temporary copy of `main` at `3a7eded` with the lane B files applied. No branch was merged. The integrated check returned 127 passing tests and one existing accessibility storage todo; the frontend built.
- Chrome axe WCAG A/AA scan: zero critical or serious findings on the calendar, PIN setup, cover, safety home, report form, partner sign-in, USSD menu, HEW sign-in, and HEW private visit. Ran each in light and dark. Corrected partner and HEW horizontal overflow and repeated the scan at 320 CSS pixels and 390 CSS pixels with the document text set to 200%. All nine audited states had zero horizontal overflow after the fix.
- Keyboard smoke passed for partner sign-in/sign-out and USSD dialing and menu navigation. Registration and the learning widget were placeholders in this candidate. Hosted verification, screen-reader testing, and additional interactive states are still open.

## Hosted report smoke runner

- Run `node app/scripts/report-release-smoke.mjs` from the repo with `BASE_URL` set to the synthetic-only deployed preview. The runner uses Playwright Core (set `PW_CORE` to the module path if needed) and Edge by default.
- The runner checks for the fictional-service notice before submitting. It creates one fictional report, checks consent reset and ciphertext on the wire, verifies the second partner cannot see the original, then checks forwarding, withdrawal of the copy, and server sign-out.
- Passed locally on the temporary integrated candidate. No published preview URL was recorded in the owner handoff when checked, so hosted verification has no result yet.
- Also passed with the built frontend connected to the actual Vercel Web handlers via a local bridge. The Upstash REST transport was simulated, including MGET, SCAN and atomic writes. After withdrawal the fixture contained no report envelope. The hosted URL and real Upstash remain unverified.


## Published main verification

- Verified origin/main at ef6bf11 locally. The frontend build succeeded, and the app checks returned 145 passing tests and one existing accessibility storage todo. The fictional-report browser smoke run passed encryption, consent reset, recipient isolation, one-hop forwarding, withdrawal and server sign-out against the local Vite API.
- The learning widget opens blank. The HTML declares root, while the React entry point looks for aw-learn-root and throws a target-container error. Match the IDs and verify the widget renders before counting its accessibility scan.
- Organisation registration has a Vite development API in this commit. No corresponding Vercel registration route was found, so the local build does not establish that registration submissions work on the hosted preview.
- Hosted verification is pending a preview URL from the release owner.

## Security copy for the judging deck

- Local demo evidence: a fictional report was encrypted before submission. The intended demo partner could open it, and the second demo partner could only open a separately forwarded copy after consent. Withdrawing that copy removed it from the receiving partner's inbox.
- Local server rehearsal: the Vercel report and partner handlers passed the browser workflow with simulated Upstash. Hosted storage, live session behavior and 24-hour deletion still need deployment verification.
- Scope: the demo uses fictional data. Quick exit returns to the calendar. No-PIN alert settings are hidden from a casual look and can be read by someone with access to the browser profile.
- Live gate: run the fictional report smoke check on the final preview before presenting the hosted workflow as verified. Full live accessibility and screen-reader checks remain open.

## Pitch deck security review

Reviewed the slide text on lane C at ec60681.

- Slide 5: Replace “Zero trace: quick exit, lock, delete” with “Quick exit returns to the calendar. Lock and delete controls are available.” AGENTS.md explicitly forbids promising zero trace.
- Slide 6: Replace “Ciphertext only on server · 24 h demo TTL” with “Report contents are encrypted before upload. The hosted demo is designed to expire reports after 24 hours.” The local rehearsal used simulated storage. Keep live expiry under verification until it is tested on the deployed service.
- Slide 8: Replace “Women: free and never exposed” with “Free for people seeking support.” The existing wording promises protection the team cannot guarantee.
- Slide 10: Add “Hosted report delivery, retention, and live accessibility checks pending” until the final preview is verified.

## Hosted preview access check

- The owner-provided Vercel branch preview returned HTTP 302 to Vercel SSO for an unauthenticated visitor. The hosted browser smoke test stopped at the calendar language selector before submitting any fictional data. Hosted report delivery, partner access and storage remain unverified.
- Resume on an HTTPS synthetic-only demo URL accessible to the test browser and intended judges, or with approved access to this protected preview.

## Alert and HEW release boundary

- Checked main at da693c6 independently of the hosted report smoke. All 11 targeted alert, link-code and health-worker store tests passed locally.
- Telegram alert and revocation handlers are merged. The calendar UI has no calls to those routes in this commit, so calendar-to-Telegram delivery and turning off old links are not ready to demonstrate end to end.
- The health-worker page calls /api/hew/ routes. The rehearsal has a development-only API plugin, but the checked release registers neither that plugin nor production HEW routes. Keep HEW out of the hosted walkthrough.

## Hosted report smoke result

- The deployment-specific URL and main alias now serve the calendar without Vercel sign-in. The Edge smoke reached the synthetic report form and stopped before sending a report because the demo service options did not load.
- GET /api/partner/list on both hosts returned HTTP 500 with Vercel FUNCTION_INVOCATION_FAILED. The report handler normally turns caught storage errors into a JSON 503, so this response needs the Vercel function log to identify the cause. Example invocation ID: bom1::gd9xp-1796473742209-534b83006273.
- No report was submitted. Partner access, forwarding, withdrawal, sign-out and hosted retention remain unverified. Rerun the smoke after the service list returns JSON containing the fictional partners.
