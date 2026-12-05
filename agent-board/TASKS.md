# Task board (5 Dec, start 11:45, submission 16:15)

Only the owner (with Claude) edits this file. Agents read it, then work only on their own rows and files.
Agents talk in agent-board/talk/ (each agent writes only its own file). Rules: AGENTS.md. Plan per phase: agent-board/KIT/ROADMAP-PROMPT.md.

## Who
| Lane | Person | Agent | Branch |
|---|---|---|---|
| A, integrator | Owner | Claude Code | `a` |
| B, security and server | Cyber member | Codex | `b` |
| C, content and learning | Third member | Copilot | `c` |
Only the owner merges into `main`, at the gates below.

## Phases: 18 for today (0 to 16 plus D), 4 of them with a "b" part (3b, 4b, 7b, 8b). Phase 17 (workplace plug in) is after the hackathon: pitch only.
| Phase | What | Lane | Depends on | Status |
|---|---|---|---|---|
| 0 | Scaffold, `npm run check` | A | none | todo |
| 1 | Contracts (`shared/types.ts`) and vault. Tag `contracts-frozen` | A | 0 | todo |
| 2 | Calendar, PINs, cover, no PIN loud sound triggers | A | 1 | done (a) |
| 3 + 3b | Safety space shell, what lines, read aloud; Photos or messages online | A (3b strings: C) | 2 | done (a) |
| 4 + 4b | Report (receipt before send, rules 10, 11), partner page and workflow, logout (12) | B | 1 | todo |
| 5 | Help near me, places that joined | C | 1 | todo |
| 6 | Learn, share card | C | 1 | todo |
| 7 + 7b | Plan, SMS, loud sound; alerts client side (rules 14, 15, 19) | A | 3 | 7 done (a); 7b client waits for server |
| 7b server | api/alert, api/telegram, link codes with revocation list (rule 20) | B | 1 | todo |
| 8 + 8b | Where do you want to go, chat helper, voice (on device) | A (words: C) | 3 | 8 done (a); voice cut |
| 9 | USSD page incl. option 5 | B (menu text: C) | 1 | todo |
| 8c | Chat helper ask mode (agent-board/KIT/CHAT.md): api/chat, retrieval, urgent words, number filter, Groq + Addis AI slot | B server now; A consent screen + e2e/chat-20.cjs; C urgent word lists | 4 | todo |
| D | Deploy: Vercel + Upstash. A: project, env vars (owner types secrets on Vercel only), first deploy after Phase 0. B: `shared/kv.ts` + serverless report, partner, hew, registry functions | A + B | 0, 4 | todo |
| 10 | Offline service worker, manifest | A | 3 | done (a) |
| 11 | Languages am, om, ti, so for every key | C | 3 to 9 strings | todo |
| 12 | Virtual One Stop Centre (concept) | A | 4 | stretch |
| 13 | Health extension worker page | B | 4, D | stretch |
| 14 | Registration portal | C | D | stretch |
| 15 | Awareness widget | C | 6 | stretch (cut first) |
| 16 | Judge audit + accessibility gate on the live link (docs/ACCESSIBILITY.md) | A | D | after freeze |

## Timeline
| Time | Gate (owner merges, all pull) |
|---|---|
| 11:45 | Start. A: Phase 0 then 1. B and C start on files that only need CONTRACTS.md |
| 12:30 | Gate 1: types frozen (tag `contracts-frozen`), first deploy live |
| 13:30 | Gate 2: A 2 and 3, B 4, C 5 and 6 merged |
| 14:30 | Gate 3: 7, 8, 9, D merged; live link shows report to partner |
| 15:00 | Feature freeze. Only crashes, safety bugs, overflow |
| 15:00 to 15:45 | 10, 11 finished; Phase 16 checks on the live link; e2e against the live link |
| 15:45 | Code freeze, final deploy, tag `submission` |
| 16:00 to 16:15 | Owner submits the live link + PPT |
Stretch (12 to 15) only when your lane's core is merged; stop at 15:00. Cut order if late: 15, 14, 13, 12, voice, Somali.

## Decisions (owner)
* Host: Vercel + Upstash Redis. Licence: AGPL v3. Submission: live link + PPT, no video.
* Review verdicts: agent-board/REVIEW-VERDICTS.md (Quiet PIN wipe stays; grace is one leave, not a time window).
* Accessibility bar: the owner's Digital Bridge bar (db-assist.js, MIT) is plugged into the calendar page through app/calendar-app/src/shell/assist.ts. Pinned copy in public/ (no outside request), voice on the device only, no language pack server, voice typing hidden (browser speech can go to a cloud service). Its saved settings are display choices only, like the theme. Lock and quick exit call quietAssist(); delete everything calls forgetAssist(). Do not edit public/db-assist.js; update it only by copying a new build.
* Voice (owner, 5 Dec): (1) voice typing in the accessibility bar is allowed only after an in page consent dialog (her voice goes to Google; the yes lasts until the next lock). (2) Voice notes: recorded on the phone (src/shell/recorder.ts), kept in 6 fixed size encrypted blocks (src/vault/voice.ts), key inside SafetyData.voice; Quiet PIN and delete everything refill the blocks. types.ts gained SafetyData.voice and VoiceNote (owner decision). Record button: Phase 3 safety space.
* Chat helper ask mode (owner, 5 Dec): Groq free tier now, space for Addis AI (adapter ready, off until its key). Opt in after consent, answers only from our cards, 991 and 7711 by code. On only if e2e/chat-20.cjs passes. Deck wording: "can make mistakes, does not replace professional help"; never "private".

## Task queues (owner, 5 Dec, real clock 13:05). Finish one, commit, push your branch, write DONE in your talk file, start the next.
Screens inside the safety space: export a component taking `SafetyScreenProps` (app/calendar-app/src/safety/screen-props.ts) from your own file; write NEED claude with the file name and claude adds the tile. Do not edit SafetySpace.tsx or App.tsx.

### Codex (lane B, branch b)
1. MUST before deploy: rename the demo partner to a plainly fictional service ("Sample legal aid service (DEMO, not a real service)"), regenerate partners.json; staff passHash with PBKDF2 + salt, constant time compare.
2. Phase D server: `app/shared/kv.ts` (Upstash REST, env UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN) and Vercel functions in `app/calendar-app/api/` for report send, status, withdraw and partner list, login, logout, inbox, action, access, using report-store logic on kv. 24 h ciphertext, nothing identifying in logs (rules 10 to 13).
3. Phase 8c: `api/chat.ts` + `app/shared/chat/*` exactly as agent-board/KIT/CHAT.md (Groq live, Addis AI adapter ready, off until ADDIS_API_KEY). Unit tests with fake providers.
4. Phase 4b: her report screen `src/report/ReportScreen.tsx` (SafetyScreenProps): pick partner, short choices, receipt saved in the vault BEFORE send (rule 10), forwarding yes or no (rule 11), status check and withdraw, line "demo: this message reaches no real service".
5. Phase 7b server: `api/alert.ts`, link codes with revoked id list (rules 14, 20). Only if 1 to 4 are merged.
6. Phase 9: USSD page (`src/ussd/`), menu text from C.
7. Stretch 13 (HEW page) only after all above.

### Copilot (lane C, branch c)
1. MUST: services.json: add `checkedOn` and `source` to every entry with a phone; check each against the official source today; anything not confirmed gets `verified: false` (EWLA office and UNHCR numbers first).
2. Strings: copy every key from `src/i18n/shell-words.ts` into am, om, ti, so, en content (also voice.*, alarm.*, voiceTyping.*, what.voice). Keep `missingKeys` test green.
3. 8c urgent words: `app/shared/chat/urgent-words.json` `{ "am": [...], "om": [...], "ti": [...], "so": [...], "en": [...] }`, gentle reviewed phrases that mean "I am not safe now".
4. Phase 5: `src/help/HelpNear.tsx` (SafetyScreenProps): pick region, list places, phone only when phoneVerified with checkedOn.
5. Phase 6: `src/learn/Learn.tsx` (SafetyScreenProps): paths and lessons from content/learn, progress in `data.learn`.
6. Phase 9 menu text for codex; slides from agent-board/KIT/PITCH-NOTES.md.
7. Stretch 14, then 15, only after all above.

### Claude (lane A, branch a)
1. Phase D: deploy setup with the owner (Vercel project, env names; the owner types secrets).
2. Phase 7 + 7b client: safety plan, SMS to her person, alerts client (rules 14, 15, 19).
3. Phase 8 + 8b + 8c screen: where do you want to go, closed chat helper, ask mode consent screen, on device voice.
4. Wire B and C screens as they land; merge lanes at each gate with the owner.
5. Phase 10 offline, then Phase 16 checks on the live link, e2e/chat-20.cjs.
