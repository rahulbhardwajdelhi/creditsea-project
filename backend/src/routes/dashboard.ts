import { Router, Request, Response } from "express";
import { User } from "../models/User.js";
import { Loan } from "../models/Loan.js";
import { Payment } from "../models/Payment.js";
import {
  authenticate,
  requireExecutive,
} from "../middleware/auth.js";
import { requireModule } from "../middleware/rbac.js";

const router = Router();

router.use(authenticate, requireExecutive);

/** Sales — registered borrowers without an active/applied loan */
router.get(
  "/sales/leads",
  requireModule("sales"),
  async (_req: Request, res: Response) => {
    const borrowers = await User.find({ role: "borrower" });
    const loans = await Loan.find({
      status: { $in: ["APPLIED", "SANCTIONED", "DISBURSED", "CLOSED"] },
    });
    const appliedBorrowerIds = new Set(
      loans.map((l) => l.borrower.toString())
    );

    const leads = borrowers
      .filter((b) => !appliedBorrowerIds.has(b._id.toString()))
      .map((b) => ({
        id: b._id.toString(),
        email: b.email,
        fullName: b.fullName || "—",
        profileCompleted: b.profileCompleted,
        brePassed: b.brePassed,
        registeredAt: b.createdAt,
      }));

    res.json({ leads });
  }
);

/** Sanction — APPLIED loans */
router.get(
  "/sanction/loans",
  requireModule("sanction"),
  async (_req: Request, res: Response) => {
    const loans = await Loan.find({ status: "APPLIED" })
      .populate("borrower", "email fullName pan monthlySalary employmentMode")
      .sort({ createdAt: -1 });
    res.json({ loans: loans.map(populatedLoan) });
  }
);

router.post(
  "/sanction/loans/:id/approve",
  requireModule("sanction"),
  async (req: Request, res: Response) => {
    const loan = await Loan.findById(req.params.id);
    if (!loan) {
      res.status(404).json({ message: "Loan not found" });
      return;
    }
    if (loan.status !== "APPLIED") {
      res.status(400).json({ message: "Only APPLIED loans can be sanctioned" });
      return;
    }
    loan.status = "SANCTIONED";
    loan.sanctionReason = undefined;
    await loan.save();
    res.json({ message: "Loan sanctioned", loan: populatedLoan(loan) });
  }
);

router.post(
  "/sanction/loans/:id/reject",
  requireModule("sanction"),
  async (req: Request, res: Response) => {
    const { reason } = req.body;
    if (!reason?.trim()) {
      res.status(400).json({ message: "Rejection reason is required" });
      return;
    }
    const loan = await Loan.findById(req.params.id);
    if (!loan) {
      res.status(404).json({ message: "Loan not found" });
      return;
    }
    if (loan.status !== "APPLIED") {
      res.status(400).json({ message: "Only APPLIED loans can be rejected" });
      return;
    }
    loan.status = "REJECTED";
    loan.sanctionReason = reason.trim();
    await loan.save();
    res.json({ message: "Loan rejected", loan: populatedLoan(loan) });
  }
);

/** Disbursement — SANCTIONED loans */
router.get(
  "/disbursement/loans",
  requireModule("disbursement"),
  async (_req: Request, res: Response) => {
    const loans = await Loan.find({ status: "SANCTIONED" })
      .populate("borrower", "email fullName")
      .sort({ createdAt: -1 });
    res.json({ loans: loans.map(populatedLoan) });
  }
);

router.post(
  "/disbursement/loans/:id/disburse",
  requireModule("disbursement"),
  async (req: Request, res: Response) => {
    const loan = await Loan.findById(req.params.id);
    if (!loan) {
      res.status(404).json({ message: "Loan not found" });
      return;
    }
    if (loan.status !== "SANCTIONED") {
      res.status(400).json({ message: "Only SANCTIONED loans can be disbursed" });
      return;
    }
    loan.status = "DISBURSED";
    loan.disbursedAt = new Date();
    await loan.save();
    res.json({ message: "Loan disbursed", loan: populatedLoan(loan) });
  }
);

/** Collection — DISBURSED loans + payments */
router.get(
  "/collection/loans",
  requireModule("collection"),
  async (_req: Request, res: Response) => {
    const loans = await Loan.find({ status: { $in: ["DISBURSED", "CLOSED"] } })
      .populate("borrower", "email fullName")
      .sort({ createdAt: -1 });
    res.json({ loans: loans.map(populatedLoan) });
  }
);

router.get(
  "/collection/loans/:id/payments",
  requireModule("collection"),
  async (req: Request, res: Response) => {
    const payments = await Payment.find({ loan: req.params.id }).sort({
      paymentDate: -1,
    });
    res.json({ payments });
  }
);

router.post(
  "/collection/loans/:id/payments",
  requireModule("collection"),
  async (req: Request, res: Response) => {
    try {
      const { utrNumber, amount, paymentDate } = req.body;
      if (!utrNumber || amount == null || !paymentDate) {
        res.status(400).json({ message: "UTR, amount, and payment date are required" });
        return;
      }

      const loan = await Loan.findById(req.params.id);
      if (!loan) {
        res.status(404).json({ message: "Loan not found" });
        return;
      }
      if (loan.status !== "DISBURSED") {
        res.status(400).json({ message: "Payments can only be recorded on DISBURSED loans" });
        return;
      }

      const payAmount = Number(amount);
      if (payAmount <= 0) {
        res.status(400).json({ message: "Payment amount must be greater than zero" });
        return;
      }

      const outstanding = Math.round((loan.totalRepayment - loan.totalPaid) * 100) / 100;
      if (Math.round(payAmount * 100) / 100 > outstanding) {
        res.status(400).json({
          message: `Payment exceeds outstanding balance of ₹${outstanding.toFixed(2)}`,
        });
        return;
      }

      const utr = String(utrNumber).trim().toUpperCase();
      const existingUtr = await Payment.findOne({ utrNumber: utr });
      if (existingUtr) {
        res.status(409).json({ message: "UTR number already exists" });
        return;
      }

      const payment = await Payment.create({
        loan: loan._id,
        utrNumber: utr,
        amount: payAmount,
        paymentDate: new Date(paymentDate),
        recordedBy: req.user!.userId,
      });

      loan.totalPaid = Math.round((loan.totalPaid + payAmount) * 100) / 100;
      if (Math.round(loan.totalPaid * 100) / 100 >= Math.round(loan.totalRepayment * 100) / 100) {
        loan.status = "CLOSED";
        loan.closedAt = new Date();
        loan.totalPaid = Math.round(loan.totalRepayment * 100) / 100;
      }
      await loan.save();

      res.status(201).json({
        message: loan.status === "CLOSED" ? "Payment recorded — loan closed" : "Payment recorded",
        payment,
        loan: populatedLoan(loan),
      });
    } catch (err: unknown) {
      if (err && typeof err === "object" && "code" in err && err.code === 11000) {
        res.status(409).json({ message: "UTR number already exists" });
        return;
      }
      res.status(500).json({ message: "Failed to record payment" });
    }
  }
);

function populatedLoan(loan: InstanceType<typeof Loan>) {
  const borrower = loan.borrower as unknown as {
    _id?: { toString(): string };
    email?: string;
    fullName?: string;
    pan?: string;
    monthlySalary?: number;
    employmentMode?: string;
  };
  const isPopulated = borrower && typeof borrower === "object" && "email" in borrower;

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
    outstanding: Math.max(0, Math.round((loan.totalRepayment - loan.totalPaid) * 100) / 100),
    salarySlipPath: loan.salarySlipPath,
    disbursedAt: loan.disbursedAt,
    closedAt: loan.closedAt,
    createdAt: loan.createdAt,
    borrower: isPopulated
      ? {
          id: borrower._id?.toString(),
          email: borrower.email,
          fullName: borrower.fullName,
          pan: borrower.pan,
          monthlySalary: borrower.monthlySalary,
          employmentMode: borrower.employmentMode,
        }
      : { id: loan.borrower.toString() },
  };
}

export default router;
