# Rebuild kit for 5 Dec (start here)

Why this exists: the hackathon rule says code is written ON 5 Dec. Everything built before is a rehearsal. This kit lets 3 people and their AI agents rebuild the app fast and safely, without two people touching the same file.
Bring as planning (owner confirmed planning may be brought): this KIT folder, SPEC.md, STRATEGY.md, AGENTS.md. Ask at check in whether the content files (translations, directory data) may come in as data.


## READ FIRST: changes for the real build (5 Dec, repo Bruh_enat)
* Submission today = a LIVE LINK + a PPT deck. No video. So the demo runs on the deployed site, not the laptop dev server.
* New Phase D (deploy) below in ROADMAP-PROMPT: report, partner, HEW and register APIs become serverless functions with a real store (not memory). Host and store: owner decides (recommended: Vercel functions + Upstash Redis free tier; secrets are env vars the owner sets on the host, never in code or chat).
* AGENTS.md rules 10 to 13 (receipt before send, server stored forwarding permission, server side logout, real store) and the accessibility gate (WCAG 2.2 AA, axe 0 critical and 0 serious, 320 px and 200% text, keyboard, screen reader) apply to every phase.
* services.json: every verified phone needs checkedOn + source. Say "offline closed helper, no AI model" honestly; never "zero trace".
* Browser tests live in e2e/ and run against the live link: BASE_URL=<link> node e2e/e2e.cjs.

## The files
| File | Use it for |
|---|---|
| README.md | This page: the day from start to finish |
| ROADMAP-PROMPT.md | Master prompt for Claude Code (owner, integrator): phases 0 to 11 with gate tests |
| CONTRACTS.md | `shared/types.ts` verbatim, every shared signature, API routes, content JSON shapes |
| AGENT-PROMPTS.md | One ready prompt per agent (Claude Code, Codex, Copilot CLI, Antigravity) with file ownership |
| TESTS.md | Every test file and what it guards, the five review gates, the manual browser checks |
| TEAM-SPLIT.md | 3 person lanes, file owners, timeline, decisions at 10:20 |
| PITCH-NOTES.md | Pitch, 3 minute demo script, business, "not yet verified", top Q and A, deck outline |
| STRINGS-TODO.md | Made on the day: lanes A and B list new text keys, lane C adds them in 5 languages |

## The day, start to finish (real times from research/HACKATHON-CRITERIA.md)
Build time is about 5.5 hours (10:20 to 15:55), so the work runs in three parallel lanes (TEAM-SPLIT.md).

| Time | What | Done when |
|---|---|---|
| 07:30 | Charge, pack charger and ID, registration code. Warm the npm cache at home (install only, no code) | |
| 08:30 to 09:30 | Check in. Ask organisers: start coding before 10:00? Content files as data? Video length and deck format? | Answers noted for the 10:20 decisions |
| 09:30 to 10:00 | Private repo, branches a, b, c; agents signed in; Antigravity watcher pasted; Phase 0 only if allowed | |
| 10:00 to 10:20 | Read problem statement and rubric together. Fill the table below. Owner takes the 10:20 decisions (TEAM-SPLIT) | Table filled, blanks in ROADMAP filled |
| 10:20 | Paste prompts: owner ROADMAP-PROMPT, cyber member AGENT-PROMPTS 2, third member AGENT-PROMPTS 3 | All three agents working |
| 11:10 | **Gate 1** vault (tests green, owner tags `contracts-frozen`) | |
| 12:00 | **Gate 2** calendar, PINs, shell | |
| 12:40 | **Gate 3** safety space shell; Gate 5 Help near me (lane C) | |
| 13:20 | **Gate 4** report and partner page (owner + cyber member together); Gate 6 Learn | |
| 14:00 | Gates 7, 8, 9 (plan/SMS/alarm, assistant, USSD). **No redesigns from now** | |
| 14:30 | Gates 10, 11 (offline, languages). **FEATURE FREEZE**, tag `feature-freeze` | |
| 14:30 to 15:10 | Fix list only. Manual checks 390 and 1280, light and dark (TESTS section 3). Slides | Every row pass or written down |
| 15:10 to 15:30 | **Demo rehearsal**: the 3 minute script twice, timed | Under 3:00 both times |
| 15:30 to 15:55 | Final deploy, run e2e against the live link, check it on a phone. Final deck (PPT) | |
| **15:55** | **CODE FREEZE** (ours), last commit, tag `submission` | |
| 16:00 to 16:15 | Leader submits on the portal: live link + PPT deck (no video). Open the link on a phone once to check | |
| 16:15 | Official freeze. 16:30 to 18:00 judging, top six. Day 2 is 12 Dec | |

## Review gates (every gate, before merging into main)
1. `npm run check` green in `app/calendar-app` (tsc + vitest). The gate's tests from TESTS.md exist and pass.
2. The five review gates in TESTS.md section 2 (same wrong PIN, state cleared, no request without a tap, no unverified number, no secrets or her words anywhere).
3. The manual checks named in that phase, at 390 px at least.
4. Owner merges; Antigravity gets the review task from AGENT-PROMPTS 4.
Only MUST FIX (safety, privacy, broken build) can stop a merge. Suggestions wait until after 16:15.

## Requirements to modules table (fill at 10:00)
| Requirement or rubric line from the statement | Our module or screen | Lane | Already in the plan? | Change needed |
|---|---|---|---|---|
| Confidential reporting | Report + partner page (Phase 4) | B | yes | |
| Referral to legal, health, psychosocial, protection | Guide, services, Help near me (3, 5) | A, C | yes | |
| AI assistant that guides where and how | "Where do you want to go?" (8) | A, C | yes, closed keyword helper | |
| Survivor safety protocols | Vault, PIN rules, quick exit, consent, under 18 (1 to 4) | A, B | yes | |
| Local languages, offline, USSD | 11, 10, 9 | C, A, B | yes | |
| (new from the statement) | | | | |

## Demo setup (the demo runs on the laptop dev server)
`cd app/calendar-app` then `npx vite --port 5180 --strictPort` (if Vite warns about native config, prefix `VITE_CONFIG_NATIVE_IGNORE_WARNING=true`). The report and partner API exist only in the dev server. Tabs: app at 390 px, partner.html, ussd.html. Synthetic data only. See PITCH-NOTES for the script.

## Known risks carried from the rehearsal (fix in the rebuild or say honestly)
* `/api/report/*` and `/api/partner/*` 404 in a production build (dev middleware only). Demo on the dev server; deploying them is a stretch goal.
* Emergency mark: `purpose 'emergency'` is not wired (App.tsx `void purpose`). Decide at 10:20.
* `public/sw.js` page cache bug (every page stored under `/`) was FIXED in the rehearsal on 4 Dec night (cal-v2, each page its own key, tested offline on a build). Keep that version on the day.
* `Screen` and `ShellApi` in types.ts are not used by App.tsx (contract drift). Leave as is unless all agree.
* No audio clips, no Borrowed mode screen, no `api/ussd` callback: slides only today. (Manifest + plain calendar icon now exist in the rehearsal: public/manifest.webmanifest, public/icon.svg.)
* Copilot CLI cannot run shell; Codex on the owner laptop cannot write files. Plan for it (AGENT-PROMPTS).

## Rules that never bend
AGENTS.md safety rules. Synthetic data only. No `.env` in git or chat. No AI attribution in commits. If two people disagree for more than 10 minutes, pick the safer option for her; the module owner decides inside her module.
