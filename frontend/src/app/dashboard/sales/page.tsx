"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth, canAccessModule } from "@/context/AuthContext";
import { api } from "@/lib/api";
import type { Lead } from "@/lib/types";
import { Card } from "@/components/ui";

export default function SalesPage() {
  const { user, token, loading: authLoading } = useAuth();
  const router = useRouter();
  const [leads, setLeads] = useState<Lead[]>([]);

  useEffect(() => {
    if (authLoading) return;
    if (!user || !canAccessModule(user.role, "sales")) {
      router.replace("/dashboard");
      return;
    }
    if (token) api.salesLeads(token).then((r) => setLeads(r.leads));
  }, [user, token, authLoading, router]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/dashboard" className="text-sm text-indigo-600 hover:underline">
          ← Dashboard
        </Link>
        <h1 className="text-2xl font-bold">Sales — Leads</h1>
      </div>
      {leads.length === 0 ? (
        <Card>
          <p className="text-slate-500">No leads right now. All registered borrowers have applied.</p>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Profile</th>
                <th className="px-4 py-3">BRE</th>
                <th className="px-4 py-3">Registered</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id} className="border-b">
                  <td className="px-4 py-3">{l.fullName}</td>
                  <td className="px-4 py-3">{l.email}</td>
                  <td className="px-4 py-3">
                    {l.profileCompleted ? "Done" : "Pending"}
                  </td>
                  <td className="px-4 py-3">
                    {l.brePassed ? (
                      <span className="text-emerald-600">Passed</span>
                    ) : (
                      <span className="text-amber-600">Not passed</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {new Date(l.registeredAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
