# KODARA Academy — System Map & Architecture Register

**Document status:** Living architecture baseline  
**Branch:** feature/kodara-phase-1-academy-frontend  
**Scope:** Academy frontend, learning workspaces, analytics, backend integration and release governance  
**Last reviewed:** 2026-12-03

## 1. Product direction

KODARA is a multi-programme learning platform with a shared academy shell and distinct academic pathways. The system must remain navigable, auditable, secure and academically responsible as capabilities move from frontend previews to production services.

Permanent capabilities:
- Academy overview and programme discovery.
- Computer Science and Biomedical Science & Technology curriculum catalogues.
- Unit learning workspaces.
- Practice and formative quizzes.
- Learner profile and progress.
- Mentor communication and community.
- Achievements and rewards.
- **KODARA Insights:** programme, learner-progress and assessment analytics.

A capability is not production-ready merely because its frontend screen exists. Each capability needs an owner, API contract, data source, permission rule, audit requirement, tests and release state.

## 2. Current repository route map

| Route | Responsibility | Current state |
|---|---|---|
| index.html | Academy shell, dashboard, CS curriculum, NYOTA companion, navigation | Frontend preview |
| biomedical.html | Biomedical programme catalogue and year filters | Frontend preview; curriculum verification required |
| course.html | Shared unit workspace: overview, notes, topics, resources, assessment, NYOTA | Frontend preview |
| analytics.html | KODARA Insights dashboards, filters, CSV import/export, print/PDF | Frontend preview; synthetic data only |
| SYSTEM_MAP.md | Architecture decisions, routes, API boundaries, phases and release checklist | Living system register |

### Main menu destination contract

| Menu item | Destination / interaction | Production dependency |
|---|---|---|
| Overview | Return to top of academy dashboard | None for navigation |
| My curriculum | Scroll to Computer Science curriculum | Verified curriculum catalogue |
| Practice lab | Open guided practice workspace | Question bank and server-side attempt records |
| KODARA Insights | Open analytics.html | Authenticated analytics API and authorized aggregates |
| Quizzes & challenges | Open formative quiz workspace | Approved question bank, grading and attempt API |
| Community | Open local discussion preview | Identity, moderation, reporting and persistence service |
| Achievements | Show local preview counters | Server-verified achievement rules and ledger |
| Mentor feedback | Open existing mentor chat interface | Authenticated messaging, delivery and audit service |
| My profile | Edit local display label | Registration, identity and profile API |

The current frontend interactions are explicitly previews where backend persistence or authoritative data is not connected. No placeholder interaction may claim to have submitted, saved to the server, notified a mentor or awarded an official result.

## 3. Application architecture

### Browser layer — GitHub Pages

- Static HTML, CSS and JavaScript.
- Responsive shared design system and navigation.
- Plotly.js for browser-side interactive charts.
- No secrets, privileged credentials, Apps Script deployment URLs or database credentials.
- Browser local storage may hold non-sensitive preview preferences only; it is not authoritative for grades, identity, rewards or attendance.

### API boundary — authenticated academy services

The frontend must call a stable, versioned API contract through a single configurable API client. The client must handle authentication state, request IDs, timeouts, structured errors and safe retries. Do not scatter raw service URLs through page scripts.

Suggested API namespace: /api/v1.

Candidate service boundaries:
- Identity and registration.
- Programmes, curriculum and unit catalogue.
- Learning content and protected file delivery.
- Learner progress and activity events.
- Assessment attempts, grading and feedback.
- Mentor conversations and community moderation.
- Achievement ledger and reward rules.
- Analytics query and report generation.

Backend implementation must be selected against the existing academy deployment and security decisions. Do not replace an existing Apps Script service or introduce a second identity store without an explicit architecture decision. If Python is deployed as an analytics service, it must consume authorized data through a service boundary; it must not bypass academy identity, permissions or audit controls.

### Data and analytics layer

Recommended analytical processing stack:
- **Pandas:** schema-validated tabular processing, grouping, cohort summaries and data quality checks.
- **NumPy:** numerical operations and statistical summaries.
- **Plotly (Python):** reusable chart specifications and server-generated analytical outputs where appropriate.
- **FastAPI:** optional Python analytics API if approved for deployment.
- **PostgreSQL or the approved academy data store:** authoritative records and governed analytical views.

Plotly.js remains suitable for the current static frontend. Python does not run on GitHub Pages. The Python analytics service is a future backend component, not a script embedded in the published page.

## 4. KODARA Insights — permanent product specification

### Core dashboards

1. **Learner progress:** enrolled learners, active learners, unit completion, learning activity and progress over time.
2. **Assessment performance:** attempts, completion, score distributions, question-level difficulty and outcome attainment.
3. **Programme analytics:** comparisons across Computer Science and Biomedical Science & Technology, cohorts, academic years and units.
4. **Engagement:** participation, inactivity signals and support follow-up indicators.
5. **Reporting:** authorized date-range filters, downloadable aggregated CSV and printable/PDF reports.

### Data provenance and definitions

- Enrolment counts come from verified registration/enrolment records, not CSV estimates.
- Active status must use a documented activity window and event definition.
- Completion is calculated from approved unit/module completion rules.
- Assessment performance uses server-graded, published assessment records; practice previews are excluded.
- Programme comparisons must account for different cohort sizes, academic calendars and assessment structures.
- Every metric must show its definition, reporting period, source timestamp and data freshness.
- Missing or delayed records must be shown as unavailable, not silently treated as zero.
- Sample/demo data must be visually and technically separated from production records.

### Access control

- Learners: their own progress and released results only.
- Mentors/lecturers: assigned learners, units or cohorts only, according to role.
- Programme administrators: authorized programme-level aggregates and approved records.
- Academy administrators: cross-programme aggregate access under audited privileges.
- Sensitive learner-level data must not be exposed in public dashboards or unrestricted exports.
- Enforce permissions on the server for every endpoint and export; hiding a frontend control is not security.

### Proposed API contract

- GET /api/v1/analytics/overview?programme=&from=&to=
- GET /api/v1/analytics/progress?programme=&cohort=&unit=&from=&to=
- GET /api/v1/analytics/assessments?programme=&unit=&assessment=&from=&to=
- GET /api/v1/analytics/programmes?from=&to=
- POST /api/v1/analytics/reports — create an authorized report job.
- GET /api/v1/analytics/reports/{reportId} — retrieve report status or a short-lived authorized download.

These are proposed contracts, not live endpoints. Define request/response schemas, role scopes, pagination, date semantics, error codes, rate limits and audit events before implementation.

Example response envelope:

    {
      "data": {
        "enrolled": 0,
        "active": 0,
        "completion_rate": null,
        "assessment_average": null
      },
      "meta": {
        "programme": "computer-science",
        "period": {"from": "2026-01-01", "to": "2026-12-31"},
        "generated_at": "ISO-8601 timestamp",
        "freshness": "as-of",
        "source": "verified-academic-records"
      }
    }

Null means not available; it must not be converted to zero. This is a schema illustration, not real learner data.

## 5. Canonical data domains

Keep the following domains logically separate and link them with stable internal identifiers:
- Users, roles, consent and sessions.
- Programmes, curriculum versions, units, semesters and cohorts.
- Enrolments and unit registrations.
- Learning content, source references, permissions and publication approvals.
- Progress events and derived completion state.
- Assessments, question versions, attempts, marks and feedback.
- Mentor conversations, messages, attachments and moderation records.
- Achievement rules and immutable reward ledger.
- Analytics definitions, report jobs and audit events.

Do not use a learner's name or email as a primary key. Keep identifiers opaque. Maintain curriculum version and assessment version references so historical reports remain reproducible.

## 6. Security, privacy and academic governance

- Authenticate all private API requests.
- Authorize every read, write, report and file download on the server.
- Apply least privilege, secure session handling, CSRF/CORS protections where applicable, rate limiting and input validation.
- Keep secrets in server-side secret storage; never commit them or ship them to GitHub Pages.
- Maintain audit records for grade changes, role changes, exports, protected file access and administrative actions.
- Collect only necessary learner data and define retention, deletion and consent processes.
- Use synthetic data in development and test environments.
- Do not publish personal student records in screenshots, sample CSVs, Git history or public reports.
- Preserve academic source provenance and reviewer approval for curriculum and notes. KODARA must not imply university accreditation or award authority without formal approval.

## 7. Delivery phases and exit criteria

### Phase 1 — Frontend capability and navigation
- Complete all navigation destinations and clearly label preview-only interactions.
- Keep the shared shell, programme catalogues and unit workspace consistent.
- Keep KODARA Insights permanently linked in academy navigation.
- Add responsive, accessibility and basic browser regression checks.
- Exit: all routes load; all menu actions have a defined working destination; no dead-end placeholder buttons remain without an explicit disabled/coming-soon explanation.

### Phase 2 — Identity, academic records and core APIs
- Confirm authoritative identity and backend deployment.
- Implement registration, sessions, roles, programme/cohort enrolment and curriculum APIs.
- Implement progress event capture and server-derived progress.
- Define assessment schemas, question-bank publication and server-side grading.
- Exit: authenticated test users can access only authorized records; progress and grades persist server-side; audit and negative authorization tests pass.

### Phase 3 — Full backend engineering and business intelligence
- Implement secure mentor/community workflows, uploads, achievements and notification flows.
- Connect KODARA Insights to verified progress, assessment and programme aggregates.
- Implement Python analytics processing only where approved and useful.
- Add data-quality checks, metric definitions, report jobs, audit trails, backups, monitoring and operational runbooks.
- Exit: dashboards reconcile to source records; role-based access tests pass; exports are authorized; data freshness and metric provenance are visible.

### Phase 4 — Quality, institutional and accreditation readiness
- Complete security, privacy, accessibility, performance and disaster-recovery reviews.
- Validate programme content and institutional claims against authoritative documents.
- Prepare evidence and engage relevant institutions and regulators for any required recognition or approvals.
- Exit: evidence-based readiness review completed; no unsupported accreditation claims.

## 8. Change-control protocol — prevent project drift

For every future implementation task:
1. Read this system map and the current README before changing architecture.
2. Inspect live branch files and recent commits; do not rely on old snippets.
3. State the exact feature, routes, data domains and dependencies being changed.
4. Preserve unrelated working pages, existing backend services and production configuration.
5. Implement on the approved feature branch; avoid direct production changes.
6. Update this document whenever a route, API, data model, security boundary or phase decision changes.
7. Run available syntax, route, responsive and regression checks; distinguish checks actually run from checks still required.
8. Commit in small, descriptive units and report changed files, commit SHAs, test evidence and known limitations.
9. Do not merge to main, change GitHub Pages publishing settings or deploy a backend without explicit approval.

## 9. Definition of done for any feature

- [ ] User journey and destination documented.
- [ ] Empty, loading, success and error states handled.
- [ ] Keyboard and mobile use considered.
- [ ] Data source and ownership identified.
- [ ] Authentication and authorization rules defined.
- [ ] Server-side validation and audit needs defined.
- [ ] No secrets or private records exposed.
- [ ] Tests and manual verification recorded.
- [ ] README and this system map updated.
- [ ] Release and rollback path documented.

## 10. Current truth — do not overstate

As of this document revision, this repository is a GitHub Pages frontend preview. KODARA Insights charts use synthetic demo data or locally imported CSV. Main academy preview counters are browser-local. Mentor/community, profile, practice and quiz interactions are not connected to authoritative backend services. No live Python analytics service or verified academic analytics API is deployed by this change.
