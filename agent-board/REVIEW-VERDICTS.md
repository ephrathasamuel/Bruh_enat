# Review verdicts: Codex and Copilot findings on the old build (5 Dec)

Every finding was checked against the old code (gbv-hackathon) before it went into AGENTS.md. Core ideas are defended, not traded away.
Verdicts: ACCEPT (real, fix as proposed), MODIFY (real, but the proposed fix hurts a core idea; our fix instead), REJECT (not real, outdated, or against the design on purpose).

## Codex
| # | Finding | Evidence | Verdict | Rule |
|---|---|---|---|---|
| 1 | "Not sent" shown after the server accepted, if the receipt save fails | ReportScreen send(): one try block around the POST and session.write | ACCEPT | 10 |
| 2 | Server trusts the staff browser's consent flag for forwarding | report-store refer: `body.consent !== true` is the only check | MODIFY: store her yes/no as one plain field at create time. Cost: the server learns that one bit (it already knows which service she chose); it never learns why or the text | 11 |
| 3 | Partner sign out leaves the server session valid (8 h) | PartnerApp logout clears state only; sessions 8 h | ACCEPT | 12 |
| 4 | Two alert triggers close together send twice | TESTED: two calls with slow settings sent 2 alerts (expected 1) | ACCEPT | 14 |
| 5 | Alert settings weaker than the PIN vault | alert-slot.ts says so itself | ACCEPT as honesty only. The no PIN alert from the calendar is the owner's core idea and stays | 15 |
| 6 | Late PIN check can open a screen after the lock | App submitPin: no check that the attempt is still current after the 1.9 s wait | ACCEPT. Note: the front pad only opens the dull cover or the diary, never B; the door to B is the path that matters | 16 |
| 7 | 20 s grace lets an unrelated tab switch skip the lock | guards.ts: time based leaveUntil | MODIFY. REJECT "go back to the calendar before every Call or SMS": owner rule 5 Dec is that her own actions finish without a lock, and forcing PIN A + door + 6 s after every call hurts her in a crisis. Our fix: the grace is used up by the FIRST leave after her action; when she comes back it ends, so any later leave locks at once. Confirm boxes become in page dialogs (no leave at all). Idle 60 s lock stays | 17 |
| 8 | Cover notes and diary cannot be edited | CoverScreen, DiaryScreen: add and delete only, diary add only | ACCEPT (small, makes the cover more believable) | 18 |
| 8b | Quiet PIN (B2) wiping the safety space is an issue | vault.ts wipe on B2 | REJECT. This is the duress feature on purpose (SPEC 13): if someone forces her to unlock, B2 shows a real diary and the hidden space is gone. Setup says so plainly; testers use fictional data | 18 |
| 9 | Removing a contact looks done before Save; two writes on Save can disagree | SafetyPlan: delete edits the draft; save writes the vault then the alert slot, no error shown | ACCEPT | 19 |
| 10 | Old Telegram links cannot be revoked | link-code.ts: stateless HMAC of the chat id, same code on relink | MODIFY. Stateless was chosen so the server stores nothing about her contacts. Keep that: the link code holds a random link id; the server keeps only a list of revoked ids (no chat ids, no names). Relink gives a new id | 20 |

## Copilot
| # | Finding | Evidence | Verdict | Rule |
|---|---|---|---|---|
| 1 | Quick exit cut off at 320 px (nowrap) | It read the 760 px rule; the 380 px wrap rule comes later in the CSS; our 320 px browser check passed | REJECT (outdated) | gate |
| 2 | 200% text overflows | Judge audit D-17 measured 449 to 463 px | ACCEPT | gate |
| 3 | Reports kept in memory, dev server only | vite.config reportApi in memory | ACCEPT (Phase D: Upstash) | 13 |
| 4 | "Rubric requires conversational AI" | The rubric asks how intelligently AI or other tech is used; it does not require a chatbot | REJECT the claim. Keep the closed offline helper (no model sees her words); describe it honestly | 6 |
| 5 | Duress PIN B2, health worker page missing | Both exist in the old build (vault B2, hew.html) | REJECT (wrong). Borrowed mode, safe box, human audio, APK were plan ideas, not rubric needs | none |
| 6 | Directory numbers lack checkedOn and source | services.json rows have verified but no checkedOn | ACCEPT | 5 |
| 7 | Theme uses localStorage | Theme only, says nothing about B | REJECT (allowed exception) | 3 |
| 8 | README, LICENSE, abuser test report missing | True for the old build | ACCEPT (README and LICENSE done in Bruh_enat; abuser test on a real phone still to do) | none |
