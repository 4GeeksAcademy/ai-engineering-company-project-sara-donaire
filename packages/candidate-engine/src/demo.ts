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
} from "./utils/transformations";
import { isValidEmail, validateCandidate, validateVacancy } from "./utils/validations";

function names(candidates: Candidate[]): string[] {
  return candidates.map((candidate) => candidate.fullName);
}

function section(title: string): void {
  console.log(`\n=== ${title} ===`);
}

section("Collections");
console.log("Skills TypeScript + node.js:", names(filterCandidatesBySkills(sampleCandidates, ["TypeScript", "node.js"])));
console.log("Seniority Senior:", names(filterCandidatesBySeniority(sampleCandidates, "Senior")));
console.log("Availability Immediate or 2 weeks:", names(filterCandidatesByAvailability(sampleCandidates, ["Immediate", "2 weeks"])));
console.log("Salary asc:", names(sortCandidatesBySalary(sampleCandidates, "asc")));
console.log("Experience desc:", names(sortCandidatesByExperience(sampleCandidates, "desc")));

section("Search");
console.log("By id C-2024-0452:", findCandidateById(sampleCandidates, "C-2024-0452")?.fullName ?? null);
console.log("By id that does not exist:", findCandidateById(sampleCandidates, "C-0000"));
console.log("By email (uppercase):", findCandidateByEmail(sampleCandidates, "CAROLINA.SILVA@EMAIL.COM")?.fullName ?? null);
const sortedBySalary: Candidate[] = sortCandidatesBySalary(sampleCandidates, "asc");
console.log("Binary search salary 4200 -> index:", binarySearchCandidateBySalary(sortedBySalary, 4200));
console.log("Binary search salary 9999 -> index:", binarySearchCandidateBySalary(sortedBySalary, 9999));

section(`Scoring for "${sampleVacancy.title}"`);
for (const candidate of sampleCandidates) {
  console.log(`${candidate.fullName}: ${calculateCandidateScore(candidate, sampleVacancy)}`);
}
console.log(
  "Ranking:",
  rankCandidatesForVacancy(sampleCandidates, sampleVacancy).map(
    (entry) => `${entry.candidate.fullName} (${entry.score})`,
  ),
);
const groups = groupCandidatesBySeniority(sampleCandidates);
console.log(
  "Grouped by seniority:",
  Object.fromEntries(Object.entries(groups).map(([level, list]) => [level, names(list)])),
);

section("Reports");
console.log("Count by status:", countCandidatesByStatus(sampleCandidates));
console.log("Average expected salary:", calculateAverageSalary(sampleCandidates));
console.log("Top 3 skills:", findTopSkills(sampleCandidates, 3));
console.log("Vacancy fill rate (%):", calculateVacancyFillRate(sampleProcesses));

section("Validations");
console.log("Valid candidate:", validateCandidate(sampleCandidates[0]));
console.log(
  "Invalid candidate:",
  validateCandidate({ ...sampleCandidates[0], yearsOfExperience: 60, skills: [], email: "bad-email", phone: "" }),
);
console.log("Valid vacancy:", validateVacancy(sampleVacancy));
console.log(
  "Invalid vacancy:",
  validateVacancy({ ...sampleVacancy, maxYearsExperience: 2, salaryRangeMin: 8000 }),
);
console.log("isValidEmail('ana@nexova.com'):", isValidEmail("ana@nexova.com"));
console.log("isValidEmail('ana@nexova'):", isValidEmail("ana@nexova"));
