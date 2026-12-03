# KODARA Biomedical Science and Technology — Implementation Plan

## 1. Course identity and source boundary

- KODARA course ID: `egerton-bsc-biomedical-science-technology`
- Display title: **BSc Biomedical Science and Technology**
- Institutional curriculum reference: **Egerton University**
- This is a KODARA learning platform referencing a published programme outline. It is not an Egerton University-operated LMS, does not imply a partnership or endorsement, and does not issue an Egerton award.
- Do not label this course Biomedical Engineering.
- The official published outline lists units by year, but does not establish semester placement or individual unit credit factors. Keep both unset until verified from authorised current documents.
- Egerton's programme page states a minimum of 164 credit factors for graduation, including at least 18.5 credit factors of mandatory University Common Core Courses. KODARA must not calculate institutional graduation eligibility from the unit-title list alone.

## 2. Repository and isolation

Implementation branch: `feature/egerton-biomedical-course`

Keep the existing Computer Science implementation intact. Biomedical-specific course data and service configuration must use the biomedical course ID. Shared UI components may be reused, but all records must be partitioned by course ID and independently authorised.

Recommended structure:
- `courses/biomedical-science-technology.json` — published year/unit index and provenance.
- `docs/BIOMEDICAL_IMPLEMENTATION_PLAN.md` — this plan.
- `docs/MATERIALS_IMPORT_AND_REVIEW.md` — upload, rights, review and publishing workflow.
- `src/config/course-registry.js` — shared course registry, with no Apps Script deployment URLs.
- `src/services/course-api.js` — Worker gateway client, course-scoped requests.
- `src/features/materials/` — upload queue, metadata, review status and version history.

## 3. Shared student experience

Use the existing KODARA visual system and NYOTA companion, with biomedical-specific language and learning paths:
- Course overview and four-year curriculum explorer.
- Unit pages with learning outcomes, materials, practical activities, glossary and references.
- Quizzes, formative checks, main assessments and supplementary assessments.
- Assignment submission and mentor feedback.
- Progress dashboard, prerequisite locks and assessment history.
- Course-specific discussion/chat.
- XP/K-Coins as engagement rewards only; never substitute rewards for academic marks.
- Course-specific completion record, clearly branded as a KODARA certificate of completion unless formal approvals permit another claim.

## 4. Academic data model

Every academic record must carry `courseId`, `studentId`, timestamps and a stable record ID where applicable.

Required logical entities:
- Courses, Years, Units, UnitVersions
- Students, Sessions, Enrolments, Roles
- LearningMaterials, MaterialVersions, MaterialReviews
- Assessments, Questions, Attempts, AttemptAnswers
- Assignments, Submissions, Feedback
- Progress, PrerequisiteRules
- Messages, CoinTransactions, Certificates
- AuditEvents

Never trust a browser-supplied score, role, course ID, student ID or progression state. Derive identity from the authenticated session and calculate marks and unlock decisions on the server.

## 5. Progression and assessments

KODARA's proposed default is a 50% pass threshold, configurable by course administrators. This is a KODARA platform rule, not Egerton's official grading policy.

- A unit remains locked until its prerequisite unit is recorded as PASSED.
- A failed main examination creates a supplementary requirement.
- A failed supplementary examination sets the unit to REPEAT_REQUIRED.
- A student cannot bypass a failed prerequisite by editing browser state or calling an endpoint directly.
- Keep formative quiz results distinct from formal assessment results.
- Record assessment version, marking scheme version, attempt number, marks, maximum marks, percentage, reviewer and timestamps.
- Allow authorised academic administrators to configure a different approved rule set without changing source code.

## 6. Materials upload and review

Owner uploads only materials they are authorised to share. For each file capture:
- course ID, year, unit ID and material type
- title, description, original filename, MIME type, file size and checksum
- source/creator, source institution (if applicable), acquisition date
- permission/licence basis and any redistribution restrictions
- uploader, reviewer, review decision, notes and version
- status: DRAFT_UPLOAD, RIGHTS_CHECK, ACADEMIC_REVIEW, APPROVED, PUBLISHED, REJECTED, ARCHIVED

Files remain private and unpublished until both rights and academic review are complete. Do not scrape restricted LMS content or request lecturer/student credentials. Preserve original lecturer material as a source attachment; create separately labelled KODARA-authored explanations and exercises. Do not copy textbooks or third-party question banks without permission/licensing.

## 7. Backend and security

Use the dedicated biomedical Apps Script project and spreadsheet as the data store, separate from the Computer Science backend. The supplied `/exec` URL is not sufficient to edit or redeploy that Apps Script project; editor access or its source files are required.

Recommended request path:
Browser → Cloudflare Worker → Biomedical Apps Script backend.

- Keep Apps Script URLs and secrets out of frontend JavaScript.
- Route by an allow-listed course key, never an arbitrary client-supplied URL.
- Validate session, role, course membership, payload schema, file metadata and request size server-side.
- Use Turnstile for public registration and other exposed abuse-prone actions.
- Add rate limits, request IDs, structured redacted logs, audit events and replay protection.
- Use private Drive storage with access checks; never publish uploaded files by default.
- Apply least privilege to student, mentor, reviewer and administrator roles.
- Do not log passwords, tokens, Turnstile secrets, API keys or full sensitive biomedical/personal data.

## 8. Biomedical safety and academic integrity

Educational content must not be presented as patient-specific diagnosis or treatment advice. Practical activities must distinguish simulated exercises from supervised laboratory procedures. Include biosafety, ethics, privacy, waste handling and institutional supervision requirements where relevant. Do not instruct students to perform hazardous procedures outside an authorised laboratory.

## 9. Delivery phases and acceptance gates

1. **Course registry and curriculum index** — confirm all four year lists and provenance; no invented semester mappings.
2. **Backend isolation** — verify the biomedical database and Worker route cannot read or write Computer Science records.
3. **Materials import** — private upload, metadata, rights review, academic review, versioning and publish controls.
4. **Learning content** — build one unit at a time from approved materials; review before publication.
5. **Assessments and progression** — server-side scoring, attempt history, supplementary/repeat states and prerequisite enforcement.
6. **Mentor operations** — assignment review, feedback, messages and role controls.
7. **QA and deployment** — security tests, access-control tests, backup/restore, mobile checks and end-to-end tests before production release.

Do not merge this branch into `main` until the tests and owner review are complete.
