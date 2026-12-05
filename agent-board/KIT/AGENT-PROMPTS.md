# Ready prompts, one per agent (5 Dec)

File ownership comes from TEAM-SPLIT.md. Two agents never edit the same file. If an agent needs a change in another lane, it writes the request in its report and the person passes it on.
Every prompt starts with the same header. Copy the header + the agent's block.

## Common header (paste first, every time)

```
Project: app/ in this folder. Hackathon prototype, BRUH-Enat 2026 Track 01, code written today.
A disguised Ethiopian calendar app with a hidden safety space for women. Synthetic data only.
Read AGENTS.md (safety rules, never break them) and agent-board/KIT/CONTRACTS.md (types and signatures:
implement exactly, never change them). Test names: agent-board/KIT/TESTS.md.
Rules: TypeScript strict, no any, React 19 function components, no router, no new npm packages,
no localStorage or sessionStorage, no crypto.randomUUID in the app, no console.log of her words,
every visible word through t('key'), text boxes autoComplete off + autoCorrect off + spellCheck false,
gentle words on her screens (never violence, abuse, victim, sexual, rape, attack, danger),
no network request except the allow list in CONTRACTS section 8 and only after her tap,
never show a phone number that is not verified in content/services.json.
Edit ONLY the files listed under YOUR FILES. Need a string? Add a line to agent-board/KIT/STRINGS-TODO.md
(key | English | screen) and use t('key'). Need a change elsewhere? Say so in your report.
Finish with: files created or changed, test result (honest), anything you were unsure about.
```

## 1. Claude Code (owner laptop, lane A, integrator)

Use ROADMAP-PROMPT.md as the main prompt. Between phases, use this review prompt on the merged branch:

```
REVIEW GATE <n>. Read the diff since the last tag. Check the five review gates in agent-board/KIT/TESTS.md
section 2 and the safety rules in AGENTS.md. Run npm run check from app/calendar-app. Report: MUST FIX
(safety, privacy, broken build), SUGGESTION, QUESTION. Fix MUST FIX items in lane A files yourself;
for lane B or C files, write the exact fix for that person. Do not redesign after 14:00.
```

## 2. Codex (cyber member, lane B). ANSWERS ONLY

Codex's sandbox is read only on this machine, so it cannot write files. It answers with full file contents; she pastes them and runs the tests herself. (If her own laptop's Codex can write, she may let it write ONLY in lane B files.)

```
<common header>
MODE: you cannot write files or run commands. Answer with the COMPLETE content of each file in its own
code block, headed by its path. No partial diffs. I will paste them and run the tests, then send you
the output.
YOUR FILES (lane B): shared/report.ts, shared/report-store.ts, shared/report.test.ts,
shared/incident-log.ts, shared/incident-log.test.ts, the reportApi() block of calendar-app/vite.config.ts,
calendar-app/partner.html, calendar-app/src/partner/main.tsx, calendar-app/src/partner/PartnerApp.tsx,
calendar-app/src/report/ReportScreen.tsx, calendar-app/src/log/IncidentLogScreen.tsx,
content/demo/partners.json (made by app/scripts/make-demo-partners.ts), calendar-app/api/*,
calendar-app/ussd.html, calendar-app/src/ussd/*, calendar-app/src/safety-rules.test.ts,
shared/partner-workflow.ts + test, calendar-app/src/partner/strings.ts, partner.css,
calendar-app/hew.html, calendar-app/src/hew/*, shared/hew-store.ts + test, calendar-app/api-dev/hew-api.ts.
TASKS IN ORDER (one per answer, wait for my test output before the next):
1. shared/report.ts exactly as CONTRACTS section 2 (ECDH P-256 one time key, HKDF SHA-256 info
   'ye-enat-report-v1', AES-GCM; PBKDF2 wrap of the partner key) + report.test.ts crypto tests.
2. shared/report-store.ts exactly as CONTRACTS section 3 (routes table, 24 h ciphertext, 7 day status,
   same 404 for unknown code and wrong token, access record without content, events by name only)
   + the store tests named in TESTS.md (tests 39, 40, 42, 44).
3. reportApi() Vite plugin block, scripts/make-demo-partners.ts, partner page (login, inbox, decrypt in
   the browser, open, accept, decline with reason, done, access list; no search, no export).
4. ReportScreen.tsx: ReportForm, SentConfirm, MyReports, SyntheticBanner with the props in CONTRACTS
   section 6. Consent card first; no name field; partner list fetched only after "Choose a service";
   under 18 card and Send off until the safe adult tick, tick resets when age changes; draft wiped after
   Send; "not sent" on any network error, nothing queued. incident-log.ts + IncidentLogScreen.
5. USSD page: ussd.html, src/ussd/main.tsx, UssdPhone.tsx (todayText, nextNode, UssdPhone, UssdDemo),
   ussd.css, using USSD from shared/ussd-menu.ts (lane C writes the data). 30 s session cap, label
   "prototype; needs a licensed short code via Ethio Telecom".
6. safety-rules.test.ts (the six checks in TESTS.md) and a review of the merged build against the five
   review gates. Write the honest "tested / not yet verified" list for the deck.
STRETCH (only after Gate 9 is green, ROADMAP phases 4, 4b, 7b, 9 and 13 "Added 5 Dec" lines):
7. Report additions: optional shareOk tick, picture icons on the need chips, My reports steps timeline
   (Sent, Seen, Accepted, Working on it, Passed on, Done), partner status line on the service list
   (GET /api/partner/status after the same tap; list still works if it fails).
8. Partner upgrade (Phase 4b): CaseState steps with out of order refused, route buttons only with shareOk
   (re encrypt for the receiving partner in the staff browser), handoff checklist, taking cases today
   + hours + languages, dashboard counts (average only with 3 or more), en/am switch.
   Test shared/partner-workflow.test.ts (6 tests, names in TESTS.md).
9. Alerts server side (Phase 7b): api/alert.ts, api/telegram.ts, api/_lib/link-code.ts + test. Secrets
   only as server env names (TELEGRAM_BOT_TOKEN, LINK_SECRET, WEBHOOK_SECRET); never a value in code or chat.
10. USSD option 5 trusted contact (9 to 13 digits, page memory only, 30 s per screen, all 5 languages).
11. HEW tablet page (Phase 13): hew.html, src/hew/*, shared/hew-store.ts + test, hewApi() in
   api-dev/hew-api.ts (owner adds the one plugin line to vite.config.ts). Login hew.demo01 / hew-demo-01.
```

## 3. Copilot CLI (third member, lane C). WRITE ALLOWED, SHELL DENIED

Copilot may create and edit files in her lane but cannot run commands. She runs `npm run check` in her own terminal and pastes the output back. Start it with `--add-dir` on the project folder.

```
<common header>
MODE: you may create and edit files, but you cannot run shell commands. After each task, stop and ask me
to run "npm run check" in app/calendar-app; I will paste the output. Fix only what fails in your files.
YOUR FILES (lane C): app/content/*.json and subfolders (en, am, om, ti, so, services, cards, guide,
areas/*, places, learn/*, assistant-words), calendar-app/src/i18n/*, shared/intent.ts, shared/intent.test.ts,
shared/ussd-menu.ts, shared/ussd-menu.test.ts, shared/areas.test.ts, shared/content.test.ts,
calendar-app/src/directory/*, calendar-app/src/safety/learn/*, agent-board/KIT/STRINGS-TODO.md,
calendar-app/learn-widget.html, calendar-app/src/widget/*, content/awareness/*.json,
calendar-app/public/learn-embed.js, calendar-app/public/embed-demo.html.
TASKS IN ORDER:
1. src/i18n/t.ts (CONTRACTS section 5: LANGS, setLang, getLang, t, missingKeys; so.json by
   import.meta.glob) and t.test.ts. content/en.json first keys; services.json, cards.json, guide.json
   exactly as CONTRACTS section 7; content.test.ts (guide valid, every service and card has English,
   only verified services have a phone, "not safe" leads to 991 and 7711 first).
2. Help near me: content/areas/*.json and places.json (shapes in CONTRACTS section 7), areas.test.ts,
   src/directory/nearest.ts + test, AreaDirectory.tsx (need first, region, zone or sub city, list,
   pinned 991 and 7711 card, hide official names with gbv, gender, trafficking, assault, harass,
   survivor, danger; phone only when phoneVerified with checkedOn; "Use my location" asks first).
3. Learn: content/learn/paths.json, learn/<lang>.json, sources.json, LearnPage.tsx (LearnPage, Breathing),
   LessonArt.tsx (calm SVG, no people hurt, aria-hidden), learn.test.ts (all 5 languages, gentle words,
   no href or window.open).
4. shared/intent.ts + intent.test.ts + content/assistant-words.json (16 views x 5 languages).
5. shared/ussd-menu.ts + ussd-menu.test.ts (same ids in 5 languages, every next exists, 160 chars,
   'talk' within 3 presses, max 6 options, no harsh words; neutral root "Calendar & Health Info";
   8044 = women's health line; {today} placeholder, never a fixed date).
6. Merge agent-board/KIT/STRINGS-TODO.md into en, am, om, ti, so. Keep {placeholders}. Feminine forms
   when speaking to her. Mark every non English line you are unsure of in your report (native check).
STRETCH (only after Gate 6 is green, ROADMAP phases 5, 6 and 15 "Added 5 Dec" lines):
7. src/safety/learn/ShareCard.tsx "Do you want to share?" on the Learn main page, path list, lesson and
   finish: get help now, talk to a counsellor (report form with needs psychosocial), chat with the helper.
8. src/directory/RegisteredPlaces.tsx "Places that joined the network": loads GET /api/registry/places
   only after her tap, her region and zone, call link uses expectLeave, labelled demo data.
9. Awareness widget (Phase 15): learn-widget.html, src/widget/*, content/awareness/*.json (6 topics,
   18 lessons, 5 languages), public/learn-embed.js (sandboxed iframe, origin check), embed-demo.html.
   Never mentions the safety platform. Test src/widget/awareness.test.ts.
```

## 4. Antigravity (owner pastes a watcher prompt once; tasks go to its inbox)

Watcher prompt (owner pastes once in the morning):
```
<common header>
Every 10 minutes, look in agent-board/antigravity/inbox/ for a TASK-<id>.md without a matching
agent-board/antigravity/outbox/RESULT-<id>.md. Do that task. Write only the files the task names and
the RESULT file. When done add one line to agent-board/LOG.md: time, antigravity, task id, done or
blocked, one line summary.
```

Ready tasks (owner or Claude saves each as `agent-board/antigravity/inbox/TASK-1xx.md` at the time shown):

| Time | Task |
|---|---|
| 11:10 | TASK-101: Review Gate 1 and 2 diffs (vault, PIN rules, guards) against AGENTS.md and the five review gates. Answer only: MUST FIX / SUGGESTION / QUESTION with file and line |
| 12:40 | TASK-102: Scan every string in content/*.json and the USSD menu for harsh words and English left in am, om, ti, so. Answer only, a list per file |
| 13:20 | TASK-103: Review Gate 4 (report and partner). Check: list fetched only after tap, under 18 rule, no name field, draft wiped, "not sent" honest, 404 sameness. Answer only |
| 14:30 | TASK-104: Browser check on http://localhost:5180 at 390 px and 1280 px, light and dark, en and am: TESTS.md section 3 rows 1 to 22. Write RESULT with pass or fail per row and screenshots if you can. No code edits |
| 12:00 | TASK-106 (stretch, Phase 14): build the registration portal: register.html, src/register/*, shared/registry-store.ts + test, api-dev/register-api.ts (registerApi()). Organisations and places only, never individuals. Write only these new files; owner adds the plugin line to vite.config.ts |
| 15:00 | TASK-105: Read PITCH-NOTES.md and the deck PDF; act as a strict judge with the 100 point rubric; list the 5 weakest points and one fix each that takes under 10 minutes |

## Lane C note (4 Dec night)
Carry forward tonight's wording fixes: so.json plan.item.phone = "Taleefan iyo jaajar", am/ti feminine forms in plan.*, AreaDirectory HARSH_NAME includes gbv and traffick. Keep the safety-rules test "gentle words" green.

## Lane A extras (5 Dec, owner + Claude Code, from ROADMAP-PROMPT)
Lane A also builds: the no PIN loud sound triggers (src/safety/alarm.ts + alarm.test.ts, AlarmStop.tsx), the what line + Read aloud under each title, Phase 7b client side (src/vault/alert-slot.ts + test, src/safety/emergency.ts, Telegram connect and Check on me in SafetyPlan.tsx, SOS tip), Phase 8b (ChatScreen.tsx, voice.ts + voice.test.ts, on device only), Phase 12 VirtualOsc.tsx, and the vite.config.ts plugin lines for hewApi() and registerApi(). Phase 16 judge audit runs after feature freeze.
