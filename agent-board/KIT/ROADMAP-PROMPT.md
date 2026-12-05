# Master roadmap prompt (paste into Claude Code on the owner laptop)

How to use: paste everything between the two lines into the agent. It works phase by phase and STOPS at every gate until a person says "go". Other agents get the smaller prompts in AGENT-PROMPTS.md; this one is for the integrator (owner + Claude Code), who owns the shell and puts the pieces together.
Before pasting: fill the two blanks at the top (problem statement summary and requirement changes) at 10:20.

---

You are rebuilding a web prototype at a women's tech hackathon (BRUH-Enat 2026, Track 01: reporting GBV and accessing support). Code must be written today. Work in `app/` of this project. Synthetic data only.

TODAY'S PROBLEM STATEMENT (filled at 10:20): ____________________
REQUIREMENT CHANGES FROM 10:00 (filled at 10:20; they win over this plan, adapt, never drop one): ____________________


## READ FIRST: changes for the real build (5 Dec, repo Bruh_enat)
* Submission today = a LIVE LINK + a PPT deck. No video. So the demo runs on the deployed site, not the laptop dev server.
* New Phase D (deploy) below in ROADMAP-PROMPT: report, partner, HEW and register APIs become serverless functions with a real store (not memory). Host and store: owner decides (recommended: Vercel functions + Upstash Redis free tier; secrets are env vars the owner sets on the host, never in code or chat).
* AGENTS.md rules 10 to 13 (receipt before send, server stored forwarding permission, server side logout, real store) and the accessibility gate (WCAG 2.2 AA, axe 0 critical and 0 serious, 320 px and 200% text, keyboard, screen reader) apply to every phase.
* services.json: every verified phone needs checkedOn + source. Say "offline closed helper, no AI model" honestly; never "zero trace".
* Browser tests live in e2e/ and run against the live link: BASE_URL=<link> node e2e/e2e.cjs.

## What we build
A disguised safety app for women in Ethiopia. It looks like an ordinary Ethiopian calendar ("ቀን መቁጠሪያ / Calendar ET"). PIN A (exactly 4 taps) opens a dull shopping list. PIN B opens the hidden safety space, but only through doors inside PIN A (never the front pad). From the safety space she can breathe, get help now (991, 7711, SMS her trusted person, loud sound), find help near her offline, learn, keep a plan and an encrypted incident log, and send a confidential end to end encrypted report to one service she chooses. Partners read it on a separate page. A USSD page shows the button phone version. Five languages: am, om, ti, so, en.

## Read first, in this order
1. `AGENTS.md` (safety rules: never break them)
2. `agent-board/KIT/CONTRACTS.md` (types and signatures: implement them exactly)
3. `agent-board/KIT/TESTS.md` (test names and manual checks)
4. `SPEC.md` only for the section a phase names

## Rules for every phase
* TypeScript strict, no `any`, React 19 function components, no router, no new npm packages.
* No localStorage or sessionStorage (only the plain theme). Secrets only through the vault. No `crypto.randomUUID` in the app. No `console.log` of anything she types.
* Every visible word through `t('key')`. Add English keys you need to `agent-board/KIT/STRINGS-TODO.md` (key, English text, screen) if `content/*.json` is owned by someone else today; `t()` shows the key until it lands.
* Every text box: `autoComplete="off" autoCorrect="off" spellCheck={false}`. PIN entry is buttons only.
* No network request except the allow list in CONTRACTS section 8, and only after her tap.
* Gentle words on her screens: never violence, abuse, victim, sexual, rape, attack, danger. Say "someone hurts you", "help", "safe".
* Say "SMS app opened", never "SMS sent". Never show a phone number that is not verified in `content/services.json`.
* Small steps: after each file, run `npx tsc --noEmit`. At each gate run `npm run check` from `app/calendar-app`, print the result honestly, list files you changed, then STOP and wait for "go".
* Stay in the files the phase names. Files owned by other people today are listed in `agent-board/KIT/TEAM-SPLIT.md`: do not edit them; ask in your report.

## Phase 0: scaffold (target 10 min)
`app/calendar-app`: Vite + React + TS (`package.json` scripts `dev`, `build` = `tsc --noEmit && vite build`, `test`, `check`), `vite.config.ts` with `server.fs.allow ['..']`, `build.target 'es2020'`, three inputs (index, partner, ussd) (later phases add learn-widget, hew, register; Phase 0 may list all six with stub html), Vitest `dir: '..'` including `shared/**/*.test.ts`. `tsconfig.json` strict. Empty `app/shared`, `app/content`.
GATE 0: `npm run check` runs (0 tests is fine), `npx vite --port 5180` shows a blank page.

## Phase 1: contracts and vault (target 40 min)
Files: `shared/types.ts` (verbatim from CONTRACTS section 1), `src/vault/store.ts`, `src/vault/vault.ts`, `src/shell/id.ts`.
Vault: three slots A, B, C plus meta; every slot is random bytes of the final size from the start; PBKDF2 SHA-256 calibrated about 700 ms; AES-GCM; data padded to 64 KB; wrong PIN does the same work; `setPin`, `unlock`, `openSafetyOnly`, `wipeAll`, `setDuress` as in the contract. B2 opens the diary and wipes B first.
GATE 1: `vault.test.ts`, `duress.test.ts`, `door.test.ts` pass (retype the test names from TESTS.md). Show me the slot record layout.

## Phase 2: cover calendar and PINs (target 50 min)
Files: `src/calendar/ethiopian.ts` + test, `src/calendar/CalendarHome.tsx`, `src/pin/PinPad.tsx` (numbers and 10 pictures that type letters) + `picture.test.ts`, `src/cover/CoverScreen.tsx`, `src/decoy/DiaryScreen.tsx`, `src/shell/guards.ts`, `src/shell/second-pin.ts` + test, `src/shell/theme.ts`, `src/shell/ThemeButton.tsx`, `src/App.tsx`, `src/main.tsx`, `src/i18n/t.ts` (with the content JSON imports), `src/ui/*` (tokens.css, components.css, parts.tsx, Icon.tsx), `index.html`.
Rules: PIN A exactly 4 taps; B 4 or more. Front pad: A opens the cover, Quiet PIN (B2) opens the diary, B gives the plain wrong shake. Long press (2 s) on the cover title creates B once (`CoverData.secondSet`), later unknown PINs take the 'pretend' path. Door: PIN B typed or picture items tapped in "add item", 6 s idle, `openSafetyOnly`. Same minimum time for right and wrong (`atLeast`). Guards: blur, hidden, idle 60 s lock; Back, shake, Shift x3 quick exit. URL never changes.
Added 5 Dec (owner): My notes on the cover opens the PIN pad only after 3 taps within 1.5 s (never 1 tap). The emergency mark is display only (`pointer-events: none`), it must never steal taps from today. Loud sound WITHOUT any PIN, from the landing page (never inside A): the same day tapped 10 times in 10 s (Enter/Space count), the same sign typed 10 times in the reminder box (`isAlarmSign` in `src/safety/alarm.ts`), or the same PIN pad key 10 times; each calls `emergencySign()` (Phase 7b). Full screen Stop: `src/safety/AlarmStop.tsx` mounted next to `<App />`.
Guards grace (owner bug 5 Dec, "it signed me out"): `expectLeave(20 s)` before her own Call, SMS, location prompt or confirm box; `safeConfirm()` replaces `window.confirm`; capture clicks on tel:, sms:, mailto: links. Wheel and touchmove count as activity. Any other focus loss still locks at once.
Emergency mark: a date dot on the calendar opens the PIN pad with purpose 'emergency'. Wire it ONLY as the owner decided today (see TEAM-SPLIT "decisions at 10:20"); if not decided, leave `void purpose` and a TODO.
GATE 2: tests pass; manual checks 1 to 7, 9, 10 in TESTS.md at 390 px.

## Phase 3: safety space shell (target 40 min)
Files: `src/safety/SafetySpace.tsx` (sections and NavBar groups), `shared/guide-engine.ts` + test, `content/guide.json`, `content/services.json`, `content/cards.json`, first strings in `content/en.json`.
Home: first open note (welcome.*: general help, not a doctor or lawyer, can fail or be found, synthetic demo; `SafetyData.welcomed`), Breathe tile first, then Talk to someone now, Where do you want to go (Phase 8), Help near me, Learn, My space. Guide walker with urgent node showing 991 and 7711 first. Services: verified only show phones; others "not yet checked". Delete my space (two steps). Quick exit button always visible.
Added 5 Dec: groups Now (home, help, chat, until), Find help (near, osc, guide, services, reporting), Know (learn), Mine (plan, log, report, mine, emergency). Under every screen title a plain line saying what the screen is for (`what.<screen>`) plus a Read aloud button (speechSynthesis, local voices only, else `speak.none`). Delete my space also clears the alert slot.
GATE 3: `guide-engine.test.ts`, `content.test.ts` pass; manual 8 and 21.

Added 5 Dec (owner, Phase 3b): "Photos or messages online" screen in Find help (`src/safety/OnlineHelp.tsx`, `online.*` + `what.online` in 5 languages, view `online` in `shared/intent.ts` + assistant-words). Not your fault line; 991 and 7711 first; 6 steps (do not pay or send more, save proof privately and never forward the photos, report and block in the app, StopNCII.org as plain text for 18+, lock accounts, under 18 tell a trusted adult or 7711); law line + EWLA verified phone; buttons: private message to a service (needs legal), write in my notes. No outside link, nothing saved.

## Phase 4: report flow and partner page (target 60 min)
Files: `shared/report.ts`, `shared/report-store.ts`, `shared/report.test.ts`, `vite.config.ts` reportApi plugin, `content/demo/partners.json` (run `app/scripts/make-demo-partners.ts`), `src/report/ReportScreen.tsx`, `partner.html`, `src/partner/main.tsx`, `src/partner/PartnerApp.tsx`, `shared/incident-log.ts` + test, `src/log/IncidentLogScreen.tsx`.
Report: consent card, no name field, harm choices incl. "I would rather not say", needs, age (under 18 card, Send off until the safe adult tick, tick resets when age changes), urgency, contact rule, folded note, attach log entries. `/api/partner/list` only after "Choose a service". Encrypt on the phone, send hashes of code and token, keep `SentReport` in B, wipe the draft, show the reference code. SYNTHETIC banner. My reports: status, withdraw.
Added 5 Dec: the same tap also loads `GET /api/partner/status` (owner OK) and shows "open today / full today", hours and last updated on each service (list still works if it fails). Picture icons on the report chips (for women who cannot read). Optional tick "this service may pass my message to one other service" (`shareOk`). My reports shows a steps timeline (Sent, Seen, Accepted, Working on it, Passed on, Done) and "Passed on to {service}".
Partner page: login, inbox, decrypt in the browser, open, accept, decline (reason), done, access record. No search, no export.
Added 5 Dec (Phase 4b, partner upgrade): `CaseState` steps New > Accepted > In progress > Referred / Done / Declined (server refuses steps out of order). Route buttons: Health -> One Stop Centre, Legal -> EWLA, only when she ticked shareOk; the staff browser re encrypts for the receiving partner only; own org greyed out; Someone to talk to = 7711 guidance, Safety = 991 only with her yes. Manual handoff checklist after Accept (consent again, minimal summary to copy: code, needs, harm, urgency, language, contact rule; never "national system"). Taking cases today tick + hours + languages (`POST /api/partner/status/save`, public `GET /api/partner/status` without counts). Dashboard counts (average only with 3 or more). A "What to do here" line per section, en/am switch, labels tied to fields. Files: `src/partner/strings.ts`, `partner.css`, `shared/partner-workflow.test.ts`.
GATE 4: `report.test.ts`, `incident-log.test.ts`, `safety-rules.test.ts` pass; manual 17, 18, 19, Network tab check 25. Remember: the API lives only in the dev server; the demo runs on `npx vite --port 5180`.

## Phase 5: help near me (target 30 min)
Files: `content/areas/*.json`, `content/places.json`, `shared/areas.test.ts`, `src/directory/AreaDirectory.tsx`, `src/directory/nearest.ts` + test.
Need first, then region, zone or sub city, then entries; pinned "Always there" card (991, 7711). Hide official names containing gbv, gender, trafficking, assault, harass, survivor, danger. Phone only when phoneVerified with checkedOn. "Use my location" optional, asks first, nothing sent, picks the nearest of 31 towns.
Added 5 Dec: under the results a "Places that joined the network" section (`src/directory/RegisteredPlaces.tsx`): approved registry places (Phase 14) for her region and zone, loaded only when she taps "Show places that joined", call link uses `expectLeave`, labelled as demo data.
GATE 5: `areas.test.ts`, `nearest.test.ts` pass; manual 15.

## Phase 6: learn (target 40 min)
Files: `content/learn/paths.json`, `content/learn/<lang>.json`, `content/learn/sources.json`, `src/safety/learn/LearnPage.tsx`, `src/safety/learn/LessonArt.tsx`, `learn.test.ts`.
Paths a to g, slides with picture + words, explanation lines, story card (fictional names), tap to reveal "You can now", three picture check (sun, seed, moon), breathing circle (in 4 s, out 6 s), finish screen. Progress only in `SafetyData.learn`. No outside link opens; copy only after a clipboard warning.
Added 5 Dec: "Do you want to share?" card (`src/safety/learn/ShareCard.tsx`) on the main page, path list, lesson and finish screen, with three choices: get help now, talk to a counsellor (opens the report form with needs psychosocial), chat with the helper.
GATE 6: `learn.test.ts` passes; manual 16.

## Phase 7: plan, SMS and loud sound (target 30 min)
Files: `shared/safety-plan.ts` + test, `src/safety/SafetyPlan.tsx` (HelpTools, SafetyPlanScreen, LoudSound), `src/safety/alarm.ts`.
My plan in My space: person, phone, code word, message, safe place, things ready (8 items), notes; stored in `SafetyData.plan`. Talk to someone now gets "Send a message to <name>" (`smsHref`, her own SMS app, note "you press send") and Loud sound (Web Audio, full screen Stop; `startAlarm()` false shows plan.alarmNone).
Added 5 Dec (Phase 7b, alerts): Telegram connect in My plan, 3 steps, up to 3 link codes (`cleanLinkCode`), optional location tick, location test button. `api/alert.ts` + `api/telegram.ts` + stateless link codes in `api/_lib/link-code.ts` (encrypts the chat id); the owner sets TELEGRAM_BOT_TOKEN, LINK_SECRET, WEBHOOK_SECRET on the server, never in code. Check on me button (503/404 = honest "not set up on the server"). The alert config is copied into a fixed size encrypted slot readable without a PIN (`src/vault/alert-slot.ts`, store 'slot-d', key 'slot-k', honest limit: hidden from a casual look, not from an expert). `src/safety/emergency.ts` `emergencySign()`: loud sound, then if codes exist and location allowed, sends the alert with a maps link (at most once per 2 min). SOS tip card (phone Emergency SOS settings: power button presses are impossible on the web).
GATE 7: `safety-plan.test.ts` passes; manual 11 to 13.

## Phase 8: assistant "Where do you want to go?" (target 30 min)
Files: `shared/intent.ts` + test, `content/assistant-words.json`, `src/safety/Assistant.tsx`.
Offline keyword helper on B home under the main buttons: she types words, gets up to 3 screens, else a fallback list. Line: "This is a simple computer helper. It only opens pages, it does not give advice." Button "Talk to a person". Never free text answers, no network.
Added 5 Dec (Phase 8b): Chat with the helper screen (`src/safety/ChatScreen.tsx`): offline, closed, answers only with screen buttons, urgent words show 991/7711 call links first, 30 turns, nothing stored. Voice commands (`src/safety/voice.ts`): a mic button in the box, ON DEVICE recognition only (`SpeechRecognition.available({langs, processLocally: true})`, `processLocally = true`), never cloud; if not available on the phone show the honest off message; if downloadable, one tap "Get voice"; what she says goes through `matchViews` and opens the best screen. Test `voice.test.ts` (cloud only browser stays off).
GATE 8: `intent.test.ts` passes; manual 14.

## Phase 9: USSD page (target 25 min)
Files: `shared/ussd-menu.ts` + test, `ussd.html`, `src/ussd/main.tsx`, `src/ussd/UssdPhone.tsx`, `src/ussd/ussd.css`.
A drawn button phone: dial, neutral menu ("Calendar & Health Info"), help (7711) in 2 to 3 presses, {today} = real Ethiopian date, {code} filled, 30 s session cap, keyboard works, 5 languages, label "prototype; needs a licensed short code via Ethio Telecom". Nothing is sent.
Added 5 Dec: Health info option 5 = trusted contact: no contact yet asks her to type a number (9 to 13 digits, bad number retry screen), saved number lives in page memory only; next visit 1 send "please check on me" (demo, no SMS), 2 change, 3 remove, 0 back. Each screen waits 30 s. Women's health line 8044 label. All 5 languages.
GATE 9: `ussd-menu.test.ts` passes; manual 22.

## Phase D: deploy the live link (target 45 min, start by 13:30 at the latest; first deploy right after Phase 0)
Deploy early and often: an empty shell goes live after Phase 0, so the link exists all day.
Files: `api/report/*`, `api/partner/*` (incl. `logout`), `api/hew/*`, `api/registry/*` as serverless functions sharing `shared/report-store.ts`, `shared/hew-store.ts`, `shared/registry-store.ts` through a small storage adapter (`shared/kv.ts`: get, set with expiry, delete; in memory for tests, the host store in production). Same routes and contracts as the dev plugins. Ciphertext only, 24 h expiry set in the store, idempotent submit by reference, forwarding permission stored at create time, sessions expire and logout deletes them. Static pages (index, partner, ussd, hew, register, learn-widget) from `vite build`.
GATE D: live link opens; `BASE_URL=<link> node e2e/e2e.cjs` passes the report and partner steps; restart or redeploy keeps a report until 24 h; axe on the live pages 0 critical and 0 serious.

## Phase 10: offline service worker (target 20 min)
Files: `public/sw.js`, register in `src/main.tsx` only when `import.meta.env.PROD`.
Cache only own files; never `/api/*` or `/partner*`; pages network first, files cache first. FIX from the rehearsal: store a navigation response under `/` only when the page IS `/` or `/index.html` (the rehearsal stored every page, incl. ussd.html, under `/`); cache ussd.html under its own path.
GATE 10: manual 23 with `npm run build && npx vite preview --port 5191`.

## Phase 11: languages (target 30 min, mostly content)
Files: `content/am.json`, `om.json`, `ti.json`, `so.json` (Somali loaded by `import.meta.glob`), `src/i18n/t.test.ts`.
Every English key in all four. Keep placeholders like {name} {code}. Feminine forms for her. Mark drafts that need a native check.
GATE 11: `t.test.ts` and `learn.test.ts` pass; manual 24 at 390 px dark.

## Phase 12: virtual One Stop Centre (target 20 min, concept)
Files: `src/safety/VirtualOsc.tsx`, `vosc.*` strings. In Find help: who joins (health, legal, police only with her yes, counsellor), where it happens, overhearing warning, consent, share summary later, Leave now; the request opens the report form with her needs. Labelled concept.
GATE 12: manual walk at 390 px, no network until she sends.

## Phase 13: health extension worker tablet page (target 45 min)
Files: `hew.html`, `src/hew/*` (HewApp, Visit, Women, strings en+am, lang, api, hew.css), `shared/hew-store.ts` + test, `api-dev/hew-api.ts` (`hewApi()` plugin in vite.config.ts). Demo login hew.demo01 / hew-demo-01. "A woman is here": private room check (stops if not alone), needs as picture tiles, 72 h care clock (clinician check pending badge), her phone or no phone (worker keeps the slip), book one private conversation (concept) or send a private referral through the encrypted report flow, print slip with code + 7711 only. "Women I am helping": by code only, follow up dates, status check (knows in-progress and referred), Leave now wipes. SYNTHETIC banner.
GATE 13: `hew-store.test.ts`, `strings.test.ts` pass; login + visit at 1024 and 390, no overflow.

## Phase 14: registration portal (target 45 min)
Files: `register.html`, `src/register/*`, `shared/registry-store.ts` + test, `api-dev/register-api.ts` (`registerApi()` plugin). Organisations and places only, never individuals. Apply (type, name, region, zone, hours, languages, services, org phone, focal role, 3 required safety agreements) -> Admin (admin / admin-demo) marks phone checked -> Approve (requalify date, org code) or Decline with reason. `GET /api/registry/places` returns approved, not expired, public fields only (never org code or volunteers). Our volunteers: org code login, vetted volunteers by role, training date, area, duty days, no volunteer phones.
GATE 14: apply, approve, appears in her Places that joined (Phase 5), org code not leaked.

## Phase 15: awareness widget for any website (target 40 min)
Files: `learn-widget.html`, `src/widget/*` + README, `content/awareness/*.json`, `public/learn-embed.js`, `public/embed-demo.html`. Says nothing about the platform. Awareness for men and women, "a modern educated person" angle, 6 topics, 18 lessons, 5 languages; iframe embed with sandbox.
GATE 15: `awareness.test.ts` passes; embed demo works.

## Phase 16: judge audit (target 20 min)
Files: `judge/*.mjs`, `JUDGE_REPORT.md`. Gate, safety gates, tasks, proxy rubric score. Fix every gate FAIL (labels, step dots, Quick exit visible at 320 px, option lang, Enter counts toward the alarm). Still open on 5 Dec: README, LICENSE, services.json check dates and sources, Abuser Test Report.
GATE 16: judge gate PASS; browser scripts in `agent-board/e2e/` all pass (her e2e 36, USSD contact 20, register 6, partner route 6, HEW 6).

## Phase 17: workplace and school reporting plug in (after the hackathon; pitch as a pilot, do not build on 5 Dec)
Owner idea 5 Dec, research in research/biz-model/ (SCOREBOARD.md). An embeddable anonymous reporting channel for companies, universities, schools or any system: harassment, abuse, bullying, and denied promotions, opportunities, pay or training. Reuse: the widget embed pattern (Phase 15), the encrypted report flow and partner inbox (Phase 4, 4b), registration of organisations (Phase 14).
Rules: reports go to an independent vetted partner, never to the paying employer's HR; two way anonymous inbox by code; SSO never called anonymous; host page gets no report text; pattern reports totals only, hidden under 10 people; no per report fee; data hosted in Ethiopia (Proclamation 1321/2024); no names, staff IDs or IP stored.
Files when built: `plugin.html`, `src/plugin/*`, `shared/pattern-report.ts` + test (small group suppression), `public/report-embed.js`, organisation tenant settings in the registry. Gate: suppression test, host page receives nothing, axe clean, 390 px.

## After the last phase
Feature freeze. Only fixes for crashes, safety bugs and overflow. Then the demo run (README).
If time runs out, cut from the bottom of this order: widget (15), registration (14), HEW (13), virtual OSC (12), voice, languages for so, USSD polish, learn extras. Never cut: vault, PIN rules, quick exit, report consent, under 18 rule, honest wording.

---

## Proof on 5 Dec (end of live build)
vitest 155 pass in 27 files, tsc clean. Native speaker check still needed for the new am/om/ti/so words. Voice must be tried live in Chrome on a phone.

## Notes added 4 Dec night (Antigravity kit review, TASK-004)
* Phase 10 also adds public/manifest.webmanifest + public/icon.svg (name "ቀን መቁጠሪያ", plain calendar icon) and links them in index.html.
* If the 10:20 decision keeps the emergency mark as a slide, SKIP api/alert.ts and api/telegram.ts entirely on 5 Dec.
* Phase 3 may stub imports of later phases (empty components) until they are merged; src/safety/EmergencyPin.tsx belongs to Phase 3.
