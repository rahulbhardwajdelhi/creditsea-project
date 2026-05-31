"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Button } from "./ui";

export function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const tabClass = (active: boolean) =>
    active
      ? "rounded-full bg-teal-100 px-3 py-1 font-semibold text-teal-900"
      : "font-medium text-slate-700 hover:text-teal-700";

  return (
    <header className="sticky top-0 z-50 border-b border-white/50 glass">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-sm font-bold text-white">
            CS
          </span>
          <span className="text-lg font-bold text-slate-900">
            Credit<span className="text-teal-700">Sea</span> LMS
          </span>
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          {user ? (
            <>
              <span className="hidden text-slate-600 sm:inline">{user.email}</span>
              <span className="rounded-full bg-teal-100 px-2.5 py-1 text-xs font-semibold capitalize text-teal-900">
                {user.role}
              </span>
              {user.role === "borrower" ? (
                <Link
                  href="/apply"
                  className={tabClass(pathname === "/apply")}
                >
                  Application
                </Link>
              ) : (
                <Link
                  href="/dashboard"
                  className={tabClass(pathname.startsWith("/dashboard"))}
                >
                  Dashboard
                </Link>
              )}
              <Button variant="ghost" onClick={logout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link href="/login" className={tabClass(pathname === "/login")}>
                Login
              </Link>
              <Link href="/signup">
                <Button>Get started</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
