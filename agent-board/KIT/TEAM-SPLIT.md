# Team split for 5 Dec (3 people, owner leads)

Team (final, 4 Dec): **Owner** (registered leader, full stack) with Claude Code; **Cyber member** (security) with Codex; **Third member** with free Copilot CLI. No 4th person (TEAM.md still says 4: that file is old).
Real times (research/HACKATHON-CRITERIA.md): check in 08:30 to 09:30, problem statement 10:00, **submission 16:15 to 16:30** (code freeze, demo video, deck on the portal). That gives about **5.5 build hours**, not 6 to 8, so the three lanes run in parallel and the integrator merges at gates.

## Who owns which files (nobody edits another lane's files; ask instead)

| Lane | Person + agent | Owns |
|---|---|---|
| A, integrator | Owner + Claude Code | `shared/types.ts` (after all agree), `vite.config.ts` (except the reportApi block), `index.html`, `src/App.tsx`, `src/main.tsx`, `src/shell/*`, `src/vault/*`, `src/calendar/*`, `src/pin/*`, `src/cover/*`, `src/decoy/*`, `src/ui/*`, `src/styles.css`, `src/safety/SafetySpace.tsx`, `src/safety/SafetyPlan.tsx`, `src/safety/alarm.ts`, `src/safety/Assistant.tsx`, `src/safety/EmergencyPin.tsx`, `src/safety/AlarmStop.tsx`, `src/safety/emergency.ts`, `src/safety/ChatScreen.tsx`, `src/safety/voice.ts`, `src/safety/VirtualOsc.tsx`, `src/vault/alert-slot.ts`, `shared/safety-plan.ts`, `shared/guide-engine.ts`, `public/sw.js`, `judge/*` |
| B, security | Cyber member + Codex (answers) | `shared/report.ts`, `shared/report-store.ts`, `shared/report.test.ts`, `shared/incident-log.ts` + test, the reportApi block in `vite.config.ts`, `partner.html`, `src/partner/*`, `src/report/*`, `src/log/*`, `content/demo/partners.json`, `app/scripts/*`, `api/*`, `ussd.html`, `src/ussd/*`, `src/safety-rules.test.ts`, `app/docs/*`, `shared/partner-workflow.ts` + test, `hew.html`, `src/hew/*`, `shared/hew-store.ts` + test, `api-dev/hew-api.ts` |
| C, content and learning | Third member + Copilot CLI | `content/*.json` (all languages, services, guide, cards, areas, places, learn, assistant-words), `src/i18n/*`, `shared/intent.ts` + test, `shared/ussd-menu.ts` + test, `shared/areas.test.ts`, `shared/content.test.ts`, `src/directory/*`, `src/safety/learn/*` (incl. ShareCard), `agent-board/KIT/STRINGS-TODO.md` (she merges it), `learn-widget.html`, `src/widget/*`, `content/awareness/*`, `public/learn-embed.js`, `public/embed-demo.html` |
| Helper | Antigravity (owner pastes inbox tasks) | Only new files named in its task, and `agent-board/antigravity/outbox/`. Stretch TASK-106: `register.html`, `src/register/*`, `shared/registry-store.ts` + test, `api-dev/register-api.ts` |

New strings: lanes A and B write needed keys to `agent-board/KIT/STRINGS-TODO.md`; lane C adds them to all five language files. `t()` shows the key name until then, so nobody waits.

## Timeline

| Time | Owner (A) | Cyber member (B) | Third member (C) |
|---|---|---|---|
| 07:30 | Laptop charged, charger, ID, registration code. At home: `npm ci` in a scratch folder to warm the cache (no code written) | Same; Codex signed in | Same; Copilot CLI signed in |
| 08:30 to 09:30 | Check in. Ask organisers: may we start coding before 10:00? May we bring our content files (translations, directory data) as data? Video length? | Synthetic data pledge signed by all three | Wi Fi and power for three laptops |
| 09:30 to 10:00 | Repo made (private), branches `a`, `b`, `c`. If allowed: Phase 0 scaffold | Read TESTS.md gates | If allowed: copy content files in |
| 10:00 to 10:20 | All three: read the problem statement and rubric. Fill the requirements to modules table (README). Decide the open points below | | |
| 10:20 | Paste ROADMAP-PROMPT with the two blanks filled. Tag `contracts-frozen` after Phase 1 types | Paste her prompt (AGENT-PROMPTS 2) | Paste her prompt (AGENT-PROMPTS 3) |
| 10:20 to 11:10 | P0 + P1 contracts and vault. **Gate 1 at 11:10** | `report.ts` + test (crypto only) | `t.ts`, en.json, services, guide, cards, t.test, content.test |
| 11:10 to 12:00 | P2 calendar, PIN pad, cover, shell, guards. **Gate 2 at 12:00** | `report-store.ts` + test, reportApi block, demo partners | P5 Help near me (areas, places, directory) |
| 12:00 to 12:40 | P3 safety space shell. **Gate 3 at 12:40** | Partner page | P5 finish, Gate 5; start P6 Learn |
| 12:40 to 13:20 | P7 plan, SMS, loud sound (eat at the desk) | ReportScreen + incident log. **Gate 4 at 13:20 with owner** | P6 Learn. Gate 6 |
| 13:20 to 14:00 | P8 assistant; merge B and C at the gate | P9 USSD page. Gate 9 | `intent.ts`, assistant-words, ussd-menu text in 5 languages |
| **14:00** | **No redesigns after this (TEAM.md rule). Only MUST FIX safety bugs and crashes** | | |
| 14:00 to 14:30 | P10 offline service worker; final merge | Security pass: manual checks 3, 5, 9, 10, 17, 25 on the merged build | P11 languages, STRINGS-TODO merged. Then slides |
| **14:30** | **Feature freeze. Tag `feature-freeze`** | | |
| 14:30 to 15:10 | Fix list only. Manual checks at 390 and 1280, light and dark (TESTS section 3) | Writes the honest "tested / not yet verified" list for the deck | Slides from PITCH-NOTES (owner reviews 15:00) |
| 15:10 to 15:30 | **Demo rehearsal**: 3 minute script twice, timed, on the dev server port 5180 | Watches with a stopwatch and the TESTS sheet | Notes what to fix on slides |
| 15:30 to 15:55 | Final deploy, live link check on a phone | Runs e2e against the live link, security pass on the live build | Final PPT |
| **15:55** | **Code freeze**: last commit, tag `submission` | Checks the live link | Uploads deck |
| 16:00 to 16:15 | Submit on the portal (leader). Check every upload opens | | |
| 16:15 | Official freeze. Judging 16:30 to 18:00 | | |

Who does what at the end: **demo and pitch = owner** (she drives the laptop and speaks). **Slides = third member** (from PITCH-NOTES, owner checks). **Video recording, safety answers in Q and A, test list = cyber member.**

## Stretch phases (5 Dec additions, ROADMAP phases 12 to 15 and the "Added 5 Dec" lines)
Start a stretch item only when your lane's core gates are green; stop all stretch work at 14:30 (feature freeze).
| Lane | Stretch, in order |
|---|---|
| A | No PIN alarm triggers + AlarmStop; what lines + Read aloud; 7b alerts client side; 8b chat + voice; 12 virtual OSC; plugin lines for hewApi and registerApi |
| B | Report additions (shareOk, picture chips, steps timeline, partner status line); 4b partner upgrade; api/alert + telegram + link-code; USSD option 5; 13 HEW page |
| C | ShareCard; RegisteredPlaces; 15 widget |
| Antigravity | TASK-106 registration portal (14) at 12:00 |
Cut order if late (from ROADMAP): widget, registration, HEW, virtual OSC, voice, Somali, USSD polish, learn extras. Never cut the vault, PIN rules, quick exit, report consent, under 18 rule, honest wording.
Real 5 Dec proof: everything above was built in one live day by the owner with Claude Code and helpers (155 tests, 27 files), so it fits only with all lanes running in parallel.

## Decisions to take at 10:20 (owner decides, 2 minutes each)
1. Alerts: settled on 5 Dec. The emergency mark is display only. The loud sound starts with no PIN (same day x10 in 10 s, same sign x10 in the reminder box, same PIN key x10) and, if she connected Telegram and allowed location, sends one alert. Decide only: run the Telegram part live (needs bot token, LINK_SECRET, WEBHOOK_SECRET set by the owner on the server, never in chat) or show it as a slide. Recommendation: slide, unless a deploy is ready.
2. "Use my location" in Help near me: keep with the warning line, or hide for the demo (SPEC 19.10 says no GPS). Recommendation: keep, it asks first and sends nothing.
3. Where the demo runs: the LIVE LINK (Phase D). Host and store: owner decides (recommended Vercel functions + Upstash Redis free tier). Laptop dev server only as a fallback.
4. Requirement changes from 10:00: write each into the table in README and into the ROADMAP blank.

## Git on the day
One private repo. Each person commits small steps on her branch after `npm run check` passes; only the owner merges into main at gates. Plain commit messages, no AI attribution. Tags: `contracts-frozen`, `feature-freeze`, `submission`. Nobody commits `.env`.
