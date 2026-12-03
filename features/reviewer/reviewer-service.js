import { DomainError } from "../../lib/api-response.js";
import {
  DEFENSE_STATUSES,
  REVIEW_DECISIONS,
  RISK_LEVELS,
  TRACKS,
  isAllowedValue,
  normalizeReviewDecision,
} from "../../lib/domain-contracts.js";
import {
  getSubmissionByHash,
  getSubmissionById,
  listSubmissions,
  updateSubmission,
} from "../../lib/store.js";
import { sanitizeSessionForClient } from "../builder/builder-service.js";

export async function getReviewerDashboard(filters = {}) {
  const all = await listSubmissions();

  const trackFilter = String(filters.track || "").trim().toUpperCase();
  const riskFilter = String(filters.risk || "").trim().toUpperCase();
  const decisionFilter = String(filters.decision || "").trim().toUpperCase();
  const searchQuery = String(filters.search || "").trim().toLowerCase();

  const filtered = all.filter((item) => {
    if (trackFilter && isAllowedValue(trackFilter, TRACKS) && item.track !== trackFilter) {
      return false;
    }
    if (
      riskFilter &&
      isAllowedValue(riskFilter, RISK_LEVELS) &&
      item.summary?.authenticityRisk !== riskFilter
    ) {
      return false;
    }
    if (
      decisionFilter &&
      isAllowedValue(decisionFilter, REVIEW_DECISIONS) &&
      item.reviewDecision !== decisionFilter
    ) {
      return false;
    }
    if (searchQuery) {
      const hay = `${item.builderName} ${item.builderHandle} ${item.repoTitle} ${item.summary?.verificationHash || ""}`.toLowerCase();
      if (!hay.includes(searchQuery)) return false;
    }
    return true;
  });

  const completed = all.filter(
    (s) => s.status === DEFENSE_STATUSES.COMPLETED || s.status === DEFENSE_STATUSES.FLAGGED
  );
  const avgScore =
    completed.length > 0
      ? Math.round(
          completed.reduce((sum, s) => sum + (s.summary?.proofScore || 0), 0) /
            completed.length
        )
      : 0;

  const stats = {
    totalSubmissions: all.length,
    verifiedCount: all.filter((s) => s.reviewDecision === REVIEW_DECISIONS.VERIFIED).length,
    flaggedCount: all.filter(
      (s) =>
        s.status === DEFENSE_STATUSES.FLAGGED ||
        s.summary?.authenticityRisk === RISK_LEVELS.HIGH
    ).length,
    averageProofScore: avgScore,
  };

  return {
    stats,
    submissions: filtered
      .sort((a, b) => (b.summary?.proofScore || 0) - (a.summary?.proofScore || 0))
      .map(sanitizeSessionForClient),
  };
}

export async function getSubmissionDossier(sessionId) {
  const submission = await getSubmissionById(sessionId);
  if (!submission) {
    throw new DomainError("Submission dossier not found.", "DOSSIER_NOT_FOUND", 404);
  }
  return sanitizeSessionForClient(submission);
}

export async function updateReviewDecision(sessionId, payload = {}) {
  const decision = normalizeReviewDecision(payload.decision);
  if (!decision) {
    throw new DomainError(
      "Decision must be one of PENDING, VERIFIED, FOLLOW_UP, or REJECTED.",
      "INVALID_REVIEW_DECISION",
      400
    );
  }

  const note = String(payload.note || "").trim().slice(0, 500);

  const updated = await updateSubmission(sessionId, (existing) => ({
    ...existing,
    reviewDecision: decision,
    reviewerNote: note,
    updatedAt: new Date().toISOString(),
  }));

  if (!updated) {
    throw new DomainError("Submission not found.", "SUBMISSION_NOT_FOUND", 404);
  }

  return sanitizeSessionForClient(updated);
}

export async function verifyCertificate(hashOrId) {
  const clean = String(hashOrId || "").trim();
  if (!clean) {
    throw new DomainError("Verification identifier is required.", "MISSING_VERIFICATION_ID", 400);
  }

  let match = await getSubmissionById(clean);
  if (!match) {
    match = await getSubmissionByHash(clean);
  }

  if (!match) {
    throw new DomainError(
      "No Proof-of-Work certificate matched that ID or hash.",
      "CERTIFICATE_NOT_FOUND",
      404
    );
  }

  return sanitizeSessionForClient(match);
}
