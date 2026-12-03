"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ExternalLink,
  Filter,
  LayoutDashboard,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  REVIEW_DECISIONS,
  RISK_LEVELS,
  TRACK_LABELS,
} from "../../lib/domain-contracts.js";

function riskBadgeClass(risk) {
  if (risk === RISK_LEVELS.LOW) {
    return "border-emerald-200 bg-emerald-50 text-emerald-800";
  }
  if (risk === RISK_LEVELS.MEDIUM) {
    return "border-amber-200 bg-amber-50 text-amber-800";
  }
  return "border-rose-200 bg-rose-50 text-rose-800";
}

function decisionBadgeClass(decision) {
  if (decision === REVIEW_DECISIONS.VERIFIED) {
    return "bg-[#1d1d1f] text-white";
  }
  if (decision === REVIEW_DECISIONS.FOLLOW_UP) {
    return "border border-black/15 bg-white text-[#1d1d1f]";
  }
  if (decision === REVIEW_DECISIONS.REJECTED) {
    return "bg-rose-100 text-rose-800";
  }
  return "bg-[#e5e5ea] text-[#424245]";
}

export default function ReviewerDashboard() {
  const [stats, setStats] = useState({
    totalSubmissions: 0,
    verifiedCount: 0,
    flaggedCount: 0,
    averageProofScore: 0,
  });
  const [submissions, setSubmissions] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [track, setTrack] = useState("");
  const [risk, setRisk] = useState("");
  const [search, setSearch] = useState("");
  const [notesById, setNotesById] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingDecision, setSavingDecision] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (track) params.set("track", track);
      if (risk) params.set("risk", risk);
      if (search.trim()) params.set("search", search.trim());

      const res = await fetch(`/api/reviewer/submissions?${params.toString()}`);
      const payload = await res.json();
      if (payload?.success) {
        setStats(payload.data.stats);
        setSubmissions(payload.data.submissions);
        if (payload.data.submissions.length > 0) {
          setSelectedId((prev) =>
            payload.data.submissions.some((s) => s.id === prev)
              ? prev
              : payload.data.submissions[0].id
          );
        } else {
          setSelectedId(null);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [track, risk, search]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (track) params.set("track", track);
    if (risk) params.set("risk", risk);
    if (search.trim()) params.set("search", search.trim());

    fetch(`/api/reviewer/submissions?${params.toString()}`)
      .then((res) => res.json())
      .then((payload) => {
        if (!active || !payload?.success) return;
        setStats(payload.data.stats);
        setSubmissions(payload.data.submissions);
        if (payload.data.submissions.length > 0) {
          setSelectedId((prev) =>
            payload.data.submissions.some((s) => s.id === prev)
              ? prev
              : payload.data.submissions[0].id
          );
        } else {
          setSelectedId(null);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [track, risk, search]);

  const selected = submissions.find((s) => s.id === selectedId) || null;
  const noteInput = selected
    ? (notesById[selected.id] ?? selected.reviewerNote ?? "")
    : "";

  async function handleDecision(decision) {
    if (!selected) return;
    setSavingDecision(true);
    try {
      const res = await fetch(`/api/reviewer/submissions/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, note: noteInput }),
      });
      const payload = await res.json();
      if (payload?.success) {
        await loadDashboard();
      }
    } finally {
      setSavingDecision(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="code-font inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#f5f5f7] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#1d1d1f]">
            <LayoutDashboard className="h-3.5 w-3.5" />
            Module 03 // Judge & Recruiter Console
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1d1d1f] sm:text-4xl">
            Proof-of-Work{" "}
            <span className="rainbow-text">Leaderboard.</span>
          </h1>
          <p className="mt-1.5 text-sm text-[#6e6e73]">
            Audit oral-defense transcripts, catch copy-paste risks early, and verify authentic builders.
          </p>
        </div>

        <button
          type="button"
          onClick={loadDashboard}
          className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-[#1d1d1f] transition hover:border-black"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Cohort
        </button>
      </div>

      {/* KPI Strip */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Builders", value: stats.totalSubmissions, icon: Users },
          { label: "Verified Proof Cards", value: stats.verifiedCount, icon: ShieldCheck },
          { label: "High-Risk Flagged", value: stats.flaggedCount, icon: ShieldAlert },
          { label: "Cohort Avg Score", value: `${stats.averageProofScore}%`, icon: Award },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="apple-surface card-hover rounded-3xl p-5">
              <div className="flex items-center justify-between text-xs text-[#6e6e73]">
                <span className="font-medium">{card.label}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#1d1d1f] shadow-sm">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-2.5 text-3xl font-extrabold text-[#1d1d1f]">
                {card.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="glass-panel mb-6 flex flex-wrap items-center gap-3 rounded-2xl p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-[#86868b]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search builder, repo, or ST- hash..."
            className="w-full rounded-xl border border-black/10 bg-[#f5f5f7] py-2 pl-10 pr-4 text-sm text-[#1d1d1f] placeholder:text-[#86868b] focus:border-[#1d1d1f] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-[#6e6e73]" />
          <select
            value={track}
            onChange={(e) => setTrack(e.target.value)}
            className="rounded-xl border border-black/10 bg-[#f5f5f7] px-3 py-2 text-xs font-medium text-[#1d1d1f] focus:border-[#1d1d1f] focus:outline-none"
          >
            <option value="">All Tracks</option>
            {Object.entries(TRACK_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>

          <select
            value={risk}
            onChange={(e) => setRisk(e.target.value)}
            className="rounded-xl border border-black/10 bg-[#f5f5f7] px-3 py-2 text-xs font-medium text-[#1d1d1f] focus:border-[#1d1d1f] focus:outline-none"
          >
            <option value="">All Risk Levels</option>
            <option value="LOW">Low Risk</option>
            <option value="MEDIUM">Medium Risk</option>
            <option value="HIGH">High Risk</option>
          </select>
        </div>
      </div>

      {/* Split View */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          {submissions.length === 0 ? (
            <div className="glass-panel rounded-3xl p-8 text-center text-sm text-[#6e6e73]">
              No builder submissions match the current filters.
            </div>
          ) : (
            submissions.map((item) => {
              const initials = item.builderName
                .split(/\s+/)
                .slice(0, 2)
                .map((p) => p[0]?.toUpperCase() || "")
                .join("");

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`glass-panel card-hover w-full rounded-2xl p-4 text-left ${
                    selectedId === item.id
                      ? "border-[#1d1d1f] ring-2 ring-[#1d1d1f]/15"
                      : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1d1d1f] text-xs font-extrabold text-white">
                        {initials || "ST"}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#1d1d1f]">
                            {item.builderName}
                          </span>
                          <span className="text-xs text-[#6e6e73]">
                            {item.builderHandle}
                          </span>
                        </div>
                        <p className="code-font mt-1 text-xs text-[#424245]">
                          {item.repoTitle}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-extrabold text-[#1d1d1f]">
                        {item.summary?.proofScore || 0}
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-[#6e6e73]">
                        Proof Score
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${riskBadgeClass(
                        item.summary?.authenticityRisk
                      )}`}
                    >
                      {item.summary?.authenticityRisk || "MEDIUM"} RISK
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${decisionBadgeClass(
                        item.reviewDecision
                      )}`}
                    >
                      {item.reviewDecision}
                    </span>
                    <span className="ml-auto text-[11px] text-[#6e6e73]">
                      {TRACK_LABELS[item.track] || item.track}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="lg:col-span-7">
          {selected ? (
            <div className="glass-panel space-y-6 rounded-3xl p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black/10 pb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-[#1d1d1f]">
                      {selected.builderName}
                    </h2>
                    <span className="code-font text-xs text-[#6e6e73]">
                      {selected.summary?.verificationHash || selected.id}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#6e6e73]">
                    {selected.analysis?.summary}
                  </p>
                </div>

                <Link
                  href={`/verify/${selected.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-[#f5f5f7] px-3.5 py-1.5 text-xs font-semibold text-[#1d1d1f] transition hover:border-black"
                >
                  Certificate Page
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {Object.entries(selected.summary?.dimensions || {}).map(
                  ([key, val]) => (
                    <div
                      key={key}
                      className="apple-surface rounded-2xl p-3.5"
                    >
                      <div className="flex justify-between text-xs capitalize text-[#424245]">
                        <span>{key}</span>
                        <span className="code-font font-bold text-[#1d1d1f]">
                          {val}%
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 rounded-full bg-black/10">
                        <div
                          className="h-1.5 rounded-full bg-[#1d1d1f]"
                          style={{ width: `${val}%` }}
                        />
                      </div>
                    </div>
                  )
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4" />
                    Verified Strengths
                  </div>
                  <ul className="mt-2 space-y-1 text-xs text-[#424245]">
                    {selected.summary?.strengths?.length > 0 ? (
                      selected.summary.strengths.map((s) => (
                        <li key={s}>• {s}</li>
                      ))
                    ) : (
                      <li className="text-[#86868b]">None recorded yet.</li>
                    )}
                  </ul>
                </div>

                <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-800">
                    <AlertTriangle className="h-4 w-4" />
                    Concept Gaps & Flags
                  </div>
                  <ul className="mt-2 space-y-1 text-xs text-[#424245]">
                    {selected.summary?.conceptGaps?.length > 0 ? (
                      selected.summary.conceptGaps.map((g) => (
                        <li key={g}>• {g}</li>
                      ))
                    ) : (
                      <li className="text-[#86868b]">No major gaps flagged.</li>
                    )}
                  </ul>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6e6e73]">
                  Oral Defense Transcript
                </h3>
                {selected.evaluations.map((ev) => {
                  const q = selected.questions.find(
                    (item) => item.index === ev.questionIndex
                  );
                  return (
                    <div
                      key={ev.questionIndex}
                      className="apple-surface rounded-2xl p-4 text-xs"
                    >
                      <div className="flex justify-between font-semibold text-[#1d1d1f]">
                        <span>
                          Q{ev.questionIndex}: {q?.focusFile}
                        </span>
                        <span>Auth {ev.scores.authenticity}/100</span>
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-[#1d1d1f]">
                        {q?.question}
                      </p>
                      <p className="mt-2 text-[#424245]">“{ev.answer}”</p>
                      <p className="mt-2 text-[#6e6e73]">
                        Verdict: {ev.verdict}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-black/10 pt-5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6e6e73]">
                  Judge / Recruiter Notes
                </label>
                <textarea
                  rows={2}
                  value={noteInput}
                  onChange={(e) => {
                    const value = e.target.value;
                    setNotesById((prev) => ({ ...prev, [selected.id]: value }));
                  }}
                  placeholder="Optional feedback or live-demo follow-up notes..."
                  className="mt-2 w-full rounded-xl border border-black/10 bg-[#f5f5f7] p-3 text-xs text-[#1d1d1f] placeholder:text-[#86868b] focus:border-[#1d1d1f] focus:bg-white focus:outline-none"
                />
                <div className="mt-3 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    disabled={savingDecision}
                    onClick={() => handleDecision(REVIEW_DECISIONS.VERIFIED)}
                    className="btn-apple-black rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-60"
                  >
                    Approve & Verify
                  </button>
                  <button
                    type="button"
                    disabled={savingDecision}
                    onClick={() => handleDecision(REVIEW_DECISIONS.FOLLOW_UP)}
                    className="rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-[#1d1d1f] transition hover:border-black disabled:opacity-60"
                  >
                    Request Live Follow-Up
                  </button>
                  <button
                    type="button"
                    disabled={savingDecision}
                    onClick={() => handleDecision(REVIEW_DECISIONS.REJECTED)}
                    className="rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-panel rounded-3xl p-10 text-center text-sm text-[#6e6e73]">
              Select a submission from the leaderboard to inspect its Proof-of-Work dossier.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
