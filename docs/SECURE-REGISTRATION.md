# KODARA secure registration gateway

## Request flow
Browser form -> Cloudflare Worker `POST /api/register` -> HMAC-signed envelope -> Google Apps Script -> Turnstile verification -> Students + StudentProfiles + Enrolments sheets.

The browser never receives the Apps Script deployment URL or the gateway signing secret. The Turnstile site key is public and belongs in `assets/kodara-config.js`; the secret key stays in Apps Script Script Properties.

## Cloudflare Worker bindings
A dedicated Worker has been created and enabled at `https://kodara-registration-gateway.samterrencekabatha.workers.dev`. The KODARA form configuration points to this URL. The Apps Script URL is already bound privately as `APPS_SCRIPT_URL`.

Configure this remaining Worker secret:
- `APPS_SCRIPT_URL`: the verified KODARA Apps Script deployment URL ending in `/exec` (secret).
- `KODARA_GATEWAY_SECRET`: a newly generated random secret of at least 32 bytes (secret).

Set the exact same `KODARA_GATEWAY_SECRET` as an Apps Script Script Property. Do not commit it or paste it into frontend files.

## Apps Script setup
1. Use the dedicated KODARA spreadsheet and the existing Apps Script project; do not point this at either of the other academy/restaurant projects.
2. Add Script Properties `KODARA_SPREADSHEET_ID`, `TURNSTILE_SECRET_KEY`, `TURNSTILE_EXPECTED_HOSTNAME`, and `KODARA_GATEWAY_SECRET`.
3. Deploy the updated Apps Script as a web app, executing as the owner and allowing the Worker to reach it.
4. Run the `bootstrap` action through a signed administrative setup call, or run `bootstrap()` from the Apps Script editor once, to create the new `StudentProfiles` and `Enrolments` sheets without rewriting existing headers.
5. Configure the Worker with the deployed `/exec` URL and the same gateway secret. Restrict allowed origins in the Worker to the actual KODARA GitHub Pages origin.

## Frontend setup
Set `registrationApiBaseUrl` in `assets/kodara-config.js` to the deployed Worker base URL (no trailing slash), and set `turnstileSiteKey` to the public Turnstile site key for the KODARA hostname. Neither value is a secret.

## Registration contract
`POST {registrationApiBaseUrl}/api/register`

```json
{
  "action": "register",
  "fullName": "Learner Name",
  "email": "learner@example.com",
  "phone": "+254700000000",
  "password": "a-long-user-chosen-password",
  "learnerType": "second-career",
  "courseCodes": ["computer-science", "biomedical-science-technology"],
  "learningGoal": "Build skills across both fields",
  "turnstileToken": "single-use-turnstile-token"
}
```

Allowed learner types: `first-career`, `second-career`, `professional-development`, `personal-learning`.
Allowed course codes: `computer-science`, `biomedical-science-technology`. Selecting both requires `second-career` or `professional-development`.

## Data writes
- Existing `Students` schema is unchanged; new passwords use salted PBKDF2-HMAC-SHA256 (100,000 iterations); legacy salted SHA-256 hashes remain verifiable for existing accounts.
- `StudentProfiles` stores phone, learner type, learning goal, consent version, and consent timestamp.
- `Enrolments` stores one row per selected course.
- A script lock prevents concurrent duplicate-email registrations. If any write fails, rows written by that registration are rolled back.
- Duplicate email is rejected. Password minimum is 12 characters.
- Account status is `ACTIVE`; registration does not yet create a login session.

## Security notes
- The Worker signs the exact raw JSON payload with HMAC-SHA256 and a timestamp. Apps Script rejects missing, invalid, or older-than-five-minute signatures.
- Turnstile is verified server-side by Apps Script. Client-side checks are not trusted.
- Do not enable direct browser access to Apps Script. All public API actions must use the gateway envelope.
- Add Cloudflare rate limiting to `/api/register` before public launch. Turnstile is required but is not a substitute for rate limiting.
- Do not use real learner data until the deployment, secrets, Turnstile hostname, duplicate-email behavior, and sheet writes have been tested end to end.

## Current deployment state
Source code only. Worker deployment, Apps Script deployment, secrets, and public Turnstile site key are intentionally not guessed or changed by this commit.
