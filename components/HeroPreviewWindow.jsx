"use client";

import { useState } from "react";
import {
  Activity,
  Award,
  CheckCircle2,
  Cpu,
  FileCode2,
  GitBranch,
  LayoutDashboard,
  Mic,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

const TABS = [
  { id: "DEFENSE", label: "Live Defense", icon: Mic },
  { id: "HOTSPOTS", label: "Code Hotspots", icon: FileCode2 },
  { id: "COHORT", label: "Judge Feed", icon: LayoutDashboard },
];

export default function HeroPreviewWindow() {
  const [activeTab, setActiveTab] = useState("DEFENSE");

  return (
    <div className="glass-panel group relative mx-auto max-w-6xl overflow-hidden rounded-[28px] text-left">
      {/* Window Top Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 bg-[#fbfbfd] px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          <div className="ml-3 hidden items-center gap-2 rounded-lg border border-black/10 bg-white px-3 py-1 text-xs text-[#6e6e73] sm:flex">
            <Search className="h-3 w-3" />
            <span className="code-font">skilltrace.lpu/verify/ST-9A4F2C81</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#1d1d1f]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            Interactive Console
          </span>
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1d1d1f] text-[10px] font-bold text-white">
            AS
          </div>
        </div>
      </div>

      {/* App Body */}
      <div className="grid md:grid-cols-12">
        {/* Light Apple Sidebar */}
        <aside className="flex flex-row gap-1 border-b border-black/10 bg-[#f5f5f7] p-3 md:col-span-3 md:flex-col md:border-b-0 md:border-r md:p-4">
          <p className="mb-2 hidden px-2 text-[10px] font-semibold uppercase tracking-widest text-[#6e6e73] md:block">
            Inspector Views
          </p>
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-1 items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all md:flex-none ${
                  active
                    ? "bg-white text-[#1d1d1f] shadow-sm ring-1 ring-black/5"
                    : "text-[#6e6e73] hover:bg-white/60 hover:text-[#1d1d1f]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}

          {/* Crisp Light SVG Skill Polygon */}
          <div className="mt-4 hidden rounded-2xl border border-black/10 bg-white p-3.5 md:block">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[#6e6e73]">
              Competency Profile
            </p>
            <svg
              viewBox="0 0 120 120"
              className="mx-auto mt-2 h-28 w-28"
              aria-hidden="true"
            >
              <polygon
                points="60,12 108,60 60,108 12,60"
                fill="none"
                stroke="rgba(0,0,0,0.12)"
                strokeWidth="1"
              />
              <polygon
                points="60,28 92,60 60,92 28,60"
                fill="none"
                stroke="rgba(0,0,0,0.12)"
                strokeWidth="1"
              />
              <line x1="60" y1="12" x2="60" y2="108" stroke="rgba(0,0,0,0.08)" />
              <line x1="12" y1="60" x2="108" y2="60" stroke="rgba(0,0,0,0.08)" />
              <polygon
                points="60,17 102,60 60,103 20,60"
                fill="rgba(0, 113, 227, 0.14)"
                stroke="#1d1d1f"
                strokeWidth="1.8"
              />
            </svg>
            <div className="mt-1 flex items-center justify-between text-[10px] font-medium text-[#6e6e73]">
              <span>Arch 90</span>
              <span>Impl 88</span>
              <span>Auth 95</span>
            </div>
          </div>

          <div className="mt-auto hidden rounded-2xl border border-black/10 bg-white p-3.5 md:block">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-[#1d1d1f]">
              <GitBranch className="h-3.5 w-3.5" />
              <span className="truncate">campus-transit-pulse</span>
            </div>
            <p className="mt-1 text-[11px] text-[#6e6e73]">
              6 files inspected · Next.js + Redis
            </p>
          </div>
        </aside>

        {/* Main Interactive View */}
        <div className="space-y-5 bg-white p-5 sm:p-6 md:col-span-9">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="apple-surface card-hover rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#1d1d1f] shadow-sm">
                  <Award className="h-4 w-4" />
                </span>
                <svg width="56" height="20" viewBox="0 0 56 20" fill="none" aria-hidden="true">
                  <polyline
                    points="2,16 14,13 24,14 36,7 46,9 54,3"
                    stroke="#1d1d1f"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="mt-3 text-2xl font-extrabold text-[#1d1d1f]">90/100</div>
              <p className="text-[11px] text-[#6e6e73]">Proof-of-Work Score</p>
            </div>

            <div className="apple-surface card-hover rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#1d1d1f] shadow-sm">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <span className="rounded-full bg-[#1d1d1f] px-2.5 py-0.5 text-[10px] font-bold text-white">
                  LOW RISK
                </span>
              </div>
              <div className="mt-3 text-2xl font-extrabold text-[#1d1d1f]">95%</div>
              <p className="text-[11px] text-[#6e6e73]">Authenticity Confidence</p>
            </div>

            <div className="apple-surface card-hover rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#1d1d1f] shadow-sm">
                  <Cpu className="h-4 w-4" />
                </span>
                <span className="code-font rounded-md border border-black/10 bg-white px-2 py-0.5 text-[10px] font-semibold text-[#1d1d1f]">
                  Gemini 3.8
                </span>
              </div>
              <div className="mt-3 text-2xl font-extrabold text-[#1d1d1f]">2m 40s</div>
              <p className="text-[11px] text-[#6e6e73]">Oral Defense Time</p>
            </div>
          </div>

          {activeTab === "DEFENSE" && (
            <div className="space-y-3">
              <div className="apple-surface rounded-2xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="code-font rounded-md border border-black/10 bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#1d1d1f]">
                    Q1 · app/api/telemetry/stream/route.js
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verified Explanation
                  </span>
                </div>
                <p className="mt-2.5 text-sm font-semibold text-[#1d1d1f]">
                  “Why did you choose Server-Sent Events over WebSockets in route.js, and how do you prevent memory leaks when mobile clients drop?”
                </p>
                <div className="mt-3 rounded-xl border border-black/10 bg-white p-3 text-xs leading-relaxed text-[#424245]">
                  <span className="font-semibold text-[#1d1d1f]">Builder Answer: </span>
                  “Telemetry is one-way server-to-client, so SSE runs cleanly on AWS Lambda Function URLs without sticky WebSocket state. On <code className="code-font text-[#1d1d1f]">request.signal</code> abort we clear <code className="code-font text-[#1d1d1f]">setInterval</code> and unsubscribe.”
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="apple-surface rounded-2xl p-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1d1d1f]">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    Verified Strengths
                  </div>
                  <p className="mt-1.5 text-xs text-[#6e6e73]">
                    Clear protocol justification & explicit AbortSignal stream cleanup.
                  </p>
                </div>
                <div className="apple-surface rounded-2xl p-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1d1d1f]">
                    <ShieldAlert className="h-4 w-4 text-amber-600" />
                    Flagged Concept Gap
                  </div>
                  <p className="mt-1.5 text-xs text-[#6e6e73]">
                    Add timestamp staleness penalty when shuttle pauses at gate.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "HOTSPOTS" && (
            <div className="space-y-2.5">
              {[
                {
                  file: "app/api/telemetry/stream/route.js",
                  note: "SSE interval lifecycle & AbortSignal cleanup surface",
                  tag: "Concurrency",
                },
                {
                  file: "lib/eta-kalman.js",
                  note: "Velocity decay state assumption when GPS delta = 0",
                  tag: "Edge Case",
                },
                {
                  file: "features/shuttle/redis-pub.js",
                  note: "Fallback behavior when pub/sub connection drops",
                  tag: "Resilience",
                },
              ].map((spot) => (
                <div
                  key={spot.file}
                  className="apple-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3.5"
                >
                  <div>
                    <p className="code-font text-xs font-semibold text-[#1d1d1f]">
                      {spot.file}
                    </p>
                    <p className="mt-0.5 text-xs text-[#6e6e73]">{spot.note}</p>
                  </div>
                  <span className="rounded-full border border-black/10 bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#1d1d1f]">
                    {spot.tag}
                  </span>
                </div>
              ))}
            </div>
          )}

          {activeTab === "COHORT" && (
            <div className="space-y-2.5">
              {[
                {
                  initials: "AS",
                  name: "Aarav Sharma",
                  repo: "campus-transit-pulse",
                  score: 90,
                  status: "VERIFIED",
                  tone: "bg-[#1d1d1f] text-white",
                },
                {
                  initials: "RV",
                  name: "Riya Verma",
                  repo: "agri-leaf-triage-worker",
                  score: 46,
                  status: "FOLLOW_UP",
                  tone: "border border-black/15 bg-white text-[#1d1d1f]",
                },
              ].map((row) => (
                <div
                  key={row.name}
                  className="apple-surface flex items-center justify-between rounded-2xl p-3.5"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1d1d1f] text-xs font-bold text-white">
                      {row.initials}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#1d1d1f]">{row.name}</p>
                      <p className="code-font text-[11px] text-[#6e6e73]">
                        {row.repo}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${row.tone}`}>
                      {row.status}
                    </span>
                    <span className="flex items-center gap-1 text-sm font-extrabold text-[#1d1d1f]">
                      <Activity className="h-3.5 w-3.5" />
                      {row.score}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
