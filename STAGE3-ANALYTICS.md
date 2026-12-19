# KODARA Stage 3 — Backend data and Insights

## Delivered in this branch
- Added a deterministic analytics engine that summarizes the authenticated student's server-returned progress.
- Added a KODARA Insights dashboard with completion, average best score, highest score, attempt totals, supplementary/repeat status, and per-unit score bars.
- Added automated tests for analytics calculations.
- The dashboard reads through the existing `KodaraAPI.getMyProgress()` endpoint. It does not treat browser-local preview counters as authoritative.

## Data contract currently available
The current Apps Script `getMyProgress` response returns per-student rows containing `unitCode`, `state`, `bestScore`, `mainAttempts`, and `supplementaryAttempts`. This supports personal progress and assessment summaries.

## Important boundary — programme analytics
The current Apps Script router in `Code.gs` only exposes `bootstrap`, `register`, `login`, `submitAssessment`, and `getMyProgress`. It has no administrator identity/role, no authorized cohort-wide reporting action, and no privacy-scoped programme analytics endpoint. The existing `Students` sheet also has no role column. Therefore this change deliberately does not expose all-student records to the public frontend or invent an administrator authorization rule.

To activate institution/cohort-level analytics safely, a later backend migration must add a verified administrator role and an authenticated, least-privilege aggregate endpoint (counts and grouped statistics only, no student PII). The existing `Code.gs` was left unchanged in accordance with the instruction to preserve it.

## Verification
Run:
```bash
node tests/insights-engine.test.js
```

The Apps Script execution log showing completed `doPost`/`doGet` executions confirms the web app handlers ran. It does not, by itself, prove that each frontend response was parsed or displayed successfully.
