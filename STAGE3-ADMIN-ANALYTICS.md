# KODARA Stage 3 — Administrator analytics and registration integration

## Implemented
- Adopted the upgraded Apps Script source supplied for this stage, retaining gateway HMAC verification, PBKDF2-HMAC-SHA256 password hashing, Turnstile verification, student profiles and programme enrolments.
- Added the authenticated `adminAnalytics` action. It first validates the normal student session, then checks the exact account email against the server-side `KODARA_ADMIN_EMAILS` allowlist.
- Administrator output is aggregate-only: account totals, programme enrolments, curriculum progress by unit, assessment totals, average scores and pass rate. Student names, email addresses, phone numbers and individual records are not returned.
- Updated the Cloudflare Worker to sign every POST payload using HMAC-SHA256 with its existing `KODARA_GATEWAY_SECRET` binding. The signed envelope matches the Apps Script verifier's `timestamp + newline + payload` signing input.
- Added the administrator analytics panel and registration fields required by the upgraded Apps Script.
- Added a visible registration confirmation showing the generated student ID and selected programme after the backend returns success.

## Active Apps Script endpoint and gateway configuration

The active web-app endpoint supplied for this deployment is:

`https://script.google.com/macros/s/AKfycbwvGJ-kendn5TJ0SOUGaX39GVzKlLA8omH5R5yk62pjgUm107qe-R_Vev8Dh4pS-_Ot_A/exec`

Cloudflare Worker: `kodara-registration-gateway`

- Worker environment binding: `APPS_SCRIPT_URL` (plain text) — configured to the exact endpoint above.
- Worker secret binding: `KODARA_GATEWAY_SECRET` (secret text) — retained; secret value is not stored in this repository.
- Browser frontend calls the Worker URL, not Apps Script directly. This keeps the gateway signature and secret out of client-side code.

## Required Apps Script Script Properties
Set these in the Apps Script project (Project Settings → Script Properties):

| Property | Value |
|---|---|
| `KODARA_SPREADSHEET_ID` | Existing academy spreadsheet ID |
| `TURNSTILE_SECRET_KEY` | Existing Turnstile secret key |
| `TURNSTILE_EXPECTED_HOSTNAME` | `nyotaprojectlaikipia2026cohort8.github.io` |
| `KODARA_GATEWAY_SECRET` | Must exactly match the Cloudflare Worker secret binding `KODARA_GATEWAY_SECRET` |
| `KODARA_ADMIN_EMAILS` | Comma-separated exact email addresses of authorized administrators |

Do not put any secret value in GitHub source or frontend JavaScript.

## First administrator setup
1. Deploy the updated `Code.gs` as a new Apps Script web-app version, executing as the script owner and allowing access through the web app URL.
2. Ensure the spreadsheet has been bootstrapped so the `Enrolments` and `StudentProfiles` sheets exist.
3. Register the intended administrator through the normal student registration flow and sign in once.
4. Add that exact registered email address to `KODARA_ADMIN_EMAILS` in Script Properties. Multiple administrators can be comma-separated.
5. Open KODARA Insights and select **Programme analytics · Admin**. Non-allowlisted accounts should receive an authorization error and no aggregate data.

## Registration display behaviour
The form now sends the required pathway, programme, learning goal and consent fields. On a successful Apps Script response it displays the saved account ID and programme, then switches to sign-in. Account creation does not automatically create a session; the student must sign in separately.

## Deployment and verification boundary
The GitHub branch contains the updated source. Apps Script deployments are separate from GitHub commits: the uploaded source must be pasted/synced into the Apps Script editor and deployed as a new version before the live backend uses it. The Worker has been redeployed with HMAC signing. End-to-end registration and admin analytics are not declared production-verified until the Apps Script version and both matching secrets/properties are confirmed and a real authorized/unauthorized browser test is completed.
