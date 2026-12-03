import { DomainError } from "../../lib/api-response.js";
import {
  getGeminiConfigStatus,
  runStructuredInteraction,
} from "../../lib/gemini-client.js";

function clamp(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 50;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function buildSimulatedGrade({ question, answer, files }) {
  const text = String(answer || "").trim();
  const words = text.split(/\s+/).filter(Boolean);
  const lower = text.toLowerCase();

  const technicalTerms = [
    "async",
    "await",
    "promise",
    "error",
    "try",
    "catch",
    "timeout",
    "state",
    "cache",
    "database",
    "mongo",
    "lambda",
    "token",
    "validate",
    "route",
    "schema",
    "latency",
    "retry",
    "fallback",
    "complexity",
    "memory",
    "abort",
    "index",
  ];

  const matchedTerms = technicalTerms.filter((t) => lower.includes(t));
  const mentionsFileOrSymbol = files.some((f) => {
    const base = f.path.split("/").pop()?.split(".")[0]?.toLowerCase() || "";
    return base.length > 2 && lower.includes(base);
  });

  const base = Math.min(55, words.length * 1.4) + matchedTerms.length * 6 + (mentionsFileOrSymbol ? 10 : 0);
  const score = Math.max(28, Math.min(94, Math.round(base)));

  const strengths = [];
  const gaps = [];

  if (words.length >= 18) {
    strengths.push("Provided concrete multi-step reasoning");
  } else {
    gaps.push("Explanation was too brief to verify implementation depth");
  }

  if (matchedTerms.length >= 2) {
    strengths.push(`Referenced concrete concepts (${matchedTerms.slice(0, 3).join(", ")})`);
  } else {
    gaps.push("Missing concrete failure-mode or runtime trade-off details");
  }

  if (mentionsFileOrSymbol) {
    strengths.push("Grounded answer in actual submitted module names");
  }

  return {
    aiMode: "DEMO_SIMULATION",
    interactionId: null,
    scores: {
      architecture: clamp(score),
      implementation: clamp(score - 2),
      debugging: clamp(score + (matchedTerms.includes("error") || matchedTerms.includes("retry") ? 5 : -4)),
      authenticity: clamp(score + (mentionsFileOrSymbol ? 6 : -5)),
    },
    verdict:
      score >= 75
        ? `Strong defense of "${question.targetConcept}" with relevant runtime specifics.`
        : `Partial explanation of "${question.targetConcept}"; needs deeper code-level justification.`,
    strengths: strengths.slice(0, 3),
    gaps: gaps.slice(0, 3),
  };
}

export async function gradeDefenseAnswer({
  repoTitle,
  analysisSummary,
  files = [],
  question,
  answer,
  previousInteractionId = null,
  demoMode = false,
}) {
  const cleanAnswer = String(answer || "").trim();
  if (cleanAnswer.length < 8) {
    throw new DomainError(
      "Please provide a meaningful explanation (at least 8 characters).",
      "ANSWER_TOO_SHORT",
      400
    );
  }

  const geminiStatus = getGeminiConfigStatus();
  if (demoMode || !geminiStatus.configured) {
    if (!demoMode && !geminiStatus.configured) {
      throw new DomainError(
        "GEMINI_API_KEY is missing. Set GEMINI_API_KEY in .env.local or enable Demo Simulation mode.",
        "GEMINI_API_KEY_MISSING",
        503
      );
    }
    return buildSimulatedGrade({ question, answer: cleanAnswer, files });
  }

  const targetFile = files.find((f) => f.path === question.focusFile) || files[0];
  const fileSnippet = targetFile
    ? `File ${targetFile.path}:\n\`\`\`\n${targetFile.content.slice(0, 3500)}\n\`\`\``
    : "No snippet attached.";

  const systemInstruction = `You are SkillTrace's strict Proof-of-Work evaluator.
Compare the builder's spoken/written defense answer against the ACTUAL source code.
Reward specific reasoning tied to their real code, honest edge-case awareness, and trade-offs.
Penalize generic buzzwords or answers that contradict the code.

Return strictly JSON:
{
  "scores": {
    "architecture": 0-100,
    "implementation": 0-100,
    "debugging": 0-100,
    "authenticity": 0-100
  },
  "verdict": "Concise 1-2 sentence assessment grounded in their answer",
  "strengths": ["specific strength 1"],
  "gaps": ["specific gap or unverified claim 1"]
}`;

  const prompt = `Project: ${repoTitle}
Summary: ${analysisSummary}
Question #${question.index} (${question.difficulty}, Focus: ${question.focusFile}):
"${question.question}"
Target Concept: ${question.targetConcept}

${fileSnippet}

Builder's Answer:
"${cleanAnswer}"`;

  const result = await runStructuredInteraction({
    systemInstruction,
    input: prompt,
    previousInteractionId,
  });

  const data = result.data || {};
  const rawScores = data.scores || {};

  return {
    aiMode: "GEMINI_LIVE",
    interactionId: result.interactionId,
    scores: {
      architecture: clamp(rawScores.architecture),
      implementation: clamp(rawScores.implementation),
      debugging: clamp(rawScores.debugging),
      authenticity: clamp(rawScores.authenticity),
    },
    verdict: String(data.verdict || "Evaluation recorded."),
    strengths: Array.isArray(data.strengths)
      ? data.strengths.map(String).filter(Boolean).slice(0, 4)
      : [],
    gaps: Array.isArray(data.gaps)
      ? data.gaps.map(String).filter(Boolean).slice(0, 4)
      : [],
  };
}
