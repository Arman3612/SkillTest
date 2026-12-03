import { DomainError } from "../../lib/api-response.js";
import {
  DEFAULT_QUESTION_COUNT,
  DIFFICULTY_LEVELS,
  MAX_QUESTION_COUNT,
  SUBMISSION_SOURCES,
  TRACK_LABELS,
  normalizeTrack,
} from "../../lib/domain-contracts.js";
import {
  getGeminiConfigStatus,
  runStructuredInteraction,
} from "../../lib/gemini-client.js";
import { fetchGithubRepoContext } from "../../lib/github-fetcher.js";

function clampQuestionCount(count) {
  const num = Number(count);
  if (!Number.isFinite(num)) return DEFAULT_QUESTION_COUNT;
  return Math.max(1, Math.min(MAX_QUESTION_COUNT, Math.round(num)));
}

function detectSignalsFromCode(files) {
  const combined = files.map((f) => `${f.path}\n${f.content}`).join("\n");
  const stack = [];
  if (/next\/|app\/api|route\.(js|ts)/i.test(combined)) stack.push("Next.js");
  if (/react|useState|useEffect/i.test(combined)) stack.push("React");
  if (/express|fastify|hono/i.test(combined)) stack.push("Node API");
  if (/mongodb|mongoose|prisma|dynamodb/i.test(combined)) stack.push("Database");
  if (/@google\/genai|gemini|openai/i.test(combined)) stack.push("LLM / Gemini");
  if (/def |import fastapi|flask|torch/i.test(combined)) stack.push("Python");
  if (/async\s+function|Promise\.all|await\s+/i.test(combined))
    stack.push("Async Concurrency");
  if (stack.length === 0) stack.push("JavaScript / General");
  return Array.from(new Set(stack));
}

function buildSimulatedAnalysis({ context, track, questionCount }) {
  const stack = detectSignalsFromCode(context.files);
  const primaryFile = context.files[0]?.path || "src/index.js";
  const secondaryFile = context.files[1]?.path || primaryFile;

  const baseQuestions = [
    {
      index: 1,
      focusFile: primaryFile,
      difficulty: DIFFICULTY_LEVELS.FOUNDATIONAL,
      question: `Walk through the core responsibility of ${primaryFile} and explain why you structured the module boundary this way for the ${TRACK_LABELS[track]} track.`,
      targetConcept: "Module boundaries & data flow",
    },
    {
      index: 2,
      focusFile: secondaryFile,
      difficulty: DIFFICULTY_LEVELS.INTERMEDIATE,
      question: `In ${secondaryFile}, what happens under malformed input, external API timeouts, or concurrent requests—and how does your error handling recover?`,
      targetConcept: "Failure modes & input validation",
    },
    {
      index: 3,
      focusFile: primaryFile,
      difficulty: DIFFICULTY_LEVELS.DEEP_DIVE,
      question: `If 10x traffic hit this prototype during HackDays judging, which bottleneck in ${primaryFile} would fail first and how would you refactor it?`,
      targetConcept: "Scalability & architectural trade-offs",
    },
    {
      index: 4,
      focusFile: secondaryFile,
      difficulty: DIFFICULTY_LEVELS.DEEP_DIVE,
      question: `Point to one security or state-consistency assumption in ${secondaryFile} that could break in production.`,
      targetConcept: "Security & state integrity",
    },
    {
      index: 5,
      focusFile: primaryFile,
      difficulty: DIFFICULTY_LEVELS.INTERMEDIATE,
      question: `How would you write a deterministic unit test for the trickiest branch in ${primaryFile} without hitting live external services?`,
      targetConcept: "Testability & dependency isolation",
    },
  ];

  return {
    aiMode: "DEMO_SIMULATION",
    interactionId: null,
    repoTitle: context.repoTitle,
    repoUrl: context.repoUrl,
    sourceType: context.sourceType,
    files: context.files,
    analysis: {
      summary: `Simulated static analysis of ${context.repoTitle} (${context.files.length} inspected source file${context.files.length === 1 ? "" : "s"}).`,
      detectedStack: stack,
      hotspots: context.files.slice(0, 3).map(
        (f) => `${f.path} — primary logic & integration surface`
      ),
    },
    questions: baseQuestions.slice(0, questionCount),
  };
}

export async function analyzeCodebase({
  repoUrl = "",
  snippetTitle = "",
  codeSnippet = "",
  track = "FULLSTACK",
  questionCount = DEFAULT_QUESTION_COUNT,
  demoMode = false,
}) {
  const normalizedTrack = normalizeTrack(track);
  const count = clampQuestionCount(questionCount);

  let context;
  if (String(repoUrl || "").trim()) {
    const repo = await fetchGithubRepoContext(repoUrl);
    context = {
      sourceType: SUBMISSION_SOURCES.GITHUB,
      repoTitle: repo.repoTitle,
      repoUrl: repo.repoUrl,
      files: repo.files,
      description: repo.description,
      fileTreeSample: repo.fileTreeSample,
    };
  } else {
    const cleanCode = String(codeSnippet || "").trim();
    if (cleanCode.length < 40) {
      throw new DomainError(
        "Provide either a public GitHub repository URL or at least 40 characters of source code.",
        "INSUFFICIENT_CODE_INPUT",
        400
      );
    }
    const cleanTitle =
      String(snippetTitle || "").trim() || "submitted-prototype.js";
    context = {
      sourceType: SUBMISSION_SOURCES.SNIPPET,
      repoTitle: cleanTitle,
      repoUrl: "",
      files: [
        {
          path: cleanTitle,
          content: cleanCode.slice(0, 12000),
          truncated: cleanCode.length > 12000,
        },
      ],
      description: "Direct code submission",
      fileTreeSample: [cleanTitle],
    };
  }

  const geminiStatus = getGeminiConfigStatus();
  if (demoMode || !geminiStatus.configured) {
    if (!demoMode && !geminiStatus.configured) {
      throw new DomainError(
        "GEMINI_API_KEY is missing. Set GEMINI_API_KEY in .env.local or toggle Demo Simulation mode.",
        "GEMINI_API_KEY_MISSING",
        503
      );
    }
    return buildSimulatedAnalysis({
      context,
      track: normalizedTrack,
      questionCount: count,
    });
  }

  const codeBundle = context.files
    .map((f) => `### FILE: ${f.path}\n\`\`\`\n${f.content}\n\`\`\``)
    .join("\n\n");

  const systemInstruction = `You are SkillTrace, an expert engineering oral-defense examiner for HackDays LPU.
Your job is to inspect a builder's actual code and design ${count} sharp, codebase-specific oral defense questions that prove whether the builder genuinely wrote and understands their code (vs. blindly copy-pasting AI output).

Return strictly a JSON object with this exact shape:
{
  "summary": "2-sentence technical summary of what the project actually does",
  "detectedStack": ["Tech1", "Tech2"],
  "hotspots": ["file/path.js — brief reason it is architecturally interesting or risky"],
  "questions": [
    {
      "index": 1,
      "focusFile": "exact/path/from/bundle",
      "difficulty": "FOUNDATIONAL | INTERMEDIATE | DEEP_DIVE",
      "question": "Specific question referencing concrete functions, routes, state, or trade-offs in that file",
      "targetConcept": "Short 3-6 word concept label"
    }
  ]
}`;

  const prompt = `Track: ${TRACK_LABELS[normalizedTrack]}
Project: ${context.repoTitle}
Description: ${context.description || "N/A"}
File Tree Sample: ${context.fileTreeSample.join(", ")}

Inspected Code:
${codeBundle}`;

  const result = await runStructuredInteraction({
    systemInstruction,
    input: prompt,
  });

  const aiData = result.data || {};
  const rawQuestions = Array.isArray(aiData.questions) ? aiData.questions : [];
  if (rawQuestions.length === 0) {
    throw new DomainError(
      "Gemini did not generate any oral-defense questions. Please retry.",
      "EMPTY_QUESTION_PLAN",
      502
    );
  }

  return {
    aiMode: "GEMINI_LIVE",
    interactionId: result.interactionId,
    repoTitle: context.repoTitle,
    repoUrl: context.repoUrl,
    sourceType: context.sourceType,
    files: context.files,
    analysis: {
      summary: String(aiData.summary || "Codebase inspected by Gemini."),
      detectedStack: Array.isArray(aiData.detectedStack)
        ? aiData.detectedStack.map(String).slice(0, 8)
        : detectSignalsFromCode(context.files),
      hotspots: Array.isArray(aiData.hotspots)
        ? aiData.hotspots.map(String).slice(0, 5)
        : [],
    },
    questions: rawQuestions.slice(0, count).map((q, idx) => ({
      index: idx + 1,
      focusFile: String(q.focusFile || context.files[0]?.path || "main"),
      difficulty: Object.values(DIFFICULTY_LEVELS).includes(q.difficulty)
        ? q.difficulty
        : DIFFICULTY_LEVELS.INTERMEDIATE,
      question: String(q.question || "").trim(),
      targetConcept: String(q.targetConcept || "Architecture & logic"),
    })),
  };
}
