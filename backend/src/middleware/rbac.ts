import { Request, Response, NextFunction } from "express";
import type { DashboardModule } from "../types/index.js";

const ROLE_MODULE: Record<string, DashboardModule | "all"> = {
  admin: "all",
  sales: "sales",
  sanction: "sanction",
  disbursement: "disbursement",
  collection: "collection",
};

export function requireModule(module: DashboardModule) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }
    const access = ROLE_MODULE[req.user.role];
    if (access === "all" || access === module) {
      next();
      return;
    }
    res.status(403).json({
      message: `Your role cannot access the ${module} module`,
    });
  };
}
