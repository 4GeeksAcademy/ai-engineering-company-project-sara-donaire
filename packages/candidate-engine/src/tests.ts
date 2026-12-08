import assert from "node:assert/strict";
import { test } from "node:test";
import { sampleCandidates, sampleProcesses, sampleVacancy } from "./data/sampleData";
import type { Candidate } from "./types/models";
import {
  filterCandidatesByAvailability,
  filterCandidatesBySeniority,
  filterCandidatesBySkills,
  sortCandidatesByExperience,
  sortCandidatesBySalary,
} from "./utils/collections";
import {
  binarySearchCandidateBySalary,
  findCandidateByEmail,
  findCandidateById,
} from "./utils/search";
import {
  calculateAverageSalary,
  calculateCandidateScore,
  calculateVacancyFillRate,
  countCandidatesByStatus,
  findTopSkills,
  groupCandidatesBySeniority,
  rankCandidatesForVacancy,
  scoreExperience,
  scoreSalary,
  scoreSeniority,
  scoreSkills,
} from "./utils/transformations";
import { isValidEmail, validateCandidate, validateVacancy } from "./utils/validations";

const [maria, juan, carolina] = sampleCandidates;

test("filterCandidatesBySkills requires all skills, case-insensitive", () => {
  assert.deepEqual(filterCandidatesBySkills(sampleCandidates, ["typescript", "NODE.JS"]), [maria, carolina]);
  assert.deepEqual(filterCandidatesBySkills([], ["React"]), []);
});

test("filterCandidatesBySeniority and filterCandidatesByAvailability", () => {
  assert.deepEqual(filterCandidatesBySeniority(sampleCandidates, "Senior"), [carolina]);
  assert.deepEqual(filterCandidatesBySeniority(sampleCandidates, "Lead"), []);
  assert.deepEqual(filterCandidatesByAvailability(sampleCandidates, ["Immediate", "2 weeks"]), [juan, carolina]);
  assert.deepEqual(filterCandidatesByAvailability(sampleCandidates, []), []);
});

test("sort functions do not mutate the original array", () => {
  const original: Candidate[] = [...sampleCandidates];
  assert.deepEqual(sortCandidatesBySalary(sampleCandidates, "asc"), [juan, maria, carolina]);
  assert.deepEqual(sortCandidatesBySalary(sampleCandidates, "desc"), [carolina, maria, juan]);
  assert.deepEqual(sortCandidatesByExperience(sampleCandidates, "asc"), [juan, maria, carolina]);
  assert.deepEqual(sortCandidatesByExperience(sampleCandidates, "desc"), [carolina, maria, juan]);
  assert.deepEqual(sampleCandidates, original);
});

test("linear searches return the candidate or null", () => {
  assert.equal(findCandidateById(sampleCandidates, "C-2024-0452"), juan);
  assert.equal(findCandidateById(sampleCandidates, "missing"), null);
  assert.equal(findCandidateById([], "C-2024-0452"), null);
  assert.equal(findCandidateByEmail(sampleCandidates, "Carolina.Silva@Email.com"), carolina);
  assert.equal(findCandidateByEmail(sampleCandidates, "nobody@email.com"), null);
});

test("binarySearchCandidateBySalary returns the index or -1", () => {
  const sorted: Candidate[] = sortCandidatesBySalary(sampleCandidates, "asc");
  assert.equal(binarySearchCandidateBySalary(sorted, 2800), 0);
  assert.equal(binarySearchCandidateBySalary(sorted, 4200), 1);
  assert.equal(binarySearchCandidateBySalary(sorted, 6500), 2);
  assert.equal(binarySearchCandidateBySalary(sorted, 5000), -1);
  assert.equal(binarySearchCandidateBySalary([], 5000), -1);
});

test("score blocks follow the briefing rules", () => {
  assert.equal(scoreSkills(maria, sampleVacancy), 40);
  assert.equal(scoreSkills(juan, sampleVacancy), 0);
  assert.equal(scoreSkills(carolina, sampleVacancy), 40);
  assert.equal(scoreExperience(juan, sampleVacancy), 10);
  assert.equal(scoreExperience({ ...juan, yearsOfExperience: 1 }, sampleVacancy), 0);
  assert.equal(scoreSeniority(maria, sampleVacancy), 7);
  assert.equal(scoreSeniority(juan, sampleVacancy), 0);
  assert.equal(scoreSalary({ ...carolina, expectedSalary: 8400 }, sampleVacancy), 5);
  assert.equal(scoreSalary({ ...carolina, expectedSalary: 8401 }, sampleVacancy), 0);
});

test("calculateCandidateScore and rankCandidatesForVacancy", () => {
  assert.equal(calculateCandidateScore(maria, sampleVacancy), 92);
  assert.equal(calculateCandidateScore(juan, sampleVacancy), 20);
  assert.equal(calculateCandidateScore(carolina, sampleVacancy), 100);
  const ranking = rankCandidatesForVacancy(sampleCandidates, sampleVacancy);
  assert.deepEqual(ranking.map((entry) => entry.candidate.id), ["C-2024-0453", "C-2024-0451", "C-2024-0452"]);
  assert.deepEqual(rankCandidatesForVacancy([], sampleVacancy), []);
});

test("groupCandidatesBySeniority includes every level", () => {
  const groups = groupCandidatesBySeniority(sampleCandidates);
  assert.deepEqual(groups.Senior, [carolina]);
  assert.deepEqual(groups.Lead, []);
  assert.deepEqual(Object.keys(groups), ["Junior", "Semi-Senior", "Senior", "Lead", "Executive"]);
});

test("reports: counts, average, top skills, fill rate", () => {
  assert.deepEqual(countCandidatesByStatus(sampleCandidates), { Active: 3, "In process": 0, Hired: 0, Inactive: 0 });
  assert.equal(calculateAverageSalary(sampleCandidates), 4500);
  assert.equal(calculateAverageSalary([]), 0);
  assert.deepEqual(findTopSkills(sampleCandidates, 2), [
    { skill: "Node.js", count: 2 },
    { skill: "PostgreSQL", count: 2 },
  ]);
  assert.deepEqual(findTopSkills([], 3), []);
  assert.equal(calculateVacancyFillRate(sampleProcesses), 33.33);
  assert.equal(calculateVacancyFillRate([]), 0);
});

test("validations", () => {
  assert.deepEqual(validateCandidate(maria), { valid: true, errors: [] });
  const invalid = validateCandidate({ ...maria, yearsOfExperience: -1, expectedSalary: 0, skills: [], email: "x", phone: " " });
  assert.equal(invalid.valid, false);
  assert.equal(invalid.errors.length, 5);
  assert.equal(validateCandidate(null).valid, false);
  assert.deepEqual(validateVacancy(sampleVacancy), { valid: true, errors: [] });
  assert.equal(validateVacancy({ ...sampleVacancy, requiredSkills: [], maxYearsExperience: 1, salaryRangeMax: 100 }).errors.length, 3);
  assert.equal(isValidEmail("ana@nexova.com"), true);
  assert.equal(isValidEmail("ana@nexova"), false);
  assert.equal(isValidEmail("@nexova.com"), false);
  assert.equal(isValidEmail("ana@.com"), false);
  assert.equal(isValidEmail("ana@nexova.com."), false);
});
