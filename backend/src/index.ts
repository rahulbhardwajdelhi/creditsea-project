import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import borrowerRoutes from "./routes/borrower.js";
import dashboardRoutes from "./routes/dashboard.js";
import jwt from "jsonwebtoken";
import multer from "multer";

const PORT = process.env.PORT || 5000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/lms";

const app = express();

const API_ROUTES: Array<{ method: string; path: string; access: string; description: string }> = [
  { method: "GET", path: "/api/health", access: "Public", description: "Health check" },
  { method: "POST", path: "/api/auth/signup", access: "Public", description: "Create borrower account" },
  { method: "POST", path: "/api/auth/login", access: "Public", description: "Login and receive JWT" },
  { method: "GET", path: "/api/auth/me", access: "Authenticated", description: "Current user profile" },
  { method: "GET", path: "/api/borrower/calculate", access: "Public", description: "Simple interest preview" },
  { method: "POST", path: "/api/borrower/profile", access: "Borrower", description: "Save personal details + run BRE" },
  { method: "POST", path: "/api/borrower/salary-slip", access: "Borrower", description: "Upload salary slip" },
  { method: "POST", path: "/api/borrower/apply", access: "Borrower", description: "Create loan application" },
  { method: "GET", path: "/api/borrower/my-loans", access: "Borrower", description: "List borrower loans" },
  { method: "GET", path: "/api/borrower/status", access: "Borrower", description: "Current borrower status" },
  { method: "GET", path: "/api/dashboard/sales/leads", access: "Sales/Admin", description: "Sales leads" },
  { method: "GET", path: "/api/dashboard/sanction/loans", access: "Sanction/Admin", description: "Applied loans for sanction" },
  { method: "POST", path: "/api/dashboard/sanction/loans/:id/approve", access: "Sanction/Admin", description: "Approve applied loan" },
  { method: "POST", path: "/api/dashboard/sanction/loans/:id/reject", access: "Sanction/Admin", description: "Reject applied loan" },
  { method: "GET", path: "/api/dashboard/disbursement/loans", access: "Disbursement/Admin", description: "Sanctioned loans" },
  { method: "POST", path: "/api/dashboard/disbursement/loans/:id/disburse", access: "Disbursement/Admin", description: "Disburse sanctioned loan" },
  { method: "GET", path: "/api/dashboard/collection/loans", access: "Collection/Admin", description: "Disbursed and closed loans" },
  { method: "GET", path: "/api/dashboard/collection/loans/:id/payments", access: "Collection/Admin", description: "List loan payments" },
  { method: "POST", path: "/api/dashboard/collection/loans/:id/payments", access: "Collection/Admin", description: "Record repayment" },
];

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3001",
    credentials: true,
  })
);
app.use(express.json());
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.get("/api", (_req, res) => {
  const rows = API_ROUTES.map(
    (route) => `
      <tr>
        <td>${route.method}</td>
        <td>${route.path}</td>
        <td>${route.access}</td>
        <td>${route.description}</td>
      </tr>`
  ).join("");

  res.type("html").send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>CreditSea API</title>
  <style>
    body { font-family: Segoe UI, Arial, sans-serif; margin: 24px; color: #0f172a; background: #f8fafc; }
    h1 { margin: 0 0 8px; }
    p { margin: 0 0 16px; color: #334155; }
    table { width: 100%; border-collapse: collapse; background: #ffffff; }
    th, td { padding: 10px 12px; border: 1px solid #e2e8f0; text-align: left; font-size: 14px; }
    th { background: #0f766e; color: #ffffff; }
    td:first-child { font-weight: 600; width: 120px; }
    code { background: #e2e8f0; padding: 1px 6px; border-radius: 6px; }
  </style>
</head>
<body>
  <h1>CreditSea LMS API</h1>
  <p>Base URL: <code>/api</code>. Protected routes require <code>Authorization: Bearer &lt;jwt&gt;</code>.</p>
  <table>
    <thead>
      <tr>
        <th>Method</th>
        <th>Path</th>
        <th>Access</th>
        <th>Description</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`);
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/borrower", borrowerRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    // Multer file size
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const anyErr = err as any;
    if (anyErr && anyErr.code === "LIMIT_FILE_SIZE") {
      res.status(400).json({ message: "File must be 5 MB or smaller" });
      return;
    }

    // JWT errors
    if (anyErr && anyErr.name === "JsonWebTokenError") {
      res.status(401).json({ message: "Invalid token" });
      return;
    }
    if (anyErr && anyErr.name === "TokenExpiredError") {
      res.status(401).json({ message: "Token expired" });
      return;
    }

    res.status(500).json({ message: err.message || "Server error" });
  }
);

async function start() {
  await connectDB(MONGODB_URI);
  app.listen(Number(PORT), "0.0.0.0", () => {
    console.log(`API running on http://localhost:${PORT}`);
  });
}

start().catch((e) => {
  console.error("Failed to start server:", e);
  process.exit(1);
});
