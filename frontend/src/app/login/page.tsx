"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth, isExecutive } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";
import { Alert, Button, Card, Input } from "@/components/ui";

const QUICK_LOGINS = [
  { label: "Borrower", email: "borrower@lms.test" },
  { label: "Sanction", email: "sanction@lms.test" },
  { label: "Disbursement", email: "disbursement@lms.test" },
  { label: "Collection", email: "collection@lms.test" },
  { label: "Sales", email: "sales@lms.test" },
  { label: "Admin", email: "admin@lms.test" },
];

const DEMO_PASSWORD = "Password123!";

const DEMO_ACCOUNTS = [
  { label: "Borrower", email: "borrower@lms.test" },
  { label: "Sales", email: "sales@lms.test" },
  { label: "Sanction", email: "sanction@lms.test" },
  { label: "Disbursement", email: "disbursement@lms.test" },
  { label: "Collection", email: "collection@lms.test" },
  { label: "Admin", email: "admin@lms.test" },
];

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function doLogin(loginEmail: string, loginPassword: string) {
    setError("");
    setLoading(true);
    try {
      const user = await login(loginEmail, loginPassword);
      if (user.role === "borrower") router.push("/apply");
      else if (isExecutive(user.role)) router.push("/dashboard");
      else router.push("/");
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Cannot reach server. Run START.bat or start backend on port 5000.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    doLogin(email, password);
  }

  return (
    <div className="mx-auto max-w-md space-y-4">
      <Card>
        <h1 className="text-2xl font-bold text-slate-900">Sign in</h1>
        <p className="mt-1 text-sm text-slate-500">
          Borrowers and operations staff
        </p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && <Alert>{error}</Alert>}
          <Input
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label="Password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-slate-500">
          New borrower?{" "}
          <Link href="/signup" className="font-medium text-teal-700 hover:underline">
            Sign up
          </Link>
        </p>
      </Card>

      <Card>
        <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
          Quick demo login
        </p>
        <div className="grid grid-cols-2 gap-2">
          {QUICK_LOGINS.map((q) => (
            <Button
              key={q.email}
              type="button"
              variant="secondary"
              className="text-xs"
              disabled={loading}
              onClick={() => doLogin(q.email, DEMO_PASSWORD)}
            >
              {q.label}
            </Button>
          ))}
        </div>
        <p className="mt-3 text-center text-sm text-slate-600">
          Demo password: <span className="font-medium">{DEMO_PASSWORD}</span>
        </p>
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-5 text-slate-600">
          <p className="font-semibold uppercase tracking-wide text-slate-500">
            All demo emails
          </p>
          <div className="mt-2 space-y-1">
            {DEMO_ACCOUNTS.map((account) => (
              <p key={account.email}>
                <span className="font-medium text-slate-700">{account.label}:</span>{" "}
                {account.email}
              </p>
            ))}
          </div>
          <p className="mt-2 font-medium text-slate-700">
            Shared password: {DEMO_PASSWORD}
          </p>
        </div>
      </Card>
    </div>
  );
}
