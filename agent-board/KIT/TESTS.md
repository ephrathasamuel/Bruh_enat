# Tests: what each file guards, and the manual browser checks

Baseline (5 Dec, end of live build): 27 test files, 155 tests, all pass; `tsc --noEmit` clean. (4 Dec rehearsal: 19 files, about 100.)
Run from `app/calendar-app`: `npm run check` (same as `npx tsc --noEmit && npx vitest run`). One file: `npx vitest run vault`.
Rule on the day: nobody merges a change while `npm run check` is red. Test names below are the real `it(...)` names, so an agent can retype them.

## 1. Automated tests (Vitest, environment node)

| Phase | File | What it guards |
|---|---|---|
| 1 | `src/vault/vault.test.ts` | Storage has the same shape before and after a safety space exists; PIN A opens cover, PIN B opens safety, anything else opens nothing; a wrong PIN looks the same with or without B; reads back what was written and the cover never sees safety data; raw bytes hold only ciphertext; same PIN for A and B refused; delete everything leaves nothing that opens |
| 1 | `src/vault/duress.test.ts` | Emergency PIN B2 (Quiet PIN): storage shape same with or without it; B2 opens the diary and wipes B (PIN B then opens nothing); B2 must differ from A and B; removing it makes B2 open nothing; a new A or B cannot reuse B2 |
| 1 | `src/vault/door.test.ts` | `openSafetyOnly`: only PIN B opens; PIN A, the Quiet PIN and unknown PINs give nothing, and B is never wiped by a typed item |
| 2 | `src/calendar/ethiopian.test.ts` | Ethiopian to Gregorian and back (2027-01-07 = Genna 2019/4/29; 2026-11-29 = 2019/3/20; Pagume 6 in a leap year); every day 1990 to 2060 round trips; Fasika 2019 and 2018 dates, always a Sunday; 10 fixed holidays in order plus Islamic ones only where known |
| 2 | `src/pin/picture.test.ts` | Picture keys type letters, never digits, and all 10 pictures differ (so a picture PIN never equals a number PIN by accident) |
| 2 | `src/shell/second-pin.test.ts` | Long press creates PIN B only when none exists; opens B or the diary when the typed PIN exists; never accepts PIN A as the second PIN; 'pretend' space stays in memory only |
| 2 | `src/safety/alarm.test.ts` | 10 of the same sign starts the loud sound; fewer or mixed signs do not |
| 3 | `shared/guide-engine.test.ts` | `validatePack` finds: missing node, missing start, duplicate ids, unknown service or card id (an unchecked number can never show), missing text key, unreachable node, a loop with no end. `createWalker`: start, choices and path, back (stays at start), "not safe" reaches the urgent node with 991 and 7711, throws on a bad choice, never changes the pack |
| 3 | `shared/content.test.ts` | The real guide pack has no problems; every service and card has English text; only verified services carry a phone number; the "not safe" answer leads to 991 and 7711 first |
| 4 | `shared/report.test.ts` | Report crypto round trips only with the right partner key; staff passphrase unwraps the partner key, a wrong one does not; codes are easy to read aloud. Store: partner inbox gets the envelope and can decrypt; test 39 access record has no content; test 40 withdraw deletes the envelope; status needs her token (a found code alone tells nothing); test 42 ciphertext gone at 24 h, status kept to 7 days; test 44 decline drops the envelope and never re sends; wrong passphrase or missing session refused |
| 4 | `shared/incident-log.test.ts` | Log off by default; empty entry ignored, long text trimmed; auto delete window works and 0 = never; delete one; turn off deletes all |
| 4 | `api/_lib/link-code.test.ts` | Telegram link codes round trip; accept lower case and spaces; reject a changed chat id (an alert cannot be pointed at another person), another secret, junk and group chats |
| 4b | `shared/partner-workflow.test.ts` | New > Accepted > In progress > Done, her status shows steps and no times; steps out of order refused; referral needs her consent, lands in the other inbox, her status shows where it went; access record logs the referral without content; service status saved by staff, public GET has no secrets; dashboard counts only, average hidden below the minimum |
| 5 | `shared/areas.test.ts` | Area packs exist for the regions; every entry has a source link; no phone is verified without a checkedOn date; ids unique |
| 5 | `src/directory/nearest.test.ts` | Nearest town is right for points near known cities; every town points at a real region and level 2 place |
| 6 | `src/safety/learn/learn.test.ts` | Every lesson has all words in all 5 languages; gentle wording rule (no harsh words on her screens); the Learn page never opens an outside link (no href, no window.open); every English key incl. explanations and extra slides exists in am, om, ti, so |
| 7 | `shared/safety-plan.test.ts` | Phone numbers cleaned; message falls back to the code word; sms link only with a number, body encoded; ready items toggle |
| 7b | `src/vault/alert-slot.test.ts` | Alert slot always exists with the same size, random until set, then round trips, then clears |
| 8 | `shared/intent.test.ts` | Ethiopic and Latin punctuation normalized; every screen has words in all 5 languages; everyday English finds the right screen; mixed languages match at half weight, nonsense matches nothing; never more than 3 results |
| 8b | `src/safety/voice.test.ts` | No speech API: voice stays off; a cloud only browser stays off; asks for processLocally and the right language and returns what she said |
| 9 | `shared/ussd-menu.test.ts` | Same node ids in all 5 languages; every option.next exists; every screen 160 characters or less; 'talk' reachable from root in 3 presses or fewer; max 6 options; no harsh words in English |
| 11 | `src/i18n/t.test.ts` | Every language (am, om, ti, so) has every English key |
| 13 | `shared/hew-store.test.ts` | 72 h care clock (PEP within 72 h, emergency pill up to 5 days, clinician check pending), edges in hours; follow up tomorrow if urgent else 3 days; needs map in fixed order; demo login; session needed on every route; case by code only, never a name; bad input refused; only this worker's cases; session ends at 8 h and on sign out |
| 13 | `src/hew/strings.test.ts` | Amharic has every English key, no empty value; gentle words only; placeholders fill |
| 14 | `shared/registry-store.test.ts` | Safety agreements required, status flow submitted > phone_check > approved; decline needs a reason and declined places never listed; volunteers only under approved organisations; expired places hidden |
| 15 | `src/widget/awareness.test.ts` | 6 topics x 3 lessons; a lesson for men as role models; all 5 languages complete, drafts marked, placeholders match; gentle words, no dashes; never mentions the safety platform; only verified phones; no storage, cookies or network; embed sandboxed with origin check; aw- CSS classes only |
| all | `src/safety-rules.test.ts` | Scans the source: no `crypto.randomUUID`; no localStorage or sessionStorage except the plain theme; every text box has autoComplete off, autoCorrect off, spellCheck false; no console logging; service list fetched only when she opens the choice and under 18 needs a safe adult; no harsh word in English strings or the USSD menu |

Gaps worth a test on the day if time allows (from the checklist): fetch only in the report and alert modules; no phone number on screen that is not in `services.json` and verified; no hard coded words outside `t()`; a jsdom smoke test for PIN routing and quick exit; sw.js never caching `/api`.

## 2. Five review gates (every merge, reviewer reads the diff)
1. Same wrong PIN behaviour everywhere (same message, same minimum time).
2. State cleared on blur, idle and quick exit; URL never changes.
3. No network request without her tap (only the allow list in CONTRACTS section 8).
4. No phone number that is not verified in `services.json` or a verified area entry.
5. No secret, PIN or her words in logs, URLs, localStorage or test fixtures; synthetic data only.

## 3. Manual browser checks

Do each at **390 px wide (phone) and 1280 px (desk)**, in **light and dark** (theme button), in **en and am** at least (om, ti, so: spot check one screen each). Look for: no sideways scroll, no cut text, buttons at least 44 px, Ethiopic renders, nothing flashes the safety space before the PIN.

| # | Check | Pass when |
|---|---|---|
| 1 | Open the app | Calendar month in Ethiopian dates, today marked, holidays named, no hint of safety |
| 2 | First run: make PIN A | Exactly 4 taps (numbers or pictures); 3 or 5 refused with the setup.exactly4 line |
| 3 | Wrong PIN on the front pad | Same shake and same delay every time; with or without B |
| 4 | PIN A | Plain shopping list and reminders only |
| 5 | PIN B on the front pad | Plain wrong shake (B never opens from the front pad, owner rule 4 Dec) |
| 6 | Long press cover title (2 s), new PIN twice | Creates B once; a later long press with an unknown PIN walks the same steps and opens an EMPTY space in memory ("pretend") |
| 7 | Door: in PIN A list, type PIN B digits in "add item" or tap picture items, wait 6 s | B opens; nothing saved as an item |
| 8 | B opens | First open note (general help, can fail or be found, synthetic demo), then home with Breathe first |
| 9 | Quick exit: button, Back button, Shift x3, (phone) shake | Calendar at once, address unchanged; Back and Forward stay on the calendar |
| 10 | Switch tab or wait 60 s in B | Locked back to the calendar |
| 11 | Talk to someone now | 991 and 7711 call links; "Send a message to <name>" opens the SMS app with the code word; note says "you press send" |
| 12 | Loud sound | Full screen, plays until a tap; on a phone without Web Audio shows "cannot play, call 991 or 7711" |
| 13 | My plan | Person, phone, code word, message, safe place, things ready, notes; saved after lock and reopen |
| 14 | Where do you want to go? | Type "breathe", "near me", "send report", an Amharic word: right screens, max 3; nonsense gives the fallback list; "simple computer helper, no advice" line visible |
| 15 | Help near me | Region, then zone, then list; harsh official names hidden; phones only where verified; "Use my location" asks first |
| 16 | Learn | Slides scroll, story card, tap to reveal, picture check, breathing circle (still under reduced motion), finish screen |
| 17 | Report | Consent card; service list loads only after "Choose a service" (watch the Network tab); under 18 shows the card and Send stays off until the safe adult tick; Send gives a reference code; draft gone after Send |
| 18 | Partner page (partner.html) | Log in `svc.ewla` / `ewla.staff01` / `ewla-demo-01`; report appears, decrypts in the browser, accept or decline; her My reports shows the new state |
| 19 | Incident log | Off by default; add entry; attach to a report; auto delete choice |
| 20 | Quiet PIN (B2) | Set in My space; on the front pad it opens the ordinary diary and B is gone |
| 21 | Delete my space | Two steps; afterwards PIN B opens nothing |
| 22 | USSD page (ussd.html) | Dial, menu in the chosen language, 7711 in 2 steps, real date, session ends at 30 s, label "prototype, needs a licensed short code" |
| 23 | Offline | `npm run build && npx vite preview`, open once, DevTools Offline (or Airplane Mode on the phone), reload: calendar and B still work (report send says not sent) |
| 24 | Languages | Switch to am, om, ti, so, en: no English left on her MUST screens except where marked |
| 25 | Network tab overall | Zero requests while browsing B until she taps Choose a service, Show places that joined, Check on me or Send |
| 26 | No PIN loud sound | On the calendar: same day tapped 10 times in 10 s, or same sign x10 in the reminder box, or same PIN key x10: full screen Stop and sound. The emergency mark does nothing on tap |
| 27 | My notes | Opens the PIN pad only after 3 taps within 1.5 s, never on 1 tap |
| 28 | What line + Read aloud | Every B screen has a plain line under the title; Read aloud speaks with a local voice or says none is available |
| 29 | Telegram + Check on me | My plan: connect in 3 steps, location test; without server setup Check on me says honestly "not set up on the server" |
| 30 | Chat with the helper | Answers only with screen buttons; urgent words show 991 and 7711 first; nothing kept after leaving |
| 31 | Voice | Mic shows the honest off message where on device recognition is missing; in Chrome with packs, "breathe" opens Breathe |
| 32 | Report additions | Picture chips; "may pass on" tick; My reports steps timeline; "open today / full today" on each service after the tap |
| 33 | Partner upgrade | Steps in order only, route button only with her yes, handoff checklist, taking cases today saves, dashboard counts |
| 34 | Help near me, places that joined | Approved registry place for her zone appears only after the tap, labelled demo data |
| 35 | Learn share card | Three choices; counsellor opens the report form with psychosocial ticked |
| 36 | Virtual One Stop Centre | Concept label, overhearing warning, consent, Leave now; no request until she sends |
| 37 | USSD option 5 | No contact: asks a number (bad number retry); saved: 1 send (demo), 2 change, 3 remove, 0 back; 30 s per screen |
| 38 | HEW page (hew.html) | hew.demo01 / hew-demo-01; private room check stops if not alone; 72 h clock; slip shows code + 7711 only; Leave now wipes |
| 39 | Registration (register.html) | Apply with 3 agreements; admin / admin-demo checks phone, approves; org code never shown publicly; volunteers without phones |
| 41 | Photos or messages online | Find help > Photos or messages online: 991, 7711, EWLA call links, no outside link, 6 steps, 390 and 320 px fit; Send opens the report form; helper "my photos leaked" + Go finds it (script `online.cjs`, 10/10) |
| 40 | Widget (embed-demo.html) | Loads in the sandboxed frame, 5 languages, says nothing about the platform |

## 4. Browser scripts (e2e/, against the live link or the dev server)
Live: `BASE_URL=<live link> node e2e/<file>`. Local: start `npx vite --port 5180 --strictPort` in app/calendar-app, then `node e2e/<file>`. New tests needed today: receipt saved before send (a failed save sends nothing), idempotent resubmit, forwarding refused without stored permission (one fictional report without, one with), logout invalidates the session (inbox works before, same session refused after; Back shows no open report), two alerts started close together with slow settings send once (fake sender), an attempt with no contacts does not block a later alert, alerts turned off then reload: the trigger sends nothing, a delayed correct PIN check that finishes after the tab was hidden opens nothing, after opening SMS the first leave does not lock, but once she is back a second leave locks at once; a confirm dialog causes no leave, edit a cover note and a diary entry then reopen with the PIN (edited text shown once), remove a contact without saving then reopen (old list kept, shown honestly), a failed second write on Save never leaves the calendar trigger with the removed contact (fake sender), two Telegram pairings: revoke one, it is refused and the other works; relink gives a new working id and the old stays refused, axe on live pages.
| Script | Covers | 5 Dec result |
|---|---|---|
| `e2e.cjs` | Her full path (PINs, B, report, plan, learn, quick exit) | 36/36 |
| `ussd-contact.cjs` | USSD option 5 | 20/20 |
| `reg.cjs` | Registration apply, approve, appears for her | 6/6 |
| `partner-live.cjs` | Partner route and handoff | 6/6 |
| `hew.cjs` | HEW login and visit | 6/6 |
| `plan.cjs` | My plan and alerts screen | ran on 5 Dec |
| `sweep2.cjs` | Screen sweep, 5 languages x 2 sizes x light/dark, overflow and JS errors | 0 overflow, 0 errors |
Judge audit: `judge/*.mjs`, report in `JUDGE_REPORT.md` (gate must PASS).

Real phone (Tecno or itel), if one is there: unlock time, shake threshold, Airplane Mode, Amharic font, TalkBack does not read hidden labels.
