# KODARA Academy

A Gen-Z-friendly Computer Science learning portal prototype, built as a standalone GitHub Pages site.

## Current status

This repository contains the first frontend foundation:
- Responsive academy dashboard and navigation
- Original Three.js 3D guardian companion concept (not Marvel/Black Panther assets)
- Curriculum catalogue populated with the unit codes and titles transcribed in the project brief
- Semester filters clearly marked as provisional pending verification against the official programme structure
- Local preview quiz rewards and progress counters
- Mentor chat interface with image/video/audio/PDF attachment selection UI

## Important preview limitations

The Google Apps Script backend is **not connected yet**. Registration, authentication, synced progress, real coin validation, assignment delivery, and mentor messaging are not live. The current chat explicitly warns that messages and attachments are not sent. Preview counters are stored only in the browser's local storage and must never be treated as authoritative rewards.

Before launch:
1. Verify every unit code/title and its year/semester against the official Machakos University curriculum.
2. Build and deploy a dedicated Apps Script API with server-side validation and access controls.
3. Store media in a private Drive folder and keep only metadata/IDs in Sheets.
4. Add Turnstile verification, upload limits, MIME validation, and mentor/student authorization.
5. Replace preview quiz logic with server-graded quizzes; award coins only once per verified completion.
6. Add student registration, login/session handling, mentor moderation, privacy notice, and data retention policy.

## Deploy with GitHub Pages

1. Open repository **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch `main` and folder `/ (root)`, then Save.
4. Wait for the Pages deployment. The public site should be at:
   https://nyotaprojectlaikipia2026cohort8.github.io/kodara-academy/

The GitHub Pages URL becomes available only after Pages is enabled and the deployment succeeds.

## Tech

- HTML/CSS/vanilla JavaScript
- Three.js loaded as an ES module from jsDelivr
- Google Fonts (Space Grotesk, DM Sans)
- Planned backend: Google Apps Script + Google Sheets + private Google Drive storage
