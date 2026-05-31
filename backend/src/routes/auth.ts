import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { signToken, authenticate } from "../middleware/auth.js";

const router = Router();

router.post("/signup", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password || password.length < 6) {
      res.status(400).json({ message: "Email and password (min 6 chars) required" });
      return;
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      res.status(409).json({ message: "Email already registered" });
      return;
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      email: email.toLowerCase(),
      password: hashed,
      role: "borrower",
    });
    const token = signToken({
      userId: user._id.toString(),
      role: user.role,
      email: user.email,
    });
    res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    res.status(500).json({ message: "Signup failed", error: String(err) });
  }
});

router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }
    const token = signToken({
      userId: user._id.toString(),
      role: user.role,
      email: user.email,
    });
    res.json({ token, user: sanitizeUser(user) });
  } catch {
    res.status(500).json({ message: "Login failed" });
  }
});

router.get("/me", authenticate, async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.userId);
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }
  res.json({ user: sanitizeUser(user) });
});

function sanitizeUser(user: InstanceType<typeof User>) {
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
    createdAt: user.createdAt,
  };
}

export default router;
