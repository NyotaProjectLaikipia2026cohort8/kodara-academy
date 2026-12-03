# KODARA Academy — Phase 1 frontend preview

KODARA is a shared learning academy frontend with separate academic course spaces for:
- BSc Computer Science (existing dashboard curriculum)
- BSc Biomedical Science and Technology (Egerton programme unit index)

## Current branch

`feature/kodara-phase-1-academy-frontend`

This branch was created directly from `main` so Phase 1 UI work stays isolated from the backend foundation and biomedical curriculum-engine branch.

## Included in this update

- Preserves the existing Computer Science dashboard and NYOTA 3D companion concept.
- Adds a visible dual-course pathway section to the dashboard.
- Adds `biomedical.html` with the four-year Biomedical Science and Technology unit index (63 units).
- Labels the biomedical curriculum as an index only; semester allocations and unit credit factors are not invented.
- Keeps all registration, messaging, progress and reward interactions in preview mode.
- Does not connect, change or expose either Apps Script deployment URL.

## Important preview limitations

This is a frontend prototype. Registration, authentication, synced progress, authoritative XP/K-Coins, server-graded assessments, assignment delivery and mentor messaging are not live. Browser-stored counters are demonstrations only. Do not treat them as official grades, credit awards or university records.

Biomedical unit titles are a starting index. Verify the official programme version before using it as an authoritative academic timetable. KODARA must not claim Ministry of Education accreditation or authority to award an accredited degree. Any future institutional recognition and approvals belong to Phase 4.

## Recommended development flow

1. Keep working on `feature/kodara-phase-1-academy-frontend`.
2. Preview `index.html` and `biomedical.html` locally or through a temporary branch preview.
3. Test desktop and mobile navigation, course links, the existing NYOTA rendering, curriculum filters, quiz preview and mentor preview.
4. Keep `main` unchanged until Samuel approves the update and the preview is verified.
5. After approval, open a pull request from this branch into `main`. Do not merge backend branches as part of this frontend update.

## GitHub Pages

For a safe preview, do not change the production Pages publishing source to this feature branch unless you intentionally want the live site to change. GitHub Pages can publish from a selected branch and folder; after review, merge the approved PR to `main` and retain the current production publishing configuration.

Repository Pages URL:
https://nyotaprojectlaikipia2026cohort8.github.io/kodara-academy/

## Future phases

- Phase 2: authentication, student records, enrolment and progress APIs.
- Phase 3: complete backend engineering, secure integrations, assessments, uploads, audit trails and production operations.
- Phase 4: quality assurance, institutional documentation and Ministry of Education engagement/required approvals.

## Learning content workflow

Build PDF notes collaboratively from materials that may lawfully be used. Record source, author/owner, permission status and academic reviewer before publication. Clearly distinguish source-derived content from original KODARA explanations and supplemental research.


## Unit learning workspace (frontend implementation)

The reusable course.html page provides a unit-specific workspace selected through URL parameters. Computer Science and Biomedical Science catalogue entries now open this page with their own unit code, title, programme and year.

The workspace includes:
- Unit overview and learning-outcome area.
- Lecture-notes area with print-to-PDF browser support.
- Topics and subtopics area.
- Learning-resource catalogue.
- Quiz and assessment area.
- NYOTA guided-assistance interface.
- Responsive navigation and local-only preview progress.

### Content and integration safeguards

- The workspace does not invent official learning outcomes, semester allocations, credit hours, readings, assessment questions or PDF links.
- The Egerton Year 1 Complete Masterpack was found in the KODARA Library. Its 14 transcript unit codes do not directly match the current 63-unit Biomedical catalogue codes. It is therefore flagged for academic reconciliation rather than silently attached to potentially incorrect units.
- No actual unit-specific PDF notes are currently stored in this repository. The print action prints the workspace view; it is not a substitute for approved downloadable lecture-note files.
- NYOTA currently provides guided preview responses only. The live AI endpoint is not connected by this frontend change.
- Quiz and assessment areas are structural placeholders until approved question banks and secured grading APIs are available.
- Registration, authentication, Turnstile, permissions, protected content delivery, authoritative progress, rewards and server-side assessment records must continue to be implemented and enforced by the existing approved backend/security architecture. This frontend does not bypass or replace those controls.

### Preview routes

- Computer Science: course.html?program=cs&code=SCO100&title=Fundamentals%20of%20Computing&year=1
- Biomedical Science: course.html?program=biomedical&code=BST101&title=Introduction%20to%20Biomedical%20Science%20and%20Technology&year=1


## KODARA Insights — Data Analytics & Visualization Lab

The academy frontend now includes an interactive learning-analytics workspace at `analytics.html`, linked from the main dashboard navigation.

### Current frontend capabilities

- Learner enrolment and active-participation KPIs.
- Programme comparison for Computer Science and Biomedical Science.
- Monthly activity, completion and assessment-performance charts using Plotly.js.
- Programme and reporting-period filters.
- CSV import with required-column and numeric-range validation.
- Filtered CSV export and browser print-to-PDF reporting.
- Responsive layout using the KODARA green, ivory and subtle-gold visual system.
- Synthetic sample records clearly labelled as demonstration data; imported CSV data is processed locally in the browser.

### CSV format

Use these columns: `date,program,enrolled,active,completion,avg_score`.

- `date`: YYYY-MM
- `program`: programme name
- `enrolled`, `active`: non-negative counts; active cannot exceed enrolled
- `completion`, `avg_score`: numeric percentages/scores from 0 to 100

### Python analytics architecture (future backend integration)

GitHub Pages serves static HTML/CSS/JavaScript and cannot run Python server processes. The current frontend uses Plotly.js for browser-side interactive charts. The intended secured backend stack is:

- **Pandas** for validated tabular ingestion, grouping and aggregation.
- **NumPy** for numerical calculations and statistical summaries.
- **Plotly (Python)** for reusable chart specifications and analytical visualizations.
- **FastAPI** for authenticated analytics endpoints, or Dash if the analytics workspace is later hosted as a Python web application.
- **PostgreSQL / approved academy data store** for governed records, with role-based access and aggregated responses.

Phase 2/3 must connect this UI to authorized APIs and enforce administrator/mentor permissions server-side. Do not expose private student records, Apps Script deployment URLs, credentials or API secrets in the static frontend. The current preview does not authenticate users or contain live academy data. Do not import identifiable or sensitive student records into this preview.


## System architecture register

See [SYSTEM_MAP.md](./SYSTEM_MAP.md) for the permanent route map, navigation contract, KODARA Insights specification, backend/API boundaries, security and data governance, phased delivery plan, and change-control checklist. Update this document whenever architecture or feature status changes.
