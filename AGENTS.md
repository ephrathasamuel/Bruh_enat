# Rules for every AI agent in this repo (BRUH-Enat 2026, Track 01)

Read this first, then agent-board/KIT/README.md, agent-board/KIT/CONTRACTS.md and the phase your task names in agent-board/KIT/ROADMAP-PROMPT.md.
Code in this repo is written fresh on 5 Dec 2026. Today's submission: a LIVE LINK and a PPT deck (no video).

## What this is
A disguised safety app for women in Ethiopia. It looks like an ordinary Ethiopian calendar. PIN A opens a dull shopping list; PIN B opens the hidden safety space. A mistake here can put a real woman in danger, so safety rules beat everything else, then accessibility, then features.

## Safety rules (never break)
1. Synthetic data only. Never real names, stories, survivor phone numbers or case files, not in code, tests, comments, prompts or the live demo.
2. No network request except the allow list in CONTRACTS section 8, and only after her tap. Voice: on device recognition only, never cloud. One exception (owner, 5 Dec): voice typing in the accessibility bar, only after an in page dialog says her voice goes to Google and she says yes (src/shell/assist.ts). Voice notes are recorded and kept on the phone only, encrypted (src/vault/voice.ts).
3. No localStorage or sessionStorage for anything about her (the plain theme setting is the only exception). Secret data only through the vault (src/vault). No plaintext fallback.
4. The URL never changes for hidden screens. No router.
5. Never show a phone number that is not in app/content/services.json, marked verified, with a checkedOn date and a source.
6. Never promise what we cannot do. Say "SMS app opened", not "SMS sent". Never say "zero trace" or "undetectable".
7. No console.log of anything she types or stores.
8. Every visible word goes through t('key'). Gentle words on her screens (never violence, abuse, victim, sexual, rape, attack, danger).
9. Inputs: autoComplete="off", autoCorrect="off", spellCheck={false}. PIN entry uses buttons, never an input.

## Report and partner rules (from the Codex and Copilot reviews, 5 Dec)
10. Receipt before send: save a pending receipt (reference + status credential) in the vault BEFORE the request. If that save fails, do not send. After the server accepts, mark it accepted; if that update fails say "The service accepted your report. Your receipt could not be updated on this device." If the connection drops, say "Delivery could not be confirmed" and let her retry; the server treats a retry with the same reference as the same report (idempotent), never a second case. Offer to remove attached notes only after the receipt is stored.
11. Forwarding is off by default. Her forwarding permission (yes or no only, nothing else) is sent as its own small field with the report and STORED by the server when the report is created. The server checks that stored permission (never a flag sent later by the staff browser) and that the signed in partner owns the report. If this is not finished, hide forwarding in the live demo.
12. Partner sign out ends the session on the server too (a logout endpoint deletes it). The button always clears the inbox, decrypted reports and local sign in state, even if the server cannot be reached; then it does not claim the server confirmed sign out. Short session life for the demo (about 1 h). Back after sign out never shows an open report.
13. The live server keeps reports in a real store (not memory), ciphertext only, deleted after 24 h; nothing identifying in logs.
14. Alerts send once: mark an alert attempt "in progress" at once, before loading settings or asking for location; a second trigger while in progress sends nothing. Always release the marker when the attempt ends (sent, failed or no contacts). Each intentional alert carries an id so a server retry never sends twice.
15. The no PIN alert settings (contacts' link codes, code phrase, location choice) are NOT protected like the PIN vault: they are readable without a PIN so the calendar trigger works. Say so in the deck ("hidden from a casual look, not from someone with the browser profile"). Keep them fictional in the demo. Turning alerts off clears the local settings and revokes the server side link, so an old setup can never send again.

## Safe return, cover and contacts (Codex check of the old build, 5 Dec)
16. Late PIN checks never open anything: every unlock attempt gets a number; lock, quick exit or a new attempt invalidates it; after the PIN check finishes, open a protected screen only if its number is still current.
17. Her own actions finish without a lock (owner rule): after she taps Call, SMS, location or print, the FIRST leave does not lock; it is used up when she comes back, so any later leave locks at once. No open ended time window. Confirmations use an in page dialog (never window.confirm), so they cause no leave at all. The 60 s idle lock always applies. (Codex proposed going back to the calendar before every call; rejected, see agent-board/REVIEW-VERDICTS.md.)
18. The cover is a real everyday app: calendar reminders, cover notes and diary entries can be added, edited (same id, new text) and deleted, and survive closing and reopening. The Quiet PIN (B2) wiping the safety space is on purpose (duress); the setup screen says so plainly, and testers use fictional data only.
19. Contact changes are saved or clearly failed: a removed or edited contact shows "Unsaved changes" until Save; Save writes the vault and the no PIN alert settings together, and if either write fails it shows the failure and keeps the old state consistent (never the calendar trigger using an old contact while the screen shows it gone).
20. Telegram links can be revoked without the server storing her contacts: each link code holds a random link id (plus the encrypted chat id, as before); the server keeps only a list of REVOKED link ids in Upstash (no chat ids, no names). Removing a contact adds its id to that list; the send handler refuses revoked ids; linking again issues a new id. Until this is built, the button says "Remove from this phone's alerts", not "turn off".

## Accessibility gate (Digital Bridge approach, WCAG 2.2 AA)
Every merged screen must pass, on the LIVE build:
* axe: 0 critical, 0 serious (her screens, partner, HEW, register, USSD page).
* Reflow: no sideways scroll at 320 px, and at 390 px with 200% text; Quick exit always visible.
* Keyboard only: every task works, visible focus ring, focus moves to the new heading when a screen or the PIN pad opens, Esc closes dialogs.
* Screen reader: one h1 per screen, labels tied to fields (htmlFor and id), lang on text in another language, status messages in role="status".
* Targets at least 44 px; contrast AA in light and dark; reduced motion respected; nothing relies on sound or colour alone.
Record results in docs/ACCESSIBILITY.md (axe counts per page, keyboard and 320 px results).

## Code rules
* Contracts live in app/shared/types.ts (from CONTRACTS.md). Do not change them unless the task says so.
* TypeScript strict, no any. React function components. No new npm packages without the owner's OK.
* Stay inside your lane's files (agent-board/KIT/TEAM-SPLIT.md). Need a change elsewhere? Say so in your report.
* Before you finish, run from app/calendar-app: npx tsc --noEmit and npx vitest run, and report the result honestly.
* Report every file you created or changed, and anything you were unsure about.

## Never
* Never commit or push unless your person asks. No AI attribution in commits or pull requests.
* Never open or edit .env files or .gitignore.
* Never put secrets (tokens, API keys, database URLs) in code; they are environment variables the owner sets on the host.
