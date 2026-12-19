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
assert.equal(curriculum.contentStatus, "KODARA_SUPPLEMENTARY_DRAFT_MATERIALS_AVAILABLE_FOR_ALL_63_CATALOGUE_UNITS_REVIEW_REQUIRED");

const catalogue = JSON.parse(fs.readFileSync(path.join(root, "courses/content-index.json"), "utf8"));
const biomedicalPage = fs.readFileSync(path.join(root, "biomedical.html"), "utf8");
const coursePage = fs.readFileSync(path.join(root, "course.html"), "utf8");
const yearData = biomedicalPage.slice(biomedicalPage.indexOf("const years="), biomedicalPage.indexOf("let activeYear"));
const pageUnits = [...yearData.matchAll(/"([A-Z0-9]+)","([^"]+)"/g)].map(match => ({code:match[1],title:match[2]}));
const pageCodes = pageUnits.map(unit => unit.code);

assert.equal(pageCodes.length, 63, "All 63 published programme units should be listed on the Biomedical page");
assert.equal(new Set(pageCodes).size, 63, "Biomedical page unit codes should be unique");
for (const code of pageCodes) {
  const item = catalogue.units["biomedical|" + code];
  assert.ok(item, "Missing learning catalogue entry for " + code);
  const filePath = path.join(root, "courses", item.path);
  assert.ok(fs.existsSync(filePath), "Missing learning file for " + code);
  const unit = pageUnits.find(entry => entry.code === code);
  assert.equal(item.title, unit.title, "Catalogue title mismatch for " + code);
  const markdown = fs.readFileSync(filePath, "utf8");
  const chapterCount = markdown.split("\n").filter(line => line.startsWith("## Chapter ")).length;
  assert.equal(chapterCount, 15, "Every Biomedical unit must contain 15 chapters: " + code);
}
assert.ok(biomedicalPage.includes("Study notes ↗"));
assert.ok(!biomedicalPage.includes("Coming later"), "No Biomedical year should be blocked by a coming-later placeholder");
assert.ok(biomedicalPage.includes("KODARA internal reference IDs"), "Internal unit references must not be misrepresented as official Egerton codes");
assert.ok(coursePage.includes("KODARA reference ID"));

console.log("KODARA biomedical curriculum and four-year materials routing tests passed.");
