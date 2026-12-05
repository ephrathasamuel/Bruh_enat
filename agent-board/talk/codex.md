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

