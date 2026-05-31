import type { EmploymentMode } from "../types/index.js";

/** Indian PAN: 5 letters + 4 digits + 1 letter (e.g. ABCDE1234F) */
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/i;

export interface BreInput {
  dateOfBirth: Date;
  monthlySalary: number;
  pan: string;
  employmentMode: EmploymentMode;
}

export interface BreResult {
  passed: boolean;
  failures: string[];
}

export function runBRE(input: BreInput): BreResult {
  const failures: string[] = [];
  const today = new Date();
  let age = today.getFullYear() - input.dateOfBirth.getFullYear();
  const monthDiff = today.getMonth() - input.dateOfBirth.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < input.dateOfBirth.getDate())
  ) {
    age--;
  }

  if (age < 23 || age > 50) {
    failures.push("Age must be between 23 and 50 years");
  }
  if (input.monthlySalary < 25000) {
    failures.push("Monthly salary must be at least ₹25,000");
  }
  if (!PAN_REGEX.test(input.pan.trim())) {
    failures.push("PAN format is invalid (expected: ABCDE1234F)");
  }
  if (input.employmentMode === "unemployed") {
    failures.push("Unemployed applicants cannot apply for a loan");
  }

  return { passed: failures.length === 0, failures };
}
