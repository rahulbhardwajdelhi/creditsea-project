import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { User } from "../models/User.js";
import { Loan } from "../models/Loan.js";
import { Payment } from "../models/Payment.js";

const PASSWORD = "Password123!";

const accounts = [
  { email: "admin@lms.test", role: "admin" as const, name: "Admin User" },
  { email: "sales@lms.test", role: "sales" as const, name: "Sales Executive" },
  { email: "sanction@lms.test", role: "sanction" as const, name: "Sanction Executive" },
  {
    email: "disbursement@lms.test",
    role: "disbursement" as const,
    name: "Disbursement Executive",
  },
  {
    email: "collection@lms.test",
    role: "collection" as const,
    name: "Collection Executive",
  },
  {
    email: "borrower@lms.test",
    role: "borrower" as const,
    name: "Demo Borrower",
    borrowerProfile: true,
  },
];

async function seed() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/lms";
  await connectDB(uri);

  await Payment.deleteMany({});
  await Loan.deleteMany({});
  await User.deleteMany({});

  const hashed = await bcrypt.hash(PASSWORD, 10);

  for (const acc of accounts) {
    const data: Record<string, unknown> = {
      email: acc.email,
      password: hashed,
      role: acc.role,
      profileCompleted: false,
      brePassed: false,
    };

    if (acc.borrowerProfile) {
      Object.assign(data, {
        fullName: acc.name,
        pan: "ABCDE1234F",
        dateOfBirth: new Date("1995-06-15"),
        monthlySalary: 45000,
        employmentMode: "salaried",
        profileCompleted: true,
        brePassed: true,
        breFailures: [],
        salarySlipPath: "/uploads/demo-slip.pdf",
      });
    }

    await User.create(data);
  }

  console.log("\n✅ Seed complete. Login credentials:\n");
  console.log("Password for ALL accounts: " + PASSWORD + "\n");
  for (const acc of accounts) {
    console.log(`  ${acc.role.padEnd(14)} → ${acc.email}`);
  }
  console.log("\n");

  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
