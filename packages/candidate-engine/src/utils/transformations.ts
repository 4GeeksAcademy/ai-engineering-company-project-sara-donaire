import type {
  Candidate,
  CandidateStatus,
  RankedCandidate,
  SelectionProcess,
  SeniorityLevel,
  SkillCount,
  Vacancy,
} from "../types/models";
import {
  CANDIDATE_STATUSES,
  SENIORITY_LEVELS,
  getEnglishLevelRank,
  getSeniorityRank,
  hasSkill,
  normalizeSkill,
} from "../types/models";

const MAX_SKILLS_POINTS: number = 40;
const MAX_PREFERRED_SKILLS_POINTS: number = 20;
const POINTS_PER_PREFERRED_SKILL: number = 10;
const SALARY_TOLERANCE: number = 0.2;

function roundToTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}

// --- Scoring, one function per criterion ---

export function scoreSkills(candidate: Candidate, vacancy: Vacancy): number {
  const required: string[] = vacancy.requiredSkills;
  const matchedRequired: number = required.filter((skill) => hasSkill(candidate, skill)).length;

  let requiredPoints: number = 0;
  if (required.length > 0 && matchedRequired === required.length) {
    requiredPoints = 40;
  } else if (required.length > 0 && matchedRequired / required.length >= 0.5) {
    requiredPoints = 20;
  }

  const matchedPreferred: number = vacancy.preferredSkills.filter((skill) =>
    hasSkill(candidate, skill),
  ).length;
  const preferredPoints: number = Math.min(
    matchedPreferred * POINTS_PER_PREFERRED_SKILL,
    MAX_PREFERRED_SKILLS_POINTS,
  );

  // The briefing caps the skills block at 40 points so the total stays within 0-100.
  return Math.min(requiredPoints + preferredPoints, MAX_SKILLS_POINTS);
}

export function scoreExperience(candidate: Candidate, vacancy: Vacancy): number {
  const years: number = candidate.yearsOfExperience;
  let yearsOutside: number = 0;
  if (years < vacancy.minYearsExperience) {
    yearsOutside = vacancy.minYearsExperience - years;
  } else if (years > vacancy.maxYearsExperience) {
    yearsOutside = years - vacancy.maxYearsExperience;
  }

  if (yearsOutside === 0) {
    return 20;
  }
  if (yearsOutside <= 2) {
    return 10;
  }
  return 0;
}

export function scoreSeniority(candidate: Candidate, vacancy: Vacancy): number {
  const distance: number = Math.abs(
    getSeniorityRank(candidate.seniority) - getSeniorityRank(vacancy.requiredSeniority),
  );
  if (distance === 0) {
    return 15;
  }
  if (distance === 1) {
    return 7;
  }
  return 0;
}

export function scoreEnglish(candidate: Candidate, vacancy: Vacancy): number {
  const meetsLevel: boolean =
    getEnglishLevelRank(candidate.englishLevel) >= getEnglishLevelRank(vacancy.requiredEnglishLevel);
  return meetsLevel ? 15 : 0;
}

export function scoreSalary(candidate: Candidate, vacancy: Vacancy): number {
  const expected: number = candidate.expectedSalary;
  const toleranceLimit: number = vacancy.salaryRangeMax * (1 + SALARY_TOLERANCE);

  // A candidate asking less than the minimum fits the budget, so it counts as within range.
  if (expected <= vacancy.salaryRangeMax) {
    return 10;
  }
  if (expected <= toleranceLimit) {
    return 5;
  }
  return 0;
}

export function calculateCandidateScore(candidate: Candidate, vacancy: Vacancy): number {
  const total: number =
    scoreSkills(candidate, vacancy) +
    scoreExperience(candidate, vacancy) +
    scoreSeniority(candidate, vacancy) +
    scoreEnglish(candidate, vacancy) +
    scoreSalary(candidate, vacancy);
  return Math.max(0, Math.min(100, total));
}

export function rankCandidatesForVacancy(
  candidates: Candidate[],
  vacancy: Vacancy,
): RankedCandidate[] {
  return candidates
    .map((candidate) => ({ candidate, score: calculateCandidateScore(candidate, vacancy) }))
    .sort((a, b) => b.score - a.score);
}

export function groupCandidatesBySeniority(
  candidates: Candidate[],
): Record<SeniorityLevel, Candidate[]> {
  const groups = {} as Record<SeniorityLevel, Candidate[]>;
  for (const level of SENIORITY_LEVELS) {
    groups[level] = candidates.filter((candidate) => candidate.seniority === level);
  }
  return groups;
}

// --- Aggregations and reports ---

export function countCandidatesByStatus(
  candidates: Candidate[],
): Record<CandidateStatus, number> {
  const counts = {} as Record<CandidateStatus, number>;
  for (const status of CANDIDATE_STATUSES) {
    counts[status] = candidates.filter((candidate) => candidate.status === status).length;
  }
  return counts;
}

export function calculateAverageSalary(candidates: Candidate[]): number {
  if (candidates.length === 0) {
    return 0;
  }
  const total: number = candidates.reduce((sum, candidate) => sum + candidate.expectedSalary, 0);
  return roundToTwoDecimals(total / candidates.length);
}

export function findTopSkills(candidates: Candidate[], topN: number): SkillCount[] {
  if (candidates.length === 0 || topN <= 0) {
    return [];
  }

  // Counts each skill once per candidate, case-insensitive, keeping the first spelling seen.
  const counts = new Map<string, SkillCount>();
  for (const candidate of candidates) {
    const uniqueSkills = new Set<string>(candidate.skills.map(normalizeSkill));
    for (const key of uniqueSkills) {
      const original: string =
        candidate.skills.find((skill) => normalizeSkill(skill) === key) ?? key;
      const current: SkillCount | undefined = counts.get(key);
      counts.set(key, { skill: current ? current.skill : original, count: (current?.count ?? 0) + 1 });
    }
  }

  return [...counts.values()]
    .sort((a, b) => b.count - a.count || a.skill.localeCompare(b.skill))
    .slice(0, topN);
}

export function calculateVacancyFillRate(processes: SelectionProcess[]): number {
  if (processes.length === 0) {
    return 0;
  }
  const hired: number = processes.filter((process) => process.stage === "Hired").length;
  return roundToTwoDecimals((hired / processes.length) * 100);
}
