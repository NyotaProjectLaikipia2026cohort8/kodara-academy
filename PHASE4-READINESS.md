# KODARA Phase 4 — Production Readiness Register

**Working branch:** `phase4/production-readiness`  
**Production branch:** `main` (not modified by this phase-4 work yet)  
**Readiness state:** In progress — integration and verification required.

## 1. Scope

Phase 4 consolidates the existing academy work, establishes a consistent learning-platform interface, verifies the four-year Biomedical Science & Technology learning library, and prepares a tested release candidate for `main`.

No university accreditation, Ministry approval, official admission, or authority to award a degree is implied by this repository.

## 2. Repository baseline verified

At the time of this audit:
- `main` is the GitHub Pages default branch.
- The 15-chapter learning-materials release was already merged through PR #4.
- The repository contains 77 Biomedical unit Markdown files distributed as Year 1: 29, Year 2: 16, Year 3: 17, Year 4: 15. Year 1 includes transcript-specific and catalogue mappings; these counts are files, not unique officially approved units.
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
| `feature/kodara-phase-1-academy-frontend` | PR #1 is open and conflicts with newer main/staging edits. Its unique architecture and demo analytics files were selectively copied for review; its stale page copies must not overwrite the current pages. |
| `feature/kodara-registration-pwa` | PR #2 is open and depends on the Phase 1 branch. Integrate its PWA assets selectively and test offline behaviour before release. |
| `feature/kodara-secure-registration` | PR #3 is open and depends on the PWA branch. Preserve the secure registration UI/gateway contract, but do not replace the newer academic-engine `Code.gs` with its older copy. |
| `feature/academic-engine-backend` | Contains the newer Apps Script backend, API client, assessment and Insights modules. Must be reconciled with the secure-registration branch before integration. |
| `feature/egerton-biomedical-course` | Curriculum JSON, implementation notes and tests require comparison against the already-published 110-entry content index before selecting unique changes. |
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

The staging branch now contains the shared visual stylesheet, PWA shell, registration UI, gateway source, academic-engine backend, authenticated Insights modules, curriculum register, source/provenance documents and automated tests. GitHub Actions passed both the academic-engine suite and PWA/registration smoke suite on commit `c8eecd6beaa13630eaf5c5e623c25669d07c47c7`. A further documentation-only source-register commit followed; checks should be rerun on the final staging head. Live registration/login/admin-authorization round-trip testing remains outstanding. The static analytics preview uses synthetic data and must never be represented as live student analytics. Biomedical content still requires a unit-by-unit substantive review because sampled Year 3 and Year 4 chapter bodies repeat generic templates.
