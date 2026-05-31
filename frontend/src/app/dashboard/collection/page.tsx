"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth, canAccessModule } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import type { Loan } from "@/lib/types";
import { Alert, Badge, Button, Card, formatINR } from "@/components/ui";

export default function CollectionPage() {
  const { user, token, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [forms, setForms] = useState<
    Record<string, { utr: string; amount: string; date: string }>
  >({});
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  function updateForm(
    loanId: string,
    field: "utr" | "amount" | "date",
    value: string
  ) {
    setForms((p) => {
      const prev = p[loanId] ?? { utr: "", amount: "", date: "" };
      return { ...p, [loanId]: { ...prev, [field]: value } };
    });
  }

  async function load() {
    if (!token) return;
    const r = await api.collectionLoans(token);
    setLoans(r.loans);
  }

  useEffect(() => {
    if (authLoading) return;
    if (!user || !canAccessModule(user.role, "collection")) {
      router.replace("/dashboard");
      return;
    }
    load();
  }, [user, token, authLoading, router]);

  async function pay(loan: Loan) {
    if (!token) return;
    const f = forms[loan.id] || { utr: "", amount: "", date: "" };
    setErr("");
    setMsg("");
    try {
      const res = await api.recordPayment(token, loan.id, {
        utrNumber: f.utr,
        amount: Number(f.amount),
        paymentDate: f.date,
      }) as { message?: string };
      setMsg(res.message || "Payment recorded");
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
        <h1 className="text-2xl font-bold">Collection</h1>
      </div>
      {msg && <Alert type="success">{msg}</Alert>}
      {err && <Alert>{err}</Alert>}
      {loans.length === 0 ? (
        <Card><p className="text-slate-500">No active loans for collection.</p></Card>
      ) : (
        loans.map((loan) => (
          <Card key={loan.id}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <Badge status={loan.status} />
                <p className="mt-2 font-medium">
                  {loan.borrower?.fullName} — {loan.borrower?.email}
                </p>
                <p className="text-sm text-slate-600">
                  Total: {formatINR(loan.totalRepayment)} · Paid:{" "}
                  {formatINR(loan.totalPaid)} · Outstanding:{" "}
                  <strong>{formatINR(loan.outstanding)}</strong>
                </p>
              </div>
            </div>
            {loan.status === "DISBURSED" && (
              <div className="mt-4 grid gap-3 border-t pt-4 sm:grid-cols-4">
                <input
                  placeholder="UTR (unique)"
                  className="rounded border px-3 py-2 text-sm"
                  value={forms[loan.id]?.utr || ""}
                  onChange={(e) =>
                    updateForm(loan.id, "utr", e.target.value.toUpperCase())
                  }
                />
                <input
                  placeholder="Amount"
                  type="number"
                  className="rounded border px-3 py-2 text-sm"
                  value={forms[loan.id]?.amount || ""}
                  onChange={(e) => updateForm(loan.id, "amount", e.target.value)}
                />
                <input
                  type="date"
                  className="rounded border px-3 py-2 text-sm"
                  value={forms[loan.id]?.date || ""}
                  onChange={(e) => updateForm(loan.id, "date", e.target.value)}
                />
                <Button onClick={() => pay(loan)}>Record payment</Button>
              </div>
            )}
            {loan.status === "CLOSED" && (
              <p className="mt-2 text-sm text-emerald-600">Loan fully repaid and closed.</p>
            )}
          </Card>
        ))
      )}
    </div>
  );
}
