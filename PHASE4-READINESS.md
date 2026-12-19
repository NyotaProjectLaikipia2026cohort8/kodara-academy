# KODARA Phase 4 — Production Readiness Register

**Working branch:** `phase4/production-readiness`  
**Production branch:** `main` (not modified by this phase-4 work yet)  
**Integration PR:** [#5 — Phase 4: KODARA production-readiness integration](https://github.com/NyotaProjectLaikipia2026cohort8/kodara-academy/pull/5) (Draft)  
**Readiness state:** In progress — integration and verification required.

## 1. Scope

Phase 4 consolidates the existing academy work, establishes a consistent learning-platform interface, verifies the four-year Biomedical Science & Technology learning library, and prepares a tested release candidate for `main`.

No university accreditation, Ministry approval, official admission, or authority to award a degree is implied by this repository.

## 2. Repository baseline verified

At the time of this audit:
- `main` is the GitHub Pages default branch.
- The 15-chapter learning-materials release was already merged through PR #4. All 63 programme-outline Biomedical units now have a working link from the four-year catalogue to the shared course reader.
- The repository contains 77 Biomedical unit Markdown files distributed as Year 1: 29, Year 2: 16, Year 3: 17, Year 4: 15. The public programme outline register lists 63 units (15, 16, 17, 15). The additional Year 1 files are transcript/legacy mappings; these counts are files, not unique officially approved units.
- `courses/content-index.json` declares 110 catalogue mappings (47 Computer Science and 63 Biomedical) with a 15-chapter supplementary-draft status.
- The main site previously used page-level inline styles; it had no shared external stylesheet.

## 3. Phase 4 design system

Added `assets/css/kodara-design-system.css` to this staging branch and linked it to:
- `index.html`
- `biomedical.html`
- `course.html`
- `analytics.html`

Design direction: an original KODARA interface informed by enterprise e-learning usability patterns (clear information hierarchy, predictable navigation, search-ready layouts, learner progress, whitespace, accessible controls and responsive cards). It uses IBM Plex Sans typography with KODARA green, ivory and restrained gold. This is not IBM branding, a copy of IBM SkillsBuild, or an IBM-endorsed implementation.

## 4. Academic content quality gate

The presence of 15 chapter headings is not sufficient to pass the content gate. Sampled Year 3 and Year 4 files contain repeated generic teaching-note and activity structures. The remaining work is to ensure each unit has:
- Unit-specific learning outcomes and prerequisite knowledge.
- Accurate, topic-specific teaching notes and terminology.
- Relevant labelled diagrams, pathways, tables or conceptual models.
- Worked examples with explained reasoning.
- Applied biomedical or laboratory-science cases with appropriate safety boundaries.
- Formative questions with answer rationales and revision guidance.
- Traceable references and an academic-review status.

Source hierarchy:
1. Current Egerton University-approved programme and unit documents for Egerton code/title/semester/credit/assessment facts.
2. The supplied Egerton Year 1 masterpack for the Year 1 topics it actually covers.
3. The supplied Oxford Years 3–4 guide as comparative enrichment only. It describes distinct Oxford Biomedical Sciences and Biomedical Engineering pathways and must not be presented as Egerton's curriculum.

Until verified, unit allocations, credit factors, practical requirements and assessment rules must remain explicitly provisional.

## 5. Feature-branch integration register

| Branch | Current disposition |
|---|---|
| `feature/kodara-complete-learning-materials` | Already merged to `main` through PR #4. Do not merge again. |
| `feature/kodara-phase-1-academy-frontend` | PR #1 closed as superseded by PR #5. Unique `SYSTEM_MAP.md` and synthetic-data `analytics.html` were copied; current page versions were retained. |
| `feature/kodara-registration-pwa` | PR #2 closed as superseded by PR #5. Its final PWA shell/assets were imported from the descendant secure-registration branch; offline smoke checks pass. |
| `feature/kodara-secure-registration` | PR #3 closed as superseded by PR #5. Registration UI, config, worker, docs and smoke tests were imported; its older `Code.gs` was superseded by the academic-engine version. |
| `feature/academic-engine-backend` | Its `Code.gs`, API client, assessment engine, Insights modules, tests and delivery docs are now in staging. Gateway source was updated to support both `/api` and `/api/register`. |
| `feature/egerton-biomedical-course` | Its 63-unit year-by-year curriculum register, source/implementation docs and curriculum tests are now in staging. Semester and individual credit mappings remain unverified. |
| `feature/egerton-year1-learning-content` | Earlier Year 1 content branch; its learning material has been superseded by the merged 15-chapter release. Do not overwrite the expanded Year 1 library with the older branch. |

The final release should be a single reviewed PR from this staging branch to `main`. Do not force-push or bypass failing checks to make branches appear integrated. Useful files from the Phase 1, PWA, secure-registration, academic-engine and biomedical-course branches have now been selectively copied into this staging branch. The older Year 1 branch is treated as superseded by the already-merged complete-learning-materials release.

## 6. Release gates

- [ ] All useful branch changes reconciled; superseded branches documented.
- [ ] Registration → login → session → progress round-trip verified against the live gateway.
- [ ] Admin analytics authorization verified with an allowlisted account and a denied non-admin account.
- [ ] No Apps Script deployment URL or gateway signing secret exposed in browser files.
- [ ] PWA install, offline shell, cache update and registration network-failure behaviour tested.
- [ ] Unit reader links and all 110 catalogue mappings resolve.
- [ ] Biomedical Year 1–4 content passes the substantive quality review, not merely a heading count.
- [ ] Keyboard navigation, visible focus, mobile layout, reduced motion and contrast reviewed.
- [ ] GitHub Actions pass on the release candidate.
- [ ] GitHub Pages deployment and live smoke tests pass after merge.

## 7. Current limitation

The staging branch now contains the shared visual stylesheet, PWA shell, registration UI, gateway source, academic-engine backend, authenticated Insights modules, curriculum register, source/provenance documents and automated tests. The Cloudflare Worker was updated in place with backward-compatible `/api/register` support and the authenticated `getAssessment` action; the existing Apps Script URL and secret bindings were verified and retained. PRs #1–#3 were closed as superseded by draft PR #5; `main` remains unchanged. GitHub Actions passed both the academic-engine suite and PWA/registration smoke suite on commit `c8eecd6beaa13630eaf5c5e623c25669d07c47c7`. Subsequent gateway, routing and PWA-cache changes are covered by the latest CI runs; final checks must pass on the latest staging head before the release PR. Live registration/login/admin-authorization round-trip testing remains outstanding because the updated Apps Script source still needs a new web-app deployment and one-time `bootstrap()` run. The new assessment sheets and unit prerequisite map also need population/review before assessments can be enabled. The static analytics preview uses synthetic data and must never be represented as live student analytics. Biomedical content still requires a unit-by-unit substantive review because sampled Year 3 and Year 4 chapter bodies repeat generic templates. The Year 2 provisional transcript and the public programme outline differ; KODARA reference IDs remain explicitly separate from official Egerton unit codes.
