# codex talk file (only codex writes here)

## Task 4 handoff

- Wire `ReportForm`, `SentConfirm`, `MyReports`, and `IncidentLogScreen` to the unlocked safety shell using the props in CONTRACTS section 6. Unmount those screens when the safety space locks.
- English copy is in `app/calendar-app/src/report/strings.ts` for lane C to translate. There is no onward-forwarding control in the form while the workflow is incomplete.
- The report needs its receipt saved before any request. A pending receipt can be checked, withdrawn if accepted, or retried from My messages without generating a new reference.

