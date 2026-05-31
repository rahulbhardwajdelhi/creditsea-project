"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth, canAccessModule } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import type { Loan } from "@/lib/types";
import { Alert, Badge, Button, Card, formatINR } from "@/components/ui";

export default function DisbursementPage() {
  const { user, token, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [msg, setMsg] = useState("");

  async function load() {
    if (!token) return;
    const r = await api.disbursementLoans(token);
    setLoans(r.loans);
  }

  useEffect(() => {
    if (authLoading) return;
    if (!user || !canAccessModule(user.role, "disbursement")) {
      router.replace("/dashboard");
      return;
    }
    load();
  }, [user, token, authLoading, router]);

  async function disburse(id: string) {
    if (!token) return;
    try {
      await api.disburseLoan(token, id);
      setMsg("Loan marked as disbursed");
      load();
    } catch (e) {
      setMsg(e instanceof ApiError ? e.message : "Failed");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard" className="text-sm text-indigo-600 hover:underline">
          ← Dashboard
        </Link>
        <h1 className="text-2xl font-bold">Disbursement</h1>
      </div>
      {msg && <Alert type="success">{msg}</Alert>}
      {loans.length === 0 ? (
        <Card><p className="text-slate-500">No sanctioned loans ready for disbursement.</p></Card>
      ) : (
        loans.map((loan) => (
          <Card key={loan.id}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <Badge status={loan.status} />
                <p className="mt-2 font-medium">
                  {loan.borrower?.fullName} — {formatINR(loan.amount)}
                </p>
              </div>
              <Button onClick={() => disburse(loan.id)}>Mark disbursed</Button>
            </div>
          </Card>
        ))
      )}
    </div>
  );
}
