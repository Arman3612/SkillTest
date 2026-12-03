import Link from "next/link";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  GitBranch,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { verifyCertificate } from "../../../features/reviewer/reviewer-service.js";
import { TRACK_LABELS } from "../../../lib/domain-contracts.js";

export const dynamic = "force-dynamic";

export default async function VerifyCertificatePage({ params }) {
  const { sessionId } = await params;

  let certificate = null;
  try {
    certificate = await verifyCertificate(sessionId);
  } catch {
    certificate = null;
  }

  if (!certificate) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="glass-panel rounded-3xl p-10">
          <ShieldAlert className="mx-auto h-10 w-10 text-[#1d1d1f]" />
          <h1 className="mt-4 text-2xl font-bold text-[#1d1d1f]">
            Verification Record Not Found
          </h1>
          <p className="mt-2 text-sm text-[#6e6e73]">
            No Proof-of-Work certificate matched ID or hash “{sessionId}”.
          </p>
          <Link
            href="/reviewer"
            className="btn-apple-black mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
          >
            Back to Judge Console
          </Link>
        </div>
      </div>
    );
  }

  const score = certificate.summary?.proofScore || 0;
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/reviewer"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6e6e73] transition hover:text-[#1d1d1f]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Judge Console
      </Link>

      <div className="glass-panel rainbow-border overflow-hidden rounded-[28px]">
        <div className="border-b border-black/10 bg-[#f5f5f7] p-8">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1d1d1f] text-white">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <p className="code-font text-[11px] font-semibold uppercase tracking-widest text-[#6e6e73]">
                  SkillTrace Proof-of-Work Certificate
                </p>
                <h1 className="text-2xl font-extrabold text-[#1d1d1f]">
                  {certificate.builderName}
                </h1>
                <span className="code-font text-xs text-[#6e6e73]">
                  {certificate.summary?.verificationHash || "PENDING"}
                </span>
              </div>
            </div>

            <div className="relative flex h-24 w-24 items-center justify-center">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 80 80">
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  fill="none"
                  stroke="rgba(0,0,0,0.1)"
                  strokeWidth="5"
                />
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  fill="none"
                  stroke="#1d1d1f"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                />
              </svg>
              <div className="absolute text-center">
                <div className="text-xl font-extrabold text-[#1d1d1f]">{score}</div>
                <div className="text-[10px] text-[#6e6e73]">/100</div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6 bg-white p-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="apple-surface rounded-2xl p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#6e6e73]">
                Project / Repo
              </p>
              <div className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#1d1d1f]">
                <GitBranch className="h-4 w-4" />
                <span className="truncate">{certificate.repoTitle}</span>
              </div>
            </div>
            <div className="apple-surface rounded-2xl p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#6e6e73]">
                Track & Risk
              </p>
              <p className="mt-1 text-sm font-semibold text-[#1d1d1f]">
                {TRACK_LABELS[certificate.track] || certificate.track} ·{" "}
                {certificate.summary?.authenticityRisk} RISK
              </p>
            </div>
            <div className="apple-surface rounded-2xl p-4">
              <p className="text-[11px] uppercase tracking-wider text-[#6e6e73]">
                Judge Status
              </p>
              <div className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#1d1d1f]">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>{certificate.reviewDecision}</span>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            {Object.entries(certificate.summary?.dimensions || {}).map(
              ([dim, val]) => (
                <div
                  key={dim}
                  className="apple-surface rounded-2xl p-4 text-center"
                >
                  <p className="text-xs capitalize text-[#6e6e73]">{dim}</p>
                  <p className="mt-1 text-2xl font-bold text-[#1d1d1f]">{val}%</p>
                </div>
              )
            )}
          </div>

          <div className="apple-surface rounded-2xl p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6e6e73]">
              Verified Strengths
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {certificate.summary?.strengths?.length > 0 ? (
                certificate.summary.strengths.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-1 text-xs font-medium text-[#1d1d1f]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    {s}
                  </span>
                ))
              ) : (
                <span className="text-xs text-[#86868b]">
                  No verified strengths recorded yet.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
