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
