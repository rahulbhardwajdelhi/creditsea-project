"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth, canAccessModule } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import type { Loan } from "@/lib/types";
import { Alert, Badge, Button, Card, formatINR } from "@/components/ui";

export default function SanctionPage() {
  const { user, token, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [reason, setReason] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function load() {
    if (!token) return;
    const r = await api.sanctionLoans(token);
    setLoans(r.loans);
  }

  useEffect(() => {
    if (authLoading) return;
    if (!user || !canAccessModule(user.role, "sanction")) {
      router.replace("/dashboard");
      return;
    }
    load();
  }, [user, token, authLoading, router]);

  async function approve(id: string) {
    if (!token) return;
    setErr("");
    try {
      await api.approveLoan(token, id);
      setMsg("Loan sanctioned");
      load();
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Failed");
    }
  }

  async function reject(id: string) {
    if (!token) return;
    const r = reason[id]?.trim();
    if (!r) {
      setErr("Enter a rejection reason");
      return;
    }
    setErr("");
    try {
      await api.rejectLoan(token, id, r);
      setMsg("Loan rejected");
      load();
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : "Failed");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard" className="text-sm text-indigo-600 hover:underline">
          ← Dashboard
        </Link>
        <h1 className="text-2xl font-bold">Sanction</h1>
      </div>
      {msg && <Alert type="success">{msg}</Alert>}
      {err && <Alert>{err}</Alert>}
      {loans.length === 0 ? (
        <Card><p className="text-slate-500">No loans awaiting sanction.</p></Card>
      ) : (
        loans.map((loan) => (
          <Card key={loan.id}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <Badge status={loan.status} />
                <p className="mt-2 font-medium">
                  {loan.borrower?.fullName || "Borrower"} — {loan.borrower?.email}
                </p>
                <p className="text-sm text-slate-600">
                  {formatINR(loan.amount)} · {loan.tenureDays} days · Repay{" "}
                  {formatINR(loan.totalRepayment)}
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button onClick={() => approve(loan.id)}>Approve</Button>
                <div className="flex gap-2">
                  <input
                    placeholder="Rejection reason"
                    className="rounded border px-2 py-1 text-sm"
                    value={reason[loan.id] || ""}
                    onChange={(e) =>
                      setReason((prev) => ({ ...prev, [loan.id]: e.target.value }))
                    }
                  />
                  <Button variant="danger" onClick={() => reject(loan.id)}>
                    Reject
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))
      )}
    </div>
  );
}
