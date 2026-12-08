import type {
  AvailabilityStatus,
  Candidate,
  SeniorityLevel,
  SortOrder,
} from "../types/models";
import { hasSkill } from "../types/models";

export function filterCandidatesBySkills(
  candidates: Candidate[],
  requiredSkills: string[],
): Candidate[] {
  if (candidates.length === 0) {
    return [];
  }
  return candidates.filter((candidate) =>
    requiredSkills.every((skill) => hasSkill(candidate, skill)),
  );
}

export function filterCandidatesBySeniority(
  candidates: Candidate[],
  seniority: SeniorityLevel,
): Candidate[] {
  return candidates.filter((candidate) => candidate.seniority === seniority);
}

export function filterCandidatesByAvailability(
  candidates: Candidate[],
  availability: AvailabilityStatus[],
): Candidate[] {
  if (availability.length === 0) {
    return [];
  }
  return candidates.filter((candidate) => availability.includes(candidate.availability));
}

export function sortCandidatesBySalary(
  candidates: Candidate[],
  order: SortOrder,
): Candidate[] {
  const direction: number = order === "asc" ? 1 : -1;
  return [...candidates].sort(
    (a, b) => (a.expectedSalary - b.expectedSalary) * direction,
  );
}

export function sortCandidatesByExperience(
  candidates: Candidate[],
  order: SortOrder,
): Candidate[] {
  const direction: number = order === "asc" ? 1 : -1;
  return [...candidates].sort(
    (a, b) => (a.yearsOfExperience - b.yearsOfExperience) * direction,
  );
}
