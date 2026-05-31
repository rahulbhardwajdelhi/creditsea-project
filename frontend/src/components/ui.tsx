import { ReactNode } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`glass rounded-2xl p-6 ${className}`}
    >
      {children}
    </div>
  );
}

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
}) {
  const base =
    "inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary:
      "bg-teal-700 text-white shadow-md shadow-teal-700/25 hover:bg-teal-800",
    secondary:
      "border-2 border-slate-200 bg-white text-slate-800 hover:border-teal-300 hover:bg-teal-50",
    danger: "bg-red-600 text-white hover:bg-red-700",
    ghost: "text-slate-600 hover:bg-white/80",
  };
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Input({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return (
    <label className="block text-sm">
      {label && (
        <span className="mb-1.5 block font-medium text-slate-700">{label}</span>
      )}
      <input
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-900 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
        {...props}
      />
    </label>
  );
}

export function Select({
  label,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  return (
    <label className="block text-sm">
      {label && (
        <span className="mb-1.5 block font-medium text-slate-700">{label}</span>
      )}
      <select
        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm focus:border-teal-500 focus:outline-none"
        {...props}
      >
        {children}
      </select>
    </label>
  );
}

export function Alert({
  type = "error",
  children,
}: {
  type?: "error" | "success" | "info";
  children: ReactNode;
}) {
  const styles = {
    error: "bg-red-50 text-red-900 border-red-200",
    success: "bg-emerald-50 text-emerald-900 border-emerald-200",
    info: "bg-sky-50 text-sky-900 border-sky-200",
  };
  return (
    <div className={`rounded-xl border px-4 py-3 text-sm ${styles[type]}`}>
      {children}
    </div>
  );
}

export function Badge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    APPLIED: "bg-amber-100 text-amber-900 ring-1 ring-amber-200",
    SANCTIONED: "bg-blue-100 text-blue-900 ring-1 ring-blue-200",
    DISBURSED: "bg-indigo-100 text-indigo-900 ring-1 ring-indigo-200",
    CLOSED: "bg-emerald-100 text-emerald-900 ring-1 ring-emerald-200",
    REJECTED: "bg-red-100 text-red-900 ring-1 ring-red-200",
  };
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
        colors[status] || "bg-slate-100 text-slate-700"
      }`}
    >
      {status}
    </span>
  );
}

export function formatINR(n: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
}

export function Spinner() {
  return (
    <div className="flex justify-center py-12">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-teal-200 border-t-teal-700" />
    </div>
  );
}
