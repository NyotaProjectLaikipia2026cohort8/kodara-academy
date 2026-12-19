const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const curriculumPath = path.join(__dirname, "..", "courses", "biomedical-science-technology.json");
const curriculum = JSON.parse(fs.readFileSync(curriculumPath, "utf8"));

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

console.log("KODARA biomedical curriculum data tests passed.");
