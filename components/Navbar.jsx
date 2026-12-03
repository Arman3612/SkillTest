"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ShieldCheck, Cpu, LayoutDashboard, Terminal, ArrowUpRight } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const [health, setHealth] = useState(null);

  useEffect(() => {
    let active = true;
    fetch("/api/evaluator/health")
      .then((res) => res.json())
      .then((payload) => {
        if (active && payload?.success) {
          setHealth(payload.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const navItems = [
    { href: "/", label: "Overview", icon: Terminal },
    { href: "/builder", label: "Builder Defense", icon: Cpu },
    { href: "/reviewer", label: "Judge Console", icon: LayoutDashboard },
  ];

  return (
    <header className="apple-glass sticky top-0 z-40 border-b border-black/10">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1d1d1f] text-white shadow-sm transition duration-200 group-hover:scale-105 group-hover:bg-black">
            <ShieldCheck className="h-5 w-5 stroke-[2.2]" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-base font-extrabold tracking-tight text-[#1d1d1f]">
              SkillTrace
            </span>
            <span className="code-font hidden rounded-full border border-black/10 bg-[#f5f5f7] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#6e6e73] sm:inline-block">
              HackDays LPU
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-black/10 bg-[#f5f5f7] p-1 md:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  active
                    ? "bg-white text-[#1d1d1f] shadow-sm ring-1 ring-black/5"
                    : "text-[#6e6e73] hover:text-[#1d1d1f]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {health && (
            <div
              title={`Storage: ${health.storageMode} | Model: ${health.gemini?.model}`}
              className="hidden items-center gap-2 rounded-full border border-black/10 bg-[#f5f5f7] px-3 py-1.5 text-xs font-medium text-[#1d1d1f] lg:flex"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  health.gemini?.configured ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
              <span>
                {health.gemini?.configured ? "Gemini Live" : "Demo Ready"}
              </span>
            </div>
          )}

          <Link
            href="/builder"
            className="btn-apple-black group inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold sm:text-sm"
          >
            <span>Start Defense</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>

      {/* Mobile Nav */}
      <div className="flex items-center justify-around border-t border-black/5 px-2 py-2 md:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                active
                  ? "bg-[#1d1d1f] text-white"
                  : "text-[#6e6e73] hover:text-[#1d1d1f]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
