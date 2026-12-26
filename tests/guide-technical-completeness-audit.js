const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const sourcePath = path.join(__dirname, "..", "exercise-guides.js");
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(sourcePath, "utf8"), context, { filename: sourcePath });
const guides = context.window.MC48_EXERCISE_GUIDES;

function fail(message) {
  console.error("FAIL:", message);
  process.exitCode = 1;
}
function present(value) {
  return typeof value === "string" && value.trim().length > 0;
}
if (!Array.isArray(guides)) {
  fail("El catálogo MC48_EXERCISE_GUIDES no es un arreglo.");
  process.exit(1);
}

const ids = guides.map(x => x && x.id);
const names = guides.map(x => x && x.name);
const normalizedNames = names.map(x => present(x)
  ? x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
  : "");
const uniqueCount = values => new Set(values).size;
const fields = ["steps", "commonErrors", "safetyNotes", "image", "imageAlt"];
const coverage = Object.fromEntries(fields.map(field => [field, guides.filter(g => present(g[field])).length]));
const reviewStatuses = {};
for (const guide of guides) {
  const status = guide && guide.clinicalReview && guide.clinicalReview.status;
  const key = present(status) ? status : "(ausente)";
  reviewStatuses[key] = (reviewStatuses[key] || 0) + 1;
}
const reviewed = guides.filter(g =>
  g && g.clinicalReview &&
  g.clinicalReview.status === "Aprobada" &&
  present(g.clinicalReview.reviewer) &&
  present(g.clinicalReview.reviewDate)
).length;
const report = {
  result: "PENDING-DATA-INVENTORY",
  auditType: "33-guide-technical-completeness",
  catalogEntries: guides.length,
  uniqueIds: uniqueCount(ids),
  uniqueNormalizedNames: uniqueCount(normalizedNames),
  missingIdentity: guides.filter(g => !g || !present(g.id) || !present(g.name) || !present(g.category)).length,
  fieldCoverage: coverage,
  completeClinicalReviews: reviewed,
  clinicalReviewStatuses: reviewStatuses,
  perGuide: guides.map(g => ({
    id: g.id,
    name: g.name,
    category: g.category,
    missingFields: fields.filter(field => !present(g[field])),
    clinicalStatus: g.clinicalReview && g.clinicalReview.status || "(ausente)",
    reviewerRecorded: !!(g.clinicalReview && present(g.clinicalReview.reviewer)),
    reviewDateRecorded: !!(g.clinicalReview && present(g.clinicalReview.reviewDate)),
    status: g.status || "(ausente)"
  }))
};

console.log(JSON.stringify(report, null, 2));
if (guides.length !== 33) fail(`Se esperaban 33 fichas; se encontraron ${guides.length}.`);
if (uniqueCount(ids) !== guides.length) fail("Hay IDs duplicados.");
if (uniqueCount(normalizedNames) !== guides.length) fail("Hay nombres normalizados duplicados.");
if (report.missingIdentity !== 0) fail("Hay fichas sin ID, nombre o categoría.");
if (guides.some(g => !g.clinicalReview || !present(g.clinicalReview.status))) {
  fail("Hay fichas sin estado de revisión clínica.");
}
if (guides.some(g => !present(g.status))) fail("Hay fichas sin estado general.");
if (process.exitCode) process.exit(process.exitCode);
console.log("PASS: estructura e identidad del catálogo válidas; cobertura técnica informada sin inventar datos.");
