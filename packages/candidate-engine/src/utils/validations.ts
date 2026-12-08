import type { Candidate, ValidationResult, Vacancy } from "../types/models";

// Basic check, not production-grade: one "@", text before it, and a domain with a "." that is not at either end.
export function isValidEmail(email: string): boolean {
  if (typeof email !== "string" || email.includes(" ")) {
    return false;
  }
  const parts: string[] = email.split("@");
  if (parts.length !== 2) {
    return false;
  }
  const [localPart, domain] = parts;
  if (localPart.length === 0 || domain.length === 0) {
    return false;
  }
  const dotIndex: number = domain.lastIndexOf(".");
  return dotIndex > 0 && dotIndex < domain.length - 1;
}

export function validateCandidate(candidate: Candidate | null | undefined): ValidationResult {
  if (!candidate) {
    return { valid: false, errors: ["Candidate is missing"] };
  }

  const errors: string[] = [];

  if (candidate.yearsOfExperience < 0 || candidate.yearsOfExperience > 50) {
    errors.push("yearsOfExperience must be between 0 and 50");
  }
  if (!(candidate.currentSalary > 0)) {
    errors.push("currentSalary must be greater than 0");
  }
  if (!(candidate.expectedSalary > 0)) {
    errors.push("expectedSalary must be greater than 0");
  }
  if (!Array.isArray(candidate.skills) || candidate.skills.length < 1) {
    errors.push("skills must contain at least 1 skill");
  }
  if (!isValidEmail(candidate.email)) {
    errors.push("email must be a valid email address");
  }
  if (!candidate.phone || candidate.phone.trim().length === 0) {
    errors.push("phone must not be empty");
  }

  return { valid: errors.length === 0, errors };
}

export function validateVacancy(vacancy: Vacancy | null | undefined): ValidationResult {
  if (!vacancy) {
    return { valid: false, errors: ["Vacancy is missing"] };
  }

  const errors: string[] = [];

  if (!Array.isArray(vacancy.requiredSkills) || vacancy.requiredSkills.length < 1) {
    errors.push("requiredSkills must contain at least 1 skill");
  }
  if (vacancy.minYearsExperience < 0) {
    errors.push("minYearsExperience must be 0 or greater");
  }
  if (vacancy.maxYearsExperience < vacancy.minYearsExperience) {
    errors.push("maxYearsExperience must be greater than or equal to minYearsExperience");
  }
  if (!(vacancy.salaryRangeMin > 0)) {
    errors.push("salaryRangeMin must be greater than 0");
  }
  if (!(vacancy.salaryRangeMax > 0)) {
    errors.push("salaryRangeMax must be greater than 0");
  }
  if (vacancy.salaryRangeMax < vacancy.salaryRangeMin) {
    errors.push("salaryRangeMax must be greater than or equal to salaryRangeMin");
  }

  return { valid: errors.length === 0, errors };
}
