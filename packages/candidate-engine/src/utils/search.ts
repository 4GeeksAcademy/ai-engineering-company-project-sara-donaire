import type { Candidate } from "../types/models";

// Linear search: checks each candidate in order. Works on unsorted arrays.
export function findCandidateById(candidates: Candidate[], id: string): Candidate | null {
  for (const candidate of candidates) {
    if (candidate.id === id) {
      return candidate;
    }
  }
  return null;
}

export function findCandidateByEmail(candidates: Candidate[], email: string): Candidate | null {
  const target: string = email.trim().toLowerCase();
  for (const candidate of candidates) {
    if (candidate.email.trim().toLowerCase() === target) {
      return candidate;
    }
  }
  return null;
}

// Binary search: requires the array sorted by expectedSalary (ascending).
// Halves the search range on each step, so it is much faster than linear search on large lists.
export function binarySearchCandidateBySalary(
  sortedCandidates: Candidate[],
  targetSalary: number,
): number {
  let low: number = 0;
  let high: number = sortedCandidates.length - 1;

  while (low <= high) {
    const middle: number = Math.floor((low + high) / 2);
    const middleSalary: number = sortedCandidates[middle].expectedSalary;

    if (middleSalary === targetSalary) {
      return middle;
    }
    if (middleSalary < targetSalary) {
      low = middle + 1;
    } else {
      high = middle - 1;
    }
  }
  return -1;
}
