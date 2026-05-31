export type UserRole =
  | "borrower"
  | "admin"
  | "sales"
  | "sanction"
  | "disbursement"
  | "collection";

export type EmploymentMode = "salaried" | "self-employed" | "unemployed";

export type LoanStatus =
  | "APPLIED"
  | "REJECTED"
  | "SANCTIONED"
  | "DISBURSED"
  | "CLOSED";

export type DashboardModule = "sales" | "sanction" | "disbursement" | "collection";

export interface JwtPayload {
  userId: string;
  role: UserRole;
  email: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}
