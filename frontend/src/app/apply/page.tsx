"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import type { Loan } from "@/lib/types";
import { Alert, Badge, Card, formatINR, Spinner } from "@/components/ui";
import { StepPersonal } from "./steps/StepPersonal";
import { StepUpload } from "./steps/StepUpload";
import { StepLoan } from "./steps/StepLoan";

const STEPS = ["Personal Details", "Salary Slip", "Loan & Apply"];

export default function ApplyPage() {
  const { user, token, loading: authLoading, refreshUser } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [latestLoan, setLatestLoan] = useState<Loan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== "borrower") {
      router.replace("/login");
      return;
    }
    loadStatus();
  }, [user, authLoading, router]);

  async function loadStatus() {
    if (!token) return;
    try {
      const data = await api.borrowerStatus(token);
      setLatestLoan(data.latestLoan);
      if (data.latestLoan) {
        setLoading(false);
        return;
      }
      if (!data.user?.profileCompleted || !data.user?.brePassed) {
        setStep(0);
      } else if (!data.user?.salarySlipPath) {
        setStep(1);
      } else {
        setStep(2);
      }
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }

  if (authLoading || loading) {
    return <Spinner />;
  }

  if (latestLoan) {
    return (
      <div className="mx-auto max-w-lg space-y-6">
        <h1 className="text-2xl font-bold">Your Loan Application</h1>
        <Card>
          <div className="flex items-center justify-between">
            <span className="text-slate-600">Status</span>
            <Badge status={latestLoan.status} />
          </div>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt>Amount</dt>
              <dd className="font-medium">{formatINR(latestLoan.amount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Tenure</dt>
              <dd>{latestLoan.tenureDays} days</dd>
            </div>
            <div className="flex justify-between">
              <dt>Total repayment</dt>
              <dd className="font-medium">
                {formatINR(latestLoan.totalRepayment)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Paid</dt>
              <dd>{formatINR(latestLoan.totalPaid)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Outstanding</dt>
              <dd>{formatINR(latestLoan.outstanding)}</dd>
            </div>
          </dl>
          {latestLoan.sanctionReason && (
            <Alert type="error" >
              <span className="font-medium">Note: </span>
              {latestLoan.sanctionReason}
            </Alert>
          )}
        </Card>
        <p className="text-sm text-slate-500">
          Track progress: APPLIED → SANCTIONED → DISBURSED → CLOSED
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 pb-10">
      <div className="rounded-3xl border border-teal-100 bg-white p-6 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-teal-700">
          Borrower Application Portal
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Personal Details → Salary Slip → Loan Config & Apply
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-slate-600">
          Follow the assignment flow exactly. BRE runs on the server, salary slip upload is required,
          and the loan calculator updates live as you move the sliders.
        </p>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        {STEPS.map((label, i) => (
          <div
            key={label}
            className={`rounded-xl border px-3 py-3 text-center text-xs font-semibold uppercase tracking-wide ${
              i === step
                ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                : i < step
                  ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                  : "border-slate-200 text-slate-400"
            }`}
          >
            {i + 1}. {label}
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div>
          {step === 0 && (
        <StepPersonal
          token={token!}
          onSuccess={async (passed) => {
            await refreshUser();
            if (passed) setStep(1);
          }}
        />
          )}
          {step === 1 && (
        <StepUpload
          token={token!}
          onSuccess={async () => {
            await refreshUser();
            setStep(2);
          }}
        />
          )}
          {step === 2 && (
        <StepLoan
          token={token!}
          onSuccess={() => loadStatus()}
        />
          )}
        </div>

        <aside className="space-y-4">
          <Card>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Assignment flow
            </h2>
            <ol className="mt-3 space-y-3 text-sm text-slate-700">
              <li><strong>1.</strong> Sign up or log in as borrower</li>
              <li><strong>2.</strong> Submit personal details and pass BRE</li>
              <li><strong>3.</strong> Upload salary slip</li>
              <li><strong>4.</strong> Configure loan amount and tenure, then apply</li>
            </ol>
          </Card>
          <Card className="border-teal-100 bg-teal-50/60">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-teal-900">
              Rules
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-teal-950/90">
              <li>Amount: ₹50,000 to ₹5,00,000</li>
              <li>Tenure: 30 to 365 days</li>
              <li>Interest: 12% per annum</li>
              <li>Simple interest updates live on slider move</li>
            </ul>
          </Card>
        </aside>
      </div>
    </div>
  );
}
