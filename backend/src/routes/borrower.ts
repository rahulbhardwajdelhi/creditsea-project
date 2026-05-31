import { Router, Request, Response } from "express";
import { User } from "../models/User.js";
import { Loan } from "../models/Loan.js";
import { authenticate, requireBorrower } from "../middleware/auth.js";
import { uploadSalarySlip } from "../middleware/upload.js";
import { runBRE } from "../utils/bre.js";
import { calculateSimpleInterest } from "../utils/loanMath.js";
import type { EmploymentMode } from "../types/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

router.get("/calculate", (req: Request, res: Response) => {
  const amount = Number(req.query.amount);
  const tenureDays = Number(req.query.tenureDays);
  if (!amount || !tenureDays) {
    res.status(400).json({ message: "amount and tenureDays required" });
    return;
  }
  if (amount < 50000 || amount > 500000) {
    res.status(400).json({ message: "Loan amount must be between ₹50,000 and ₹5,00,000" });
    return;
  }
  if (tenureDays < 30 || tenureDays > 365) {
    res.status(400).json({ message: "Tenure must be between 30 and 365 days" });
    return;
  }
  const calc = calculateSimpleInterest(amount, tenureDays);
  res.json({ amount, tenureDays, interestRate: 12, ...calc });
});

router.use(authenticate, requireBorrower);

router.post("/profile", async (req: Request, res: Response) => {
  try {
    const { fullName, pan, dateOfBirth, monthlySalary, employmentMode } =
      req.body;

    if (
      !fullName ||
      !pan ||
      !dateOfBirth ||
      monthlySalary == null ||
      !employmentMode
    ) {
      res.status(400).json({ message: "All personal detail fields are required" });
      return;
    }

    const dob = new Date(dateOfBirth);
    const salary = Number(monthlySalary);
    const mode = employmentMode as EmploymentMode;

    const bre = runBRE({
      dateOfBirth: dob,
      monthlySalary: salary,
      pan: String(pan).trim().toUpperCase(),
      employmentMode: mode,
    });

    const user = await User.findById(req.user!.userId);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    user.fullName = fullName;
    user.pan = String(pan).trim().toUpperCase();
    user.dateOfBirth = dob;
    user.monthlySalary = salary;
    user.employmentMode = mode;
    user.profileCompleted = true;
    user.brePassed = bre.passed;
    user.breFailures = bre.failures;
    await user.save();

    if (!bre.passed) {
      res.status(422).json({
        message: "Eligibility check failed",
        brePassed: false,
        failures: bre.failures,
        user: publicUser(user),
      });
      return;
    }

    res.json({
      message: "Profile saved and eligibility passed",
      brePassed: true,
      user: publicUser(user),
    });
  } catch {
    res.status(500).json({ message: "Failed to save profile" });
  }
});

router.post(
  "/salary-slip",
  asyncHandler(async (req: Request, res: Response) => {
    // Ensure user exists and passed BRE before attempting file upload.
    const user = await User.findById(req.user!.userId);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    if (!user.brePassed) {
      res.status(403).json({
        message: "Complete eligibility check before uploading documents",
      });
      return;
    }

    // Call multer handler programmatically so file is saved only after checks above.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (uploadSalarySlip.single("salarySlip") as any)(req as any, res as any, async (err: unknown) => {
      if (err) {
        const msg = err instanceof Error ? err.message : "Upload failed";
        res.status(400).json({ message: msg });
        return;
      }

      // At this point multer has stored the file
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const file = (req as any).file;
      if (!file) {
        res.status(400).json({ message: "Salary slip file is required" });
        return;
      }

      user.salarySlipPath = `/uploads/${file.filename}`;
      await user.save();

      res.json({
        message: "Salary slip uploaded",
        salarySlipPath: user.salarySlipPath,
      });
    });
  })
);

router.post("/apply", async (req: Request, res: Response) => {
  try {
    const { amount, tenureDays } = req.body;
    const principal = Number(amount);
    const tenure = Number(tenureDays);

    const user = await User.findById(req.user!.userId);
    if (!user) {
      res.status(404).json({ message: "User not found" });
      return;
    }
    if (!user.profileCompleted || !user.brePassed) {
      res.status(403).json({
        message: "Complete profile and pass eligibility before applying",
        breFailures: user.breFailures,
      });
      return;
    }
    if (!user.salarySlipPath) {
      res.status(403).json({ message: "Upload salary slip before applying" });
      return;
    }

    const existingActive = await Loan.findOne({
      borrower: user._id,
      status: { $in: ["APPLIED", "SANCTIONED", "DISBURSED"] },
    });
    if (existingActive) {
      res.status(409).json({ message: "You already have an active loan application" });
      return;
    }

    if (principal < 50000 || principal > 500000) {
      res.status(400).json({ message: "Loan amount must be between ₹50,000 and ₹5,00,000" });
      return;
    }
    if (tenure < 30 || tenure > 365) {
      res.status(400).json({ message: "Tenure must be between 30 and 365 days" });
      return;
    }

    const { simpleInterest, totalRepayment } = calculateSimpleInterest(
      principal,
      tenure
    );

    const loan = await Loan.create({
      borrower: user._id,
      amount: principal,
      tenureDays: tenure,
      interestRate: 12,
      simpleInterest,
      totalRepayment,
      status: "APPLIED",
      salarySlipPath: user.salarySlipPath,
      totalPaid: 0,
    });

    res.status(201).json({
      message: "Loan application submitted",
      loan: formatLoan(loan),
    });
  } catch {
    res.status(500).json({ message: "Failed to submit application" });
  }
});

router.get("/my-loans", async (req: Request, res: Response) => {
  const loans = await Loan.find({ borrower: req.user!.userId }).sort({
    createdAt: -1,
  });
  res.json({ loans: loans.map(formatLoan) });
});

router.get("/status", async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.userId);
  const latestLoan = await Loan.findOne({ borrower: req.user!.userId }).sort({
    createdAt: -1,
  });
  res.json({
    user: user ? publicUser(user) : null,
    latestLoan: latestLoan ? formatLoan(latestLoan) : null,
  });
});

function publicUser(user: InstanceType<typeof User>) {
  return {
    id: user._id.toString(),
    email: user.email,
    role: user.role,
    fullName: user.fullName,
    pan: user.pan,
    dateOfBirth: user.dateOfBirth,
    monthlySalary: user.monthlySalary,
    employmentMode: user.employmentMode,
    profileCompleted: user.profileCompleted,
    brePassed: user.brePassed,
    breFailures: user.breFailures,
    salarySlipPath: user.salarySlipPath,
  };
}

function formatLoan(loan: InstanceType<typeof Loan>) {
  return {
    id: loan._id.toString(),
    amount: loan.amount,
    tenureDays: loan.tenureDays,
    interestRate: loan.interestRate,
    simpleInterest: loan.simpleInterest,
    totalRepayment: loan.totalRepayment,
    status: loan.status,
    sanctionReason: loan.sanctionReason,
    totalPaid: loan.totalPaid,
    outstanding: Math.max(0, loan.totalRepayment - loan.totalPaid),
    salarySlipPath: loan.salarySlipPath,
    disbursedAt: loan.disbursedAt,
    closedAt: loan.closedAt,
    createdAt: loan.createdAt,
  };
}

export default router;
