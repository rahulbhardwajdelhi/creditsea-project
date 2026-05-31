"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth, canAccessModule, isExecutive } from "@/context/AuthContext";
import { Card } from "@/components/ui";

const MODULES = [
  {
    id: "sales" as const,
    title: "Sales",
    desc: "Leads — registered users who haven't applied yet",
    href: "/dashboard/sales",
  },
  {
    id: "sanction" as const,
    title: "Sanction",
    desc: "Review APPLIED loans — approve or reject",
    href: "/dashboard/sanction",
  },
  {
    id: "disbursement" as const,
    title: "Disbursement",
    desc: "Release funds for SANCTIONED loans",
    href: "/dashboard/disbursement",
  },
  {
    id: "collection" as const,
    title: "Collection",
    desc: "Record payments on DISBURSED loans",
    href: "/dashboard/collection",
  },
];

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user || !isExecutive(user.role)) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  if (loading || !user) return <p className="text-slate-500">Loading...</p>;

  const visible = MODULES.filter((m) => canAccessModule(user.role, m.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Operations Dashboard</h1>
        <p className="text-slate-600">
          Signed in as <span className="capitalize">{user.role}</span>
          {user.role === "admin" && " — all modules visible"}
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {visible.map((m) => (
          <Link key={m.id} href={m.href}>
            <Card className="h-full transition hover:border-indigo-300 hover:shadow-md">
              <h2 className="text-lg font-semibold text-indigo-700">{m.title}</h2>
              <p className="mt-2 text-sm text-slate-600">{m.desc}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
