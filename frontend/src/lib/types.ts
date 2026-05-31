export type UserRole =
  | "borrower"
  | "admin"
  | "sales"
  | "sanction"
  | "disbursement"
  | "collection";

export type LoanStatus =
  | "APPLIED"
  | "REJECTED"
  | "SANCTIONED"
  | "DISBURSED"
  | "CLOSED";

export interface User {
  id: string;
  email: string;
  role: UserRole;
  fullName?: string;
  pan?: string;
  dateOfBirth?: string;
  monthlySalary?: number;
  employmentMode?: string;
  profileCompleted?: boolean;
  brePassed?: boolean;
  breFailures?: string[];
  salarySlipPath?: string;
}

export interface Loan {
  id: string;
  amount: number;
  tenureDays: number;
  interestRate: number;
  simpleInterest: number;
  totalRepayment: number;
  status: LoanStatus;
  sanctionReason?: string;
  totalPaid: number;
  outstanding: number;
  salarySlipPath?: string;
  disbursedAt?: string;
  closedAt?: string;
  createdAt: string;
  borrower?: {
    id?: string;
    email?: string;
    fullName?: string;
    pan?: string;
    monthlySalary?: number;
    employmentMode?: string;
  };
}

export interface Lead {
  id: string;
  email: string;
  fullName: string;
  profileCompleted: boolean;
  brePassed: boolean;
  registeredAt: string;
}
