"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Code2,
  Cpu,
  ExternalLink,
  GitBranch,
  Loader2,
  Mic,
  MicOff,
  Play,
  Send,
  Terminal,
  Volume2,
} from "lucide-react";
import { TRACK_LABELS } from "../../lib/domain-contracts.js";

const SAMPLE_SNIPPET = `// app/api/bookings/route.js — Peak-hour slot reservation handler
import { NextResponse } from "next/server";

const activeLocks = new Map();

export async function POST(request) {
  const { studentId, slotId } = await request.json();
  if (!studentId || !slotId) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const lockKey = \`\${slotId}:\${studentId}\`;
  if (activeLocks.has(lockKey)) {
    return NextResponse.json({ error: "Duplicate request" }, { status: 409 });
  }

  activeLocks.set(lockKey, Date.now());
  try {
    // Persist reservation with optimistic version check
    return NextResponse.json({ reserved: true, slotId, studentId }, { status: 201 });
  } finally {
    activeLocks.delete(lockKey);
  }
}`;

export default function BuilderWorkbench() {
  const [builderName, setBuilderName] = useState("");
  const [builderHandle, setBuilderHandle] = useState("");
  const [track, setTrack] = useState("FULLSTACK");
  const [sourceTab, setSourceTab] = useState("GITHUB");
  const [repoUrl, setRepoUrl] = useState("");
  const [snippetTitle, setSnippetTitle] = useState("app/api/bookings/route.js");
  const [codeSnippet, setCodeSnippet] = useState("");
  const [questionCount, setQuestionCount] = useState(3);
  const [demoMode, setDemoMode] = useState(false);
  const [geminiConfigured, setGeminiConfigured] = useState(true);

  const [session, setSession] = useState(null);
  const [answerText, setAnswerText] = useState("");
  const [loadingStart, setLoadingStart] = useState(false);
  const [loadingAnswer, setLoadingAnswer] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isListening, setIsListening] = useState(false);

  const recognitionRef = useRef(null);

  useEffect(() => {
    fetch("/api/evaluator/health")
      .then((res) => res.json())
      .then((payload) => {
        if (payload?.success) {
          const configured = Boolean(payload.data?.gemini?.configured);
          setGeminiConfigured(configured);
          if (!configured) {
            setDemoMode(true);
          }
        }
      })
      .catch(() => {});
  }, []);

  const currentQuestion = session
    ? session.questions.find(
        (q) => !session.evaluations.some((e) => e.questionIndex === q.index)
      ) || null
    : null;

  const isCompleted =
    session && session.evaluations.length >= session.questions.length;

  async function handleStartDefense(event) {
    event.preventDefault();
    setErrorMsg("");
    setLoadingStart(true);

    try {
      const payload = {
        builderName,
        builderHandle,
        track,
        questionCount,
        demoMode,
        ...(sourceTab === "GITHUB"
          ? { repoUrl }
          : { snippetTitle, codeSnippet }),
      };

      const res = await fetch("/api/builder/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data?.error?.message || "Failed to initialize defense.");
        return;
      }

      setSession(data.data.session);
      setAnswerText("");
    } catch {
      setErrorMsg("Network error while contacting SkillTrace API.");
    } finally {
      setLoadingStart(false);
    }
  }

  async function handleSubmitAnswer(event) {
    event.preventDefault();
    if (!session || !currentQuestion) return;

    setErrorMsg("");
    setLoadingAnswer(true);

    try {
      const res = await fetch(`/api/builder/sessions/${session.id}/answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionIndex: currentQuestion.index,
          answer: answerText,
          demoMode,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data?.error?.message || "Could not evaluate answer.");
        return;
      }

      setSession(data.data.session);
      setAnswerText("");
    } catch {
      setErrorMsg("Network error while grading oral defense.");
    } finally {
      setLoadingAnswer(false);
    }
  }

  function speakQuestion(text) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.02;
    window.speechSynthesis.speak(utterance);
  }

  function toggleVoiceDictation() {
    if (typeof window === "undefined") return;
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setErrorMsg(
        "Live browser mic dictation is unavailable in this browser. Please type your oral defense explanation."
      );
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.continuous = true;

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        if (event.results[i].isFinal) {
          transcript += `${event.results[i][0].transcript} `;
        }
      }
      if (transcript.trim()) {
        setAnswerText((prev) => `${prev ? `${prev} ` : ""}${transcript.trim()}`);
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="code-font inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#f5f5f7] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#1d1d1f]">
            <Cpu className="h-3.5 w-3.5" />
            Module 01 & 02 // Builder Oral Defense
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1d1d1f] sm:text-4xl">
            Defend Your{" "}
            <span className="rainbow-text">Codebase.</span>
          </h1>
          <p className="mt-1.5 text-sm text-[#6e6e73]">
            Submit a public GitHub repo or paste your core route/module. SkillTrace inspects your code and challenges your architectural reasoning.
          </p>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-full border border-black/10 bg-[#f5f5f7] px-4 py-2 text-xs font-medium text-[#1d1d1f] transition hover:border-black/25">
          <input
            type="checkbox"
            checked={demoMode}
            onChange={(e) => setDemoMode(e.target.checked)}
            className="h-4 w-4 rounded accent-[#1d1d1f]"
          />
          <span>
            Demo Simulation Mode{" "}
            {!geminiConfigured && (
              <span className="text-[#6e6e73]">(No GEMINI_API_KEY)</span>
            )}
          </span>
        </label>
      </div>

      {/* 3-Step Visual Progress Stepper */}
      <div className="mb-7 grid grid-cols-3 gap-3">
        {[
          {
            step: "01",
            label: "Code Inspection",
            done: Boolean(session),
            active: !session,
          },
          {
            step: "02",
            label: "Oral Defense",
            done: Boolean(isCompleted),
            active: Boolean(session && !isCompleted),
          },
          {
            step: "03",
            label: "Proof Certificate",
            done: Boolean(isCompleted),
            active: Boolean(isCompleted),
          },
        ].map((item) => (
          <div
            key={item.step}
            className={`rounded-2xl border px-4 py-3 transition-all ${
              item.active
                ? "rainbow-border bg-white shadow-sm"
                : item.done
                  ? "border-black/15 bg-[#f5f5f7]"
                  : "border-black/5 bg-[#fbfbfd]"
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="code-font text-[#6e6e73]">STEP {item.step}</span>
              {item.done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
            </div>
            <p className="mt-1 text-xs font-bold text-[#1d1d1f] sm:text-sm">
              {item.label}
            </p>
          </div>
        ))}
      </div>

      {errorMsg && (
        <div className="mb-6 flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {!session ? (
        <form
          onSubmit={handleStartDefense}
          className="glass-panel grid gap-6 rounded-[28px] p-6 sm:p-8 lg:grid-cols-12"
        >
          <div className="space-y-5 lg:col-span-5">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#6e6e73]">
                Builder Full Name *
              </label>
              <input
                type="text"
                required
                value={builderName}
                onChange={(e) => setBuilderName(e.target.value)}
                placeholder="e.g. Khushnudi Mumtaz"
                className="mt-1.5 w-full rounded-xl border border-black/10 bg-[#f5f5f7] px-4 py-2.5 text-sm text-[#1d1d1f] placeholder:text-[#86868b] focus:border-[#1d1d1f] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6e6e73]">
                  GitHub / Handle
                </label>
                <input
                  type="text"
                  value={builderHandle}
                  onChange={(e) => setBuilderHandle(e.target.value)}
                  placeholder="@builder-handle"
                  className="mt-1.5 w-full rounded-xl border border-black/10 bg-[#f5f5f7] px-4 py-2.5 text-sm text-[#1d1d1f] placeholder:text-[#86868b] focus:border-[#1d1d1f] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6e6e73]">
                  Hackathon Track
                </label>
                <select
                  value={track}
                  onChange={(e) => setTrack(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-black/10 bg-[#f5f5f7] px-3 py-2.5 text-sm text-[#1d1d1f] focus:border-[#1d1d1f] focus:bg-white focus:outline-none"
                >
                  {Object.entries(TRACK_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#6e6e73]">
                Defense Questions ({questionCount})
              </label>
              <input
                type="range"
                min={2}
                max={5}
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="mt-2 w-full accent-[#1d1d1f]"
              />
              <div className="mt-1 flex justify-between text-[11px] text-[#6e6e73]">
                <span>2 Quick</span>
                <span>3 Standard</span>
                <span>5 Deep Audit</span>
              </div>
            </div>

            <div className="apple-surface rounded-2xl p-4 text-xs leading-relaxed text-[#6e6e73]">
              <div className="flex items-center gap-2 font-semibold text-[#1d1d1f]">
                <Terminal className="h-4 w-4" />
                How SkillTrace Probes Authenticity
              </div>
              <p className="mt-1.5">
                Questions target exact files, async locks, and edge cases in your submission—generic textbook answers score low on authenticity.
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between space-y-5 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-full border border-black/10 bg-[#f5f5f7] p-1">
                  <button
                    type="button"
                    onClick={() => setSourceTab("GITHUB")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      sourceTab === "GITHUB"
                        ? "bg-white text-[#1d1d1f] shadow-sm"
                        : "text-[#6e6e73] hover:text-[#1d1d1f]"
                    }`}
                  >
                    <GitBranch className="h-3.5 w-3.5" />
                    Public GitHub Repo
                  </button>
                  <button
                    type="button"
                    onClick={() => setSourceTab("SNIPPET")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      sourceTab === "SNIPPET"
                        ? "bg-white text-[#1d1d1f] shadow-sm"
                        : "text-[#6e6e73] hover:text-[#1d1d1f]"
                    }`}
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    Paste Code Snippet
                  </button>
                </div>

                {sourceTab === "SNIPPET" && (
                  <button
                    type="button"
                    onClick={() => {
                      setSnippetTitle("app/api/bookings/route.js");
                      setCodeSnippet(SAMPLE_SNIPPET);
                    }}
                    className="text-xs font-semibold text-[#0071e3] hover:underline"
                  >
                    Load Sample HackDays Code
                  </button>
                )}
              </div>

              {sourceTab === "GITHUB" ? (
                <div className="mt-4 space-y-3">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#6e6e73]">
                    GitHub Repository URL *
                  </label>
                  <input
                    type="url"
                    required={sourceTab === "GITHUB"}
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/owner/project-repo"
                    className="code-font w-full rounded-xl border border-black/10 bg-[#f5f5f7] px-4 py-3 text-sm text-[#1d1d1f] placeholder:text-[#86868b] focus:border-[#1d1d1f] focus:bg-white focus:outline-none"
                  />
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#6e6e73]">
                    <span>Quick fill:</span>
                    <button
                      type="button"
                      onClick={() =>
                        setRepoUrl(
                          "https://github.com/khushnudimumtazlpu/beat-the-mess-rush"
                        )
                      }
                      className="rounded-full border border-black/10 bg-[#f5f5f7] px-3 py-1 font-medium text-[#1d1d1f] transition hover:border-black/30"
                    >
                      beat-the-mess-rush
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  <input
                    type="text"
                    value={snippetTitle}
                    onChange={(e) => setSnippetTitle(e.target.value)}
                    placeholder="File name (e.g. app/api/bookings/route.js)"
                    className="code-font w-full rounded-xl border border-black/10 bg-[#f5f5f7] px-4 py-2 text-xs text-[#1d1d1f] focus:border-[#1d1d1f] focus:bg-white focus:outline-none"
                  />
                  <textarea
                    rows={9}
                    required={sourceTab === "SNIPPET"}
                    value={codeSnippet}
                    onChange={(e) => setCodeSnippet(e.target.value)}
                    placeholder="Paste your key route, service, or algorithm code here..."
                    className="code-font w-full rounded-xl border border-black/10 bg-[#f5f5f7] p-4 text-xs leading-relaxed text-[#1d1d1f] placeholder:text-[#86868b] focus:border-[#1d1d1f] focus:bg-white focus:outline-none"
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loadingStart}
              className="btn-apple-black inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold disabled:opacity-60"
            >
              {loadingStart ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Inspecting Codebase & Generating Defense...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  Inspect Code & Begin Oral Defense
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column */}
          <div className="space-y-5 lg:col-span-4">
            <div className="glass-panel rounded-3xl p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6e6e73]">
                  Inspected Project
                </span>
                <span className="rounded-full border border-black/10 bg-[#f5f5f7] px-2.5 py-0.5 text-[10px] font-semibold text-[#1d1d1f]">
                  {session.aiMode === "GEMINI_LIVE" ? "Gemini Live" : "Simulated"}
                </span>
              </div>
              <h2 className="mt-2 truncate text-base font-bold text-[#1d1d1f]">
                {session.repoTitle}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6e6e73]">
                {session.analysis?.summary}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {(session.analysis?.detectedStack || []).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-black/10 bg-[#f5f5f7] px-2.5 py-0.5 text-[11px] font-medium text-[#1d1d1f]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {session.analysis?.hotspots?.length > 0 && (
                <div className="mt-4 border-t border-black/10 pt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6e6e73]">
                    Detected Hotspots
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-[#424245]">
                    {session.analysis.hotspots.map((spot) => (
                      <li key={spot} className="code-font text-[11px] leading-snug">
                        • {spot}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {session.evaluations.length > 0 && (
              <div className="glass-panel rounded-3xl p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6e6e73]">
                  Live Proof Score
                </p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold text-[#1d1d1f]">
                    {session.summary.proofScore}
                  </span>
                  <span className="text-sm text-[#6e6e73]">/ 100</span>
                  <span className="ml-auto rounded-full bg-[#1d1d1f] px-2.5 py-0.5 text-xs font-semibold text-white">
                    Risk: {session.summary.authenticityRisk}
                  </span>
                </div>
                <div className="mt-4 space-y-2 text-xs">
                  {Object.entries(session.summary.dimensions || {}).map(
                    ([dim, val]) => (
                      <div key={dim}>
                        <div className="flex justify-between capitalize text-[#424245]">
                          <span>{dim}</span>
                          <span className="code-font font-semibold text-[#1d1d1f]">
                            {val}%
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 rounded-full bg-[#e5e5ea]">
                          <div
                            className="h-1.5 rounded-full bg-[#1d1d1f] transition-all duration-300"
                            style={{ width: `${val}%` }}
                          />
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setSession(null);
                setErrorMsg("");
              }}
              className="w-full rounded-full border border-black/15 bg-white py-2.5 text-xs font-semibold text-[#1d1d1f] transition hover:border-black"
            >
              Start Another Defense Session
            </button>
          </div>

          {/* Right Column */}
          <div className="space-y-5 lg:col-span-8">
            {currentQuestion && (
              <form
                onSubmit={handleSubmitAnswer}
                className="glass-panel rounded-3xl p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#1d1d1f] px-3 py-1 text-xs font-bold text-white">
                      Question {currentQuestion.index} of{" "}
                      {session.questions.length}
                    </span>
                    <span className="code-font rounded-md border border-black/10 bg-[#f5f5f7] px-2.5 py-1 text-[11px] text-[#1d1d1f]">
                      {currentQuestion.focusFile}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => speakQuestion(currentQuestion.question)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-[#f5f5f7] px-3 py-1 text-xs font-medium text-[#1d1d1f] transition hover:border-black/30"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    Read Aloud
                  </button>
                </div>

                <h3 className="mt-4 text-lg font-semibold leading-snug text-[#1d1d1f]">
                  {currentQuestion.question}
                </h3>
                <p className="mt-1.5 text-xs text-[#6e6e73]">
                  Target concept:{" "}
                  <span className="font-medium text-[#1d1d1f]">
                    {currentQuestion.targetConcept}
                  </span>{" "}
                  · Difficulty: {currentQuestion.difficulty}
                </p>

                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-xs font-semibold uppercase tracking-wider text-[#6e6e73]">
                      Your Oral Defense Explanation
                    </label>
                    <button
                      type="button"
                      onClick={toggleVoiceDictation}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                        isListening
                          ? "bg-[#1d1d1f] text-white"
                          : "border border-black/10 bg-[#f5f5f7] text-[#1d1d1f] hover:border-black/30"
                      }`}
                    >
                      {isListening ? (
                        <>
                          <MicOff className="h-3.5 w-3.5" />
                          Stop Mic
                        </>
                      ) : (
                        <>
                          <Mic className="h-3.5 w-3.5" />
                          Speak Answer
                        </>
                      )}
                    </button>
                  </div>

                  <textarea
                    rows={5}
                    required
                    value={answerText}
                    onChange={(e) => setAnswerText(e.target.value)}
                    placeholder="Explain the exact logic, trade-offs, and failure handling in your own words..."
                    className="w-full rounded-2xl border border-black/10 bg-[#f5f5f7] p-4 text-sm text-[#1d1d1f] placeholder:text-[#86868b] focus:border-[#1d1d1f] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="mt-4 flex justify-end">
                  <button
                    type="submit"
                    disabled={loadingAnswer}
                    className="btn-apple-black inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold disabled:opacity-60"
                  >
                    {loadingAnswer ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Grading Defense...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Submit Defense Answer
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {isCompleted && (
              <div className="glass-panel rainbow-border rounded-3xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1d1d1f] text-white">
                      <Award className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#1d1d1f]">
                        Oral Defense Completed
                      </h3>
                      <p className="code-font text-xs text-[#6e6e73]">
                        Verification Hash: {session.summary.verificationHash}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Link
                      href={`/verify/${session.id}`}
                      className="btn-apple-black inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                    >
                      Open Proof Certificate
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href="/reviewer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-[#1d1d1f] transition hover:border-black"
                    >
                      View in Judge Console
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {session.evaluations.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#6e6e73]">
                  Evaluated Defense Log
                </h4>
                {session.evaluations.map((ev) => {
                  const q = session.questions.find(
                    (item) => item.index === ev.questionIndex
                  );
                  return (
                    <div
                      key={ev.questionIndex}
                      className="glass-panel card-hover rounded-2xl p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#1d1d1f]">
                          Q{ev.questionIndex} · {q?.focusFile}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Authenticity {ev.scores.authenticity}/100
                        </span>
                      </div>
                      <p className="mt-2 text-sm font-medium text-[#1d1d1f]">
                        {q?.question}
                      </p>
                      <p className="mt-2 rounded-xl border border-black/10 bg-[#f5f5f7] p-3 text-xs text-[#424245]">
                        “{ev.answer}”
                      </p>
                      <p className="mt-2.5 text-xs text-[#424245]">
                        <strong className="text-[#1d1d1f]">Examiner Verdict: </strong>
                        {ev.verdict}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
