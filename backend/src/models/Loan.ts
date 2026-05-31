import mongoose, { Schema, Document, Types } from "mongoose";
import type { LoanStatus } from "../types/index.js";

export interface ILoan extends Document {
  borrower: Types.ObjectId;
  amount: number;
  tenureDays: number;
  interestRate: number;
  simpleInterest: number;
  totalRepayment: number;
  status: LoanStatus;
  sanctionReason?: string;
  totalPaid: number;
  salarySlipPath: string;
  disbursedAt?: Date;
  closedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const loanSchema = new Schema<ILoan>(
  {
    borrower: { type: Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true, min: 50000, max: 500000 },
    tenureDays: { type: Number, required: true, min: 30, max: 365 },
    interestRate: { type: Number, default: 12 },
    simpleInterest: { type: Number, required: true },
    totalRepayment: { type: Number, required: true },
    status: {
      type: String,
      enum: ["APPLIED", "REJECTED", "SANCTIONED", "DISBURSED", "CLOSED"],
      default: "APPLIED",
    },
    sanctionReason: String,
    totalPaid: { type: Number, default: 0 },
    salarySlipPath: { type: String, required: true },
    disbursedAt: Date,
    closedAt: Date,
  },
  { timestamps: true }
);

export const Loan = mongoose.model<ILoan>("Loan", loanSchema);
