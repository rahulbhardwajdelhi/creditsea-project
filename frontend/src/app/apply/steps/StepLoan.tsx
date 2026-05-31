"use client";

import { useMemo, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { Alert, Button, Card, formatINR } from "@/components/ui";

interface Props {
  token: string;
  onSuccess: () => void;
}

export function StepLoan({ token, onSuccess }: Props) {
  const [amount, setAmount] = useState(100000);
  const [tenureDays, setTenureDays] = useState(90);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const calculation = useMemo(() => {
    const simpleInterest = Math.round((amount * 12 * tenureDays) / (365 * 100));
    const totalRepayment = amount + simpleInterest;
    return { simpleInterest, totalRepayment };
  }, [amount, tenureDays]);

  async function handleApply() {
    setError("");
    setLoading(true);
    try {
      await api.apply(token, amount, tenureDays);
      onSuccess();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Application failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <h2 className="text-lg font-semibold">Loan Config & Apply</h2>
      <p className="mt-1 text-sm text-slate-500">
        Choose amount and tenure. Interest is fixed at 12% p.a.
      </p>

      <div className="mt-6 space-y-6">
        <div>
          <div className="flex justify-between text-sm">
            <span>Loan amount</span>
            <span className="font-semibold">{formatINR(amount)}</span>
          </div>
          <input
            type="range"
            min={50000}
            max={500000}
            step={5000}
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className="mt-2 w-full"
          />
          <div className="flex justify-between text-xs text-slate-400">
            <span>₹50K</span>
            <span>₹5L</span>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-sm">
            <span>Tenure</span>
            <span className="font-semibold">{tenureDays} days</span>
          </div>
          <input
            type="range"
            min={30}
            max={365}
            step={5}
            value={tenureDays}
            onChange={(e) => setTenureDays(Number(e.target.value))}
            className="mt-2 w-full"
          />
          <div className="flex justify-between text-xs text-slate-400">
            <span>30 days</span>
            <span>365 days</span>
          </div>
        </div>

        <div className="rounded-lg bg-indigo-50 p-4 text-sm">
          <p>
            Simple interest:{" "}
            <strong>{formatINR(calculation.simpleInterest)}</strong>
          </p>
          <p className="mt-1 text-lg">
            Total repayment:{" "}
            <strong className="text-indigo-700">{formatINR(calculation.totalRepayment)}</strong>
          </p>
          <p className="mt-2 text-xs text-slate-500">
            SI = (P × 12 × T) / (365 × 100)
          </p>
        </div>

        {error && <Alert>{error}</Alert>}

        <Button onClick={handleApply} disabled={loading} className="w-full">
          {loading ? "Submitting..." : "Apply for loan"}
        </Button>
      </div>
    </Card>
  );
}
