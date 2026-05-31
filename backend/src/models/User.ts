import mongoose, { Schema, Document } from "mongoose";
import type { EmploymentMode, UserRole } from "../types/index.js";

export interface IUser extends Document {
  email: string;
  password: string;
  role: UserRole;
  fullName?: string;
  pan?: string;
  dateOfBirth?: Date;
  monthlySalary?: number;
  employmentMode?: EmploymentMode;
  profileCompleted: boolean;
  brePassed: boolean;
  breFailures: string[];
  salarySlipPath?: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: [
        "borrower",
        "admin",
        "sales",
        "sanction",
        "disbursement",
        "collection",
      ],
      required: true,
    },
    fullName: String,
    pan: { type: String, uppercase: true },
    dateOfBirth: Date,
    monthlySalary: Number,
    employmentMode: {
      type: String,
      enum: ["salaried", "self-employed", "unemployed"],
    },
    profileCompleted: { type: Boolean, default: false },
    brePassed: { type: Boolean, default: false },
    breFailures: { type: [String], default: [] },
    salarySlipPath: String,
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>("User", userSchema);
