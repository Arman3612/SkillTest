import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Code2,
  Cpu,
  Fingerprint,
  GitBranch,
  Layers,
  LayoutDashboard,
  Mic,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import HeroPreviewWindow from "../components/HeroPreviewWindow.jsx";
import Scroll3DStage from "../components/Scroll3DStage.jsx";
import SpotlightCard from "../components/SpotlightCard.jsx";

const MODULES = [
  {
    badge: "MODULE 01 // BUILDER",
    title: "GitHub & Code Oral Defense",
    description:
      "Submit a public GitHub repo or paste a module, defend 3–5 targeted architectural questions by voice or text, and earn a Proof-of-Work card.",
    routes: [
      "POST /api/builder/sessions",
      "GET /api/builder/sessions/[id]",
      "POST /api/builder/sessions/[id]/answer",
    ],
    href: "/builder",
    cta: "Launch Builder Portal",
    icon: Mic,
  },
  {
    badge: "MODULE 02 // EVALUATOR",
    title: "Code-Grounded AI Examiner",
    description:
      "Inspects repository trees and routes via Gemini Interactions API, detects hotspots, and scores explanations across 4 authenticity metrics.",
    routes: [
      "GET /api/evaluator/health",
      "POST /api/evaluator/analyze",
      "POST /api/evaluator/grade",
    ],
    href: "/builder",
    cta: "Inspect AI Engine",
    icon: Cpu,
  },
  {
    badge: "MODULE 03 // REVIEWER",
    title: "Judge & Recruiter Console",
    description:
      "Filter cohorts by track or risk level, audit full Q&A transcripts, verify SHA-256 hashes, and approve or flag submissions in real time.",
    routes: [
      "GET /api/reviewer/submissions",
      "PATCH /api/reviewer/submissions/[id]",
      "GET /api/reviewer/verify/[hash]",
    ],
    href: "/reviewer",
    cta: "Open Judge Console",
    icon: LayoutDashboard,
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Inspect Real Code",
    body: "Prioritizes routes, feature modules, and state logic directly from GitHub or pasted files.",
    icon: GitBranch,
  },
  {
    step: "02",
    title: "Defend Decisions Live",
    body: "Probes failure modes, concurrency limits, and architectural trade-offs via voice or text.",
    icon: Mic,
  },
  {
    step: "03",
    title: "Verify With SHA-256",
    body: "Issues a deterministic Proof-of-Work certificate and feeds the Judge Leaderboard.",
    icon: Fingerprint,
  },
];

export default function HomePage() {
  return (
    <div className="bg-white text-[#1d1d1f]">
      {/* Apple-Style Keynote Hero (White background + Black text + Rainbow accent heading + Studio Render) */}
      <section className="mx-auto max-w-6xl px-4 pb-12 pt-14 text-center sm:px-6 lg:px-8 lg:pt-20">
        <p className="code-font text-xs font-semibold uppercase tracking-[0.2em] text-[#6e6e73]">
          HackDays LPU · 03 Dec 2026
        </p>

        <h1 className="mx-auto mt-4 max-w-4xl text-4xl font-extrabold tracking-tight text-[#1d1d1f] sm:text-6xl lg:text-[64px] lg:leading-[1.05]">
          Code shows what shipped.
          <span className="mt-1 block">
            Defense proves{" "}
            <span className="rainbow-text">you built it.</span>
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#6e6e73] sm:text-lg">
          SkillTrace reads your actual repository, challenges your architectural and edge-case decisions in a 3-minute oral defense, and issues a verifiable Proof-of-Work certificate.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/builder"
            className="btn-apple-black group inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold"
          >
            <span>Start Oral Defense</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
          <Link
            href="/reviewer"
            className="group inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-7 py-3.5 text-sm font-semibold text-[#1d1d1f] transition-all duration-200 hover:-translate-y-0.5 hover:border-black hover:shadow-md"
          >
            <LayoutDashboard className="h-4 w-4 text-[#6e6e73] transition-colors group-hover:text-[#1d1d1f]" />
            <span>Open Judge Console</span>
          </Link>
        </div>

        {/* 3D Scroll Studio Hardware/Prism Showcase */}
        <Scroll3DStage className="mx-auto mt-12 max-w-5xl" maxTiltDeg={12} startScale={0.93}>
          <div className="glass-panel rainbow-border group relative overflow-hidden rounded-[32px] bg-white p-3 sm:p-4">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[24px] bg-white">
              <Image
                src="/images/hero-prism.jpg"
                alt="SkillTrace acoustic and code verification studio prism"
                fill
                priority
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
              {/* Floating Apple-style Glass Overlays */}
              <div className="apple-glass absolute left-4 top-4 hidden items-center gap-2 rounded-full border border-black/10 px-3.5 py-1.5 text-xs font-semibold text-[#1d1d1f] shadow-sm sm:flex">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span>AST + Oral Waveform Engine</span>
              </div>
              <div className="apple-glass absolute bottom-4 right-4 hidden items-center gap-2 rounded-full border border-black/10 px-4 py-1.5 text-xs font-semibold text-[#1d1d1f] shadow-sm sm:flex">
                <ShieldCheck className="h-4 w-4" />
                <span className="code-font">ST-9A4F2C81 · Score 90/100</span>
              </div>
            </div>
          </div>
        </Scroll3DStage>
      </section>

      {/* Editorial Workspace & 3-Step Bento Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-3xl">
          <p className="code-font text-xs font-semibold uppercase tracking-[0.18em] text-[#6e6e73]">
            Built For Authentic Builders
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#1d1d1f] sm:text-5xl">
            Every route inspected.{" "}
            <span className="rainbow-text">Every answer grounded.</span>
          </h2>
        </div>

        <div className="grid items-stretch gap-6 lg:grid-cols-12">
          {/* Left Studio Workspace Image with 3D Scroll */}
          <Scroll3DStage className="lg:col-span-7" maxTiltDeg={10} startScale={0.95}>
            <div className="apple-surface card-hover group relative h-full overflow-hidden rounded-[28px] p-4">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl">
                <Image
                  src="/images/workspace-studio.jpg"
                  alt="Minimalist developer desk with laptop and acoustic verification sphere"
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-2 pb-1">
                <div>
                  <h3 className="text-base font-bold text-[#1d1d1f]">
                    Zero Tutorial Copy-Paste Blindspots
                  </h3>
                  <p className="text-xs text-[#6e6e73]">
                    Inspects live GitHub repositories or pasted modules and probes exact file symbols.
                  </p>
                </div>
                <span className="code-font rounded-full border border-black/10 bg-white px-3 py-1 text-[11px] font-semibold text-[#1d1d1f]">
                  3-Min Defense
                </span>
              </div>
            </div>
          </Scroll3DStage>

          {/* Right 3 Stacked Steps */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            {WORKFLOW_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <SpotlightCard key={item.step} className="rounded-[24px] p-5">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#f5f5f7] text-[#1d1d1f]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="code-font text-[10px] font-bold uppercase tracking-widest text-[#6e6e73]">
                        STEP {item.step}
                      </span>
                      <h3 className="mt-0.5 text-base font-bold text-[#1d1d1f]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#6e6e73]">
                        {item.body}
                      </p>
                    </div>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3D Scroll Interactive Console Reveal */}
      <section className="bg-[#f5f5f7] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="code-font text-xs font-semibold uppercase tracking-[0.18em] text-[#6e6e73]">
                Interactive Console
              </p>
              <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#1d1d1f] sm:text-4xl">
                Explore the{" "}
                <span className="rainbow-text">Proof-of-Work Workspace.</span>
              </h2>
            </div>
            <Link
              href="/verify/st-lpu-101"
              className="group inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-[#1d1d1f] transition hover:border-black"
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>View Sample Certificate</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <Scroll3DStage maxTiltDeg={14} startScale={0.93}>
            <HeroPreviewWindow />
          </Scroll3DStage>
        </div>
      </section>

      {/* 3-Module Architecture Section */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#6e6e73]">
              <Layers className="h-3.5 w-3.5" />
              Modular Architecture
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#1d1d1f] sm:text-4xl">
              3 Independent Modules.{" "}
              <span className="rainbow-text">9 Dedicated Routes.</span>
            </h2>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <SpotlightCard
                key={mod.badge}
                className="flex flex-col justify-between rounded-[28px] p-6"
              >
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="code-font rounded-full border border-black/10 bg-[#f5f5f7] px-3 py-1 text-[10px] font-semibold text-[#1d1d1f]">
                        {mod.badge}
                      </span>
                      <Icon className="h-5 w-5 text-[#1d1d1f]" />
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-[#1d1d1f]">
                      {mod.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#6e6e73]">
                      {mod.description}
                    </p>

                    <div className="mt-4 space-y-1.5 rounded-2xl border border-black/5 bg-[#f5f5f7] p-3.5">
                      {mod.routes.map((route) => (
                        <div
                          key={route}
                          className="code-font flex items-center gap-2 truncate text-[11px] text-[#1d1d1f]"
                        >
                          <Terminal className="h-3 w-3 shrink-0 text-[#6e6e73]" />
                          <span className="truncate">{route}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Link
                    href={mod.href}
                    className="group mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0071e3] transition hover:text-[#005bb5]"
                  >
                    <span>{mod.cta}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </section>

      {/* Apple-Style Minimal Light Footer */}
      <footer className="border-t border-black/10 bg-[#f5f5f7]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-xs text-[#6e6e73] sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-[#1d1d1f]">
            <ShieldCheck className="h-4 w-4" />
            <span className="font-bold">SkillTrace</span>
            <span className="text-black/25">·</span>
            <span className="text-[#6e6e73]">HackDays LPU (03 Dec 2026)</span>
          </div>
          <div className="flex items-center gap-6 font-medium">
            <Link href="/builder" className="hover:text-[#1d1d1f]">
              Builder Defense
            </Link>
            <Link href="/reviewer" className="hover:text-[#1d1d1f]">
              Judge Console
            </Link>
            <Link href="/verify/st-lpu-101" className="hover:text-[#1d1d1f]">
              Sample Certificate
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
