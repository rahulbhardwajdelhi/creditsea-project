import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import type { JwtPayload, UserRole } from "../types/index.js";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET) as JwtPayload;
}

export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }
  try {
    const token = header.slice(7);
    req.user = verifyToken(token);
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
}

export function requireRoles(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ message: "You do not have access to this resource" });
      return;
    }
    next();
  };
}

export function requireBorrower(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  requireRoles("borrower")(req, res, next);
}

export function requireExecutive(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const executiveRoles: UserRole[] = [
    "admin",
    "sales",
    "sanction",
    "disbursement",
    "collection",
  ];
  if (!req.user || !executiveRoles.includes(req.user.role)) {
    res.status(403).json({ message: "Dashboard access denied" });
    return;
  }
  next();
}
