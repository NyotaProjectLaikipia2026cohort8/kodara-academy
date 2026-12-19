const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const code = fs.readFileSync(path.join(root, "Code.gs"), "utf8");
const client = fs.readFileSync(path.join(root, "api-client.js"), "utf8");
const worker = fs.readFileSync(path.join(root, "cloudflare/registration-worker.js"), "utf8");
const start = code.indexOf("function submitAssessment(b){");
const end = code.indexOf("function myProgress(b){", start);
assert.ok(start >= 0 && end > start, "Server assessment handler must exist");
const handler = code.slice(start, end);

assert.ok(code.includes('QuestionBank:['), "Server question bank sheet must be defined");
assert.ok(code.includes('AttemptAnswers:['), "Attempt answer audit sheet must be defined");
assert.ok(code.includes('UnitPrerequisites:[') && code.includes("You are not actively enrolled"), "Assessment access must be scoped to published programme mapping and active enrolment");
assert.ok(code.includes('case"getAssessment"'), "Authenticated question retrieval action must be routed");
assert.ok(handler.includes("b.answers"), "Server must receive submitted answers");
assert.ok(handler.includes("String(r[6])"), "Server must compare against the private answer key");
assert.ok(!/b\.score|Number\(b\.score\)/.test(handler), "Server must never trust a browser-supplied score");
assert.ok(handler.includes("assessmentVersion"), "Assessment version must be checked on submission");
assert.ok(handler.includes("LockService.getScriptLock"), "Progression writes must be serialized");
assert.ok(client.includes("async function getAssessment("));
assert.ok(client.includes("assessmentVersion,answers"));
assert.ok(!client.includes("attemptType,score"), "API client must not send a browser-calculated score");
assert.ok(worker.includes('"getAssessment"'), "Gateway must allow authenticated assessment retrieval");

console.log("KODARA server-authoritative assessment contract tests passed.");
