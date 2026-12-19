# KODARA Materials Import and Review Workflow

## Purpose

Provide a private, traceable process for importing owner-authorised course resources into KODARA. Uploading a file does not automatically authorise publication.

## Roles

- **Owner/uploader:** uploads resources and supplies source/permission details.
- **Rights reviewer:** checks ownership, licence or permission and permitted uses.
- **Academic reviewer:** checks accuracy, curriculum alignment, safety and suitability.
- **Publisher/admin:** publishes only resources approved by both review tracks.
- **Student:** reads published resources only for their enrolled course and permitted units.

A single person may hold multiple roles, but the system must record each decision and the acting account.

## Import states

`DRAFT_UPLOAD` → `RIGHTS_CHECK` → `ACADEMIC_REVIEW` → `APPROVED` → `PUBLISHED`

Alternative terminal/holding states: `REJECTED`, `NEEDS_CHANGES`, `ARCHIVED`.

No student-facing route may serve files in draft, review, rejected or archived states.

## Required metadata

`materialId`, `courseId`, `year`, `unitId`, `title`, `description`, `materialType`, `originalFilename`, `mimeType`, `byteSize`, `sha256`, `sourceName`, `creator`, `permissionBasis`, `permissionNotes`, `uploaderId`, `uploadedAt`, `reviewStatus`, `reviewerId`, `reviewedAt`, `reviewNotes`, `version`, `storageObjectId`.

Never collect LMS passwords, session cookies, access tokens or other credentials.

## Rights checks

Accept only content the uploader is authorised to share. Record whether the material is:
- owner-created/original;
- openly licensed (record the exact licence and attribution requirements);
- shared with explicit permission (record who granted permission, scope and date);
- restricted to private reference and not publishable;
- rights status unknown (hold from publication).

Do not assume that access through a lecturer, employee, WhatsApp group or university LMS permits redistribution. When uncertain, retain as unpublished pending written permission or replace it with independently authored KODARA material.

## Academic checks

Check:
- correct course, year and unit mapping;
- alignment with approved learning outcomes;
- terminology and source fidelity;
- legibility, completeness and current version;
- citations and references;
- answer keys and marking schemes;
- biomedical safety, ethics, privacy and clinical disclaimers where relevant.

## Security and storage

- Upload to private storage, not a public bucket/folder.
- Verify file type from content, not filename alone.
- Set file-size and allowed-type limits.
- Scan files where a malware-scanning service is available.
- Generate checksums and retain immutable version history.
- Serve files only after authenticated course/unit authorisation.
- Log upload, review, publication, replacement and deletion events.
- Back up metadata and storage references; test restoration.

## Student-facing presentation

Display source, creator, licence/permission attribution, version and last-reviewed date where appropriate. Clearly label content as lecturer-provided, open educational resource, or KODARA-authored. Do not imply Egerton endorsement or KODARA accreditation.
