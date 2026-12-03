import { randomUUID } from "node:crypto";
import { DomainError } from "../../lib/api-response.js";
import {
  DEFENSE_STATUSES,
  DEFAULT_QUESTION_COUNT,
  REVIEW_DECISIONS,
  RISK_LEVELS,
  normalizeTrack,
} from "../../lib/domain-contracts.js";
import { computeProofOfWorkSummary } from "../../lib/scoring.js";
import {
  createSubmission,
  getSubmissionById,
  listSubmissions,
  updateSubmission,
} from "../../lib/store.js";
import { analyzeCodebase } from "../evaluator/code-analyzer.js";
import { gradeDefenseAnswer } from "../evaluator/oral-grader.js";

export async function startBuilderSession(input = {}) {
  const builderName = String(input.builderName || "").trim();
  if (builderName.length < 2) {
    throw new DomainError(
      "Builder name must be at least 2 characters.",
      "INVALID_BUILDER_NAME",
      400
    );
  }

  const builderHandle = String(input.builderHandle || "").trim() || `@${builderName.toLowerCase().replace(/\s+/g, "-")}`;
  const track = normalizeTrack(input.track);
  const demoMode = Boolean(input.demoMode);

  const analysisResult = await analyzeCodebase({
    repoUrl: input.repoUrl,
    snippetTitle: input.snippetTitle,
    codeSnippet: input.codeSnippet,
    track,
    questionCount: input.questionCount || DEFAULT_QUESTION_COUNT,
    demoMode,
  });

  const now = new Date().toISOString();
  const id = `st-${randomUUID().slice(0, 8)}`;

  const submission = {
    id,
    builderName,
    builderHandle,
    track,
    sourceType: analysisResult.sourceType,
    repoTitle: analysisResult.repoTitle,
    repoUrl: analysisResult.repoUrl,
    aiMode: analysisResult.aiMode,
    status: DEFENSE_STATUSES.IN_DEFENSE,
    reviewDecision: REVIEW_DECISIONS.PENDING,
    reviewerNote: "",
    analysis: analysisResult.analysis,
    files: analysisResult.files,
    questions: analysisResult.questions,
    evaluations: [],
    summary: {
      proofScore: 0,
      dimensions: {
        architecture: 0,
        implementation: 0,
        debugging: 0,
        authenticity: 0,
      },
      authenticityRisk: RISK_LEVELS.MEDIUM,
      strengths: [],
      conceptGaps: [],
      verificationHash: null,
    },
    lastInteractionId: analysisResult.interactionId,
    createdAt: now,
    updatedAt: now,
  };

  await createSubmission(submission);
  return sanitizeSessionForClient(submission);
}

export async function getBuilderSession(sessionId) {
  const submission = await getSubmissionById(sessionId);
  if (!submission) {
    throw new DomainError("Defense session not found.", "SESSION_NOT_FOUND", 404);
  }
  return sanitizeSessionForClient(submission);
}

export async function listBuilderSessions() {
  const all = await listSubmissions();
  return all.map(sanitizeSessionForClient);
}

export async function submitBuilderAnswer(sessionId, input = {}) {
  const existing = await getSubmissionById(sessionId);
  if (!existing) {
    throw new DomainError("Defense session not found.", "SESSION_NOT_FOUND", 404);
  }

  const questionIndex = Number(input.questionIndex);
  const question = existing.questions.find((q) => q.index === questionIndex);
  if (!question) {
    throw new DomainError(
      `Question #${input.questionIndex} does not exist in this session.`,
      "QUESTION_NOT_FOUND",
      404
    );
  }

  const alreadyAnswered = existing.evaluations.some(
    (e) => e.questionIndex === questionIndex
  );
  if (alreadyAnswered) {
    throw new DomainError(
      `Question #${questionIndex} has already been answered.`,
      "ALREADY_ANSWERED",
      409
    );
  }

  const useDemo =
    typeof input.demoMode === "boolean"
      ? input.demoMode
      : existing.aiMode === "DEMO_SIMULATION";

  const gradeResult = await gradeDefenseAnswer({
    repoTitle: existing.repoTitle,
    analysisSummary: existing.analysis?.summary || "",
    files: existing.files || [],
    question,
    answer: input.answer,
    previousInteractionId: existing.lastInteractionId,
    demoMode: useDemo,
  });

  const nextEvaluation = {
    questionIndex,
    answer: String(input.answer).trim(),
    scores: gradeResult.scores,
    verdict: gradeResult.verdict,
    strengths: gradeResult.strengths,
    gaps: gradeResult.gaps,
  };

  const updatedEvaluations = [...existing.evaluations, nextEvaluation].sort(
    (a, b) => a.questionIndex - b.questionIndex
  );

  const summary = computeProofOfWorkSummary({
    submissionId: existing.id,
    builderName: existing.builderName,
    repoTitle: existing.repoTitle,
    evaluations: updatedEvaluations,
  });

  const isComplete = updatedEvaluations.length >= existing.questions.length;
  const nextStatus = !isComplete
    ? DEFENSE_STATUSES.IN_DEFENSE
    : summary.authenticityRisk === RISK_LEVELS.HIGH
      ? DEFENSE_STATUSES.FLAGGED
      : DEFENSE_STATUSES.COMPLETED;

  const updated = await updateSubmission(existing.id, (current) => ({
    ...current,
    evaluations: updatedEvaluations,
    summary,
    status: nextStatus,
    lastInteractionId: gradeResult.interactionId || current.lastInteractionId,
    updatedAt: new Date().toISOString(),
  }));

  return sanitizeSessionForClient(updated);
}

export function sanitizeSessionForClient(submission) {
  if (!submission) return null;
  const { files: _omittedFiles, lastInteractionId: _omittedId, ...safe } = submission;
  return {
    ...safe,
    inspectedFileCount: Array.isArray(_omittedFiles) ? _omittedFiles.length : 0,
  };
}
