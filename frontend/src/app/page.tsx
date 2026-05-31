"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth, isExecutive } from "@/context/AuthContext";
import { Button, Card, Spinner } from "@/components/ui";

const FLOW = [
  { step: "1", title: "Sign up", desc: "Create borrower account" },
  { step: "2", title: "Eligibility", desc: "BRE checks on server" },
  { step: "3", title: "Documents", desc: "Upload salary slip" },
  { step: "4", title: "Apply", desc: "Loan sliders & submit" },
];

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (user?.role === "borrower") router.replace("/apply");
    else if (user && isExecutive(user.role)) router.replace("/dashboard");
  }, [user, loading, router]);

  if (loading) return <Spinner />;

  return (
    <div className="space-y-12 pb-16">
      <section className="pt-8 text-center">
        <p className="mb-3 inline-block rounded-full bg-teal-100 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-teal-800">
          Loan Management System
        </p>
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Borrow. Review. Disburse. Collect.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
          End-to-end lending platform with eligibility rules, role-based operations
          dashboard, and automated loan closure on full repayment.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/signup">
            <Button className="px-8 py-3 text-base">Apply for a loan</Button>
          </Link>
          <Link href="/login">
            <Button variant="secondary" className="px-8 py-3 text-base">
              Staff login
            </Button>
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-4">
        {FLOW.map((f) => (
          <Card key={f.step} className="text-center">
            <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-teal-700 text-sm font-bold text-white">
              {f.step}
            </div>
            <h3 className="font-semibold">{f.title}</h3>
            <p className="mt-1 text-xs text-slate-500">{f.desc}</p>
          </Card>
        ))}
      </section>

      <Card className="mx-auto max-w-2xl border-teal-200 bg-teal-50/50">
        <h2 className="text-center font-bold text-teal-900">Demo logins</h2>
        <p className="mt-1 text-center text-sm text-teal-800">
          Password for all: <strong>Password123!</strong>
        </p>
        <p className="mt-2 text-center text-[11px] text-slate-500">
          All seeded demo accounts are listed below for quick login during evaluation.
        </p>
        <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          {[
            ["Borrower", "borrower@lms.test"],
            ["Sanction", "sanction@lms.test"],
            ["Disbursement", "disbursement@lms.test"],
            ["Collection", "collection@lms.test"],
            ["Sales", "sales@lms.test"],
            ["Admin", "admin@lms.test"],
          ].map(([role, email]) => (
            <div
              key={email}
              className="flex justify-between rounded-lg bg-white/80 px-3 py-2"
            >
              <span className="font-medium text-slate-700">{role}</span>
              <span className="text-teal-800">{email}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-xl border border-teal-100 bg-white/80 px-3 py-3 text-[11px] leading-5 text-slate-600">
          <p className="font-semibold uppercase tracking-wide text-slate-500">
            Shared password
          </p>
          <p className="mt-1 font-medium text-slate-800">Password123!</p>
        </div>
        <p className="mt-3 text-center text-xs text-slate-500">
          Use quick login on the{" "}
          <Link href="/login" className="text-teal-700 underline">
            login page
          </Link>
        </p>
      </Card>
    </div>
  );
}
