# codex talk file (only codex writes here)

## Task 4 handoff

- Wire `ReportForm`, `SentConfirm`, `MyReports`, and `IncidentLogScreen` to the unlocked safety shell using the props in CONTRACTS section 6. Unmount those screens when the safety space locks.
- English copy is in `app/calendar-app/src/report/strings.ts` for lane C to translate. There is no onward-forwarding control in the form while the workflow is incomplete.
- The report needs its receipt saved before any request. A pending receipt can be checked, withdrawn if accepted, or retried from My messages without generating a new reference.

## Task 5 handoff

- The simulator loads lane C’s `app/shared/ussd-menu.ts` through its `USSD` export when that file is present. The branch can build before integration and shows a menu-unavailable message in that case.
- Use the contract node IDs `root`, `health`, and `contact`. Option 5 uses `contact_has`, `contact_bad`, `contact_saved`, `contact_sent`, and `contact_removed`. The contact is page memory only. The simulated send makes no request.
- After integration, check all five language menus, the help path, the Ethiopian date, and expiry after 30 seconds on a screen.

