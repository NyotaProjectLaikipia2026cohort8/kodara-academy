# KODARA Assessment Question Bank — Server-Authoritative Contract

## Security rule

A browser must never submit a score or decide whether a learner passed. The browser receives questions and answer options only. The Apps Script backend loads the private answer key, validates the submitted answers, calculates the percentage, writes the attempt and updates progression.

The client API therefore uses:
- `getAssessment(unitCode, attemptType)` to request an authenticated assessment.
- `submitAssessment(unitCode, attemptType, assessmentVersion, answers)` to submit `[{questionId, answer}]`.

There is no trusted `score` field in the submission contract.

## Spreadsheet setup

After deploying the updated Apps Script version, run `bootstrap()` once from the Apps Script editor using an authorized project owner account. It creates the new `QuestionBank`, `AttemptAnswers` and `UnitPrerequisites` tabs if they do not exist. Do not expose the bootstrap action through the public Worker.

### UnitPrerequisites columns

| Column | Purpose |
|---|---|
| courseCode | `computer-science` or `biomedical-science-technology` |
| unitCode | KODARA internal unit reference ID |
| title | Unit title |
| year | Programme year |
| sequence | Unit order within that programme |
| prerequisiteUnitCode | Previous required unit reference; blank for the first unit |
| status | `DRAFT` or `PUBLISHED` |

Publish exactly one mapping row per unit. Assessment access checks the learner's active enrolment against this course code and checks the explicitly assigned prerequisite; it does not infer sequence across programmes.

### QuestionBank columns

| Column | Purpose |
|---|---|
| questionId | Stable unique question ID |
| unitCode | KODARA unit reference ID |
| assessmentVersion | Version label, e.g. `v1` |
| attemptType | `MAIN`, `SUPPLEMENTARY`, or `BOTH` |
| prompt | Question prompt |
| optionsJson | JSON array of option objects |
| correctAnswer | Private option ID used only by server grading |
| marks | Positive numeric mark allocation |
| status | `DRAFT` or `PUBLISHED` |
| explanation | Feedback shown after submission |
| createdAt | Creation timestamp |
| updatedAt | Last update timestamp |

Example `optionsJson`:

    [
      {"id":"A","label":"Option A"},
      {"id":"B","label":"Option B"},
      {"id":"C","label":"Option C"},
      {"id":"D","label":"Option D"}
    ]

The `correctAnswer` column must never be sent to the browser. Keep unpublished questions out of learner responses.

### AttemptAnswers columns

The server records the selected answer, whether it is correct, marks awarded, assessment version, learner ID and attempt ID. These records support review and reconciliation.

## Server behaviour

- Requires a valid learner session.
- Checks the unit exists and prerequisite progression is satisfied.
- Checks supplementary eligibility and prevents a passed unit from being reassessed.
- Pins a submission to the assessment version returned by `getAssessment`.
- Requires exactly one valid answer per published question.
- Calculates marks using the private answer key and server-side mark allocations.
- Uses a script lock while writing attempts and progression.
- Returns score and per-question feedback only after server grading.
- Rolls back the attempt/answer/progress writes if a later write in the transaction fails.

## Publication and academic review

Before setting questions to `PUBLISHED`, an authorized academic reviewer should verify the question, answer key, rationale, unit alignment, assessment version, marks and any relevant laboratory/clinical safety boundaries. The current repository contains the assessment engine and sheet contracts; it does not yet contain populated, reviewed `UnitPrerequisites` or a live `QuestionBank`. No learner should be told that formal assessment is available until both are loaded and tested.
