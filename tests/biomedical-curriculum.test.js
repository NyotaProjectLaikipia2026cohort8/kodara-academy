const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const curriculum = JSON.parse(fs.readFileSync(path.join(root, "courses/biomedical-science-technology.json"), "utf8"));

assert.equal(curriculum.courseId, "egerton-bsc-biomedical-science-technology");
assert.match(curriculum.courseTitle, /Biomedical Science and Technology/);
assert.equal(curriculum.programmeDurationYears, 4);
assert.equal(curriculum.semesterMappingStatus, "UNVERIFIED_NOT_PUBLISHED_IN_SOURCE");
assert.equal(curriculum.individualUnitCreditFactors, null);
assert.equal(curriculum.creditFactorMinimumForGraduation, 164);
assert.equal(curriculum.mandatoryUniversityCommonCoreMinimumCreditFactors, 18.5);
assert.deepEqual(curriculum.years.map(y => y.year), [1, 2, 3, 4]);
assert.deepEqual(curriculum.years.map(y => y.units.length), [15, 16, 17, 15]);

const allUnits = curriculum.years.flatMap(y => y.units);
assert.equal(allUnits.length, 63);
assert.equal(new Set(allUnits).size, allUnits.length, "Unit titles should not be duplicated");
assert.equal(curriculum.contentStatus, "CURRICULUM_INDEX_ONLY_MATERIALS_PENDING_OWNER_UPLOAD_AND_REVIEW");

const catalogue = JSON.parse(fs.readFileSync(path.join(root, "courses/content-index.json"), "utf8"));
const biomedicalPage = fs.readFileSync(path.join(root, "biomedical.html"), "utf8");
const coursePage = fs.readFileSync(path.join(root, "course.html"), "utf8");
const yearData = biomedicalPage.slice(biomedicalPage.indexOf("const years="), biomedicalPage.indexOf("let activeYear"));
const pageCodes = [...yearData.matchAll(/"([A-Z0-9]+)","/g)].map(match => match[1]);

assert.equal(pageCodes.length, 63, "All 63 published programme units should be listed on the Biomedical page");
assert.equal(new Set(pageCodes).size, 63, "Biomedical page unit codes should be unique");
for (const code of pageCodes) {
  const item = catalogue.units["biomedical|" + code];
  assert.ok(item, "Missing learning catalogue entry for " + code);
  assert.ok(fs.existsSync(path.join(root, "courses", item.path)), "Missing learning file for " + code);
}
assert.ok(biomedicalPage.includes("Study notes ↗"));
assert.ok(!biomedicalPage.includes("Coming later"), "No Biomedical year should be blocked by a coming-later placeholder");
assert.ok(biomedicalPage.includes("KODARA internal reference IDs"), "Internal unit references must not be misrepresented as official Egerton codes");
assert.ok(coursePage.includes("KODARA reference ID"));

console.log("KODARA biomedical curriculum and four-year materials routing tests passed.");
