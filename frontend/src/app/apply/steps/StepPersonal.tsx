"use client";

import { FormEvent, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { Alert, Button, Card, Input, Select } from "@/components/ui";

interface Props {
  token: string;
  onSuccess: (brePassed: boolean) => void;
}

export function StepPersonal({ token, onSuccess }: Props) {
  const [fullName, setFullName] = useState("");
  const [pan, setPan] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [monthlySalary, setMonthlySalary] = useState(30000);
  const [employmentMode, setEmploymentMode] = useState("salaried");
  const [error, setError] = useState("");
  const [failures, setFailures] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setFailures([]);
    setLoading(true);
    try {
      const res = await api.saveProfile(token, {
        fullName,
        pan: pan.toUpperCase(),
        dateOfBirth,
        monthlySalary,
        employmentMode,
      }) as { brePassed?: boolean; failures?: string[] };
      if (res.brePassed === false && res.failures) {
        setFailures(res.failures);
        onSuccess(false);
        return;
      }
      onSuccess(true);
    } catch (err) {
      if (err instanceof ApiError) {
        const data = err.data as { failures?: string[] };
        if (data?.failures) {
          setFailures(data.failures);
          onSuccess(false);
          return;
        }
        setError(err.message);
      } else {
        setError("Could not save profile");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <h2 className="text-lg font-semibold">Personal details & eligibility</h2>
      <p className="mt-1 text-sm text-slate-500">
        We run a business rule check on the server (age 23–50, salary ≥ ₹25,000,
        valid PAN, not unemployed).
      </p>
      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        {error && <Alert>{error}</Alert>}
        {failures.length > 0 && (
          <Alert>
            <p className="font-medium">Eligibility check failed:</p>
            <ul className="mt-2 list-inside list-disc">
              {failures.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </Alert>
        )}
        <Input
          label="Full name"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
        <Input
          label="PAN (e.g. ABCDE1234F)"
          required
          maxLength={10}
          value={pan}
          onChange={(e) => setPan(e.target.value.toUpperCase())}
        />
        <Input
          label="Date of birth"
          type="date"
          required
          value={dateOfBirth}
          onChange={(e) => setDateOfBirth(e.target.value)}
        />
        <Input
          label="Monthly salary (₹)"
          type="number"
          min={0}
          required
          value={monthlySalary}
          onChange={(e) => setMonthlySalary(Number(e.target.value))}
        />
        <Select
          label="Employment mode"
          value={employmentMode}
          onChange={(e) => setEmploymentMode(e.target.value)}
        >
          <option value="salaried">Salaried</option>
          <option value="self-employed">Self-employed</option>
          <option value="unemployed">Unemployed</option>
        </Select>
        <Button type="submit" disabled={loading}>
          {loading ? "Checking..." : "Save & check eligibility"}
        </Button>
      </form>
    </Card>
  );
}
