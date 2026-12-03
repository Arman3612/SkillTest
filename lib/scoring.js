import { createHash } from "node:crypto";
import { RISK_LEVELS } from "./domain-contracts.js";

function clampScore(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num)));
}

export function deriveRiskLevel(authenticityScore, proofScore) {
  if (authenticityScore >= 75 && proofScore >= 70) {
    return RISK_LEVELS.LOW;
  }
  if (authenticityScore >= 45 && proofScore >= 45) {
    return RISK_LEVELS.MEDIUM;
  }
  return RISK_LEVELS.HIGH;
}

export function computeProofOfWorkSummary({
  submissionId,
  builderName,
  repoTitle,
  evaluations = [],
}) {
  if (!Array.isArray(evaluations) || evaluations.length === 0) {
    return {
      proofScore: 0,
      dimensions: {
        architecture: 0,
        implementation: 0,
        debugging: 0,
        authenticity: 0,
      },
      authenticityRisk: RISK_LEVELS.HIGH,
      strengths: [],
      conceptGaps: ["No oral defense responses submitted yet."],
      verificationHash: null,
    };
  }

  const totals = evaluations.reduce(
    (acc, item) => {
      acc.architecture += clampScore(item.scores?.architecture);
      acc.implementation += clampScore(item.scores?.implementation);
      acc.debugging += clampScore(item.scores?.debugging);
      acc.authenticity += clampScore(item.scores?.authenticity);
      return acc;
    },
    { architecture: 0, implementation: 0, debugging: 0, authenticity: 0 }
  );

  const count = evaluations.length;
  const dimensions = {
    architecture: Math.round(totals.architecture / count),
    implementation: Math.round(totals.implementation / count),
    debugging: Math.round(totals.debugging / count),
    authenticity: Math.round(totals.authenticity / count),
  };

  // Weighted Proof-of-Work score prioritizes implementation depth and authenticity
  const proofScore = Math.round(
    dimensions.architecture * 0.25 +
      dimensions.implementation * 0.3 +
      dimensions.debugging * 0.2 +
      dimensions.authenticity * 0.25
  );

  const authenticityRisk = deriveRiskLevel(dimensions.authenticity, proofScore);

  const strengths = Array.from(
    new Set(
      evaluations
        .flatMap((e) => (Array.isArray(e.strengths) ? e.strengths : []))
        .map((s) => String(s).trim())
        .filter(Boolean)
    )
  ).slice(0, 6);

  const conceptGaps = Array.from(
    new Set(
      evaluations
        .flatMap((e) => (Array.isArray(e.gaps) ? e.gaps : []))
        .map((g) => String(g).trim())
        .filter(Boolean)
    )
  ).slice(0, 6);

  const payload = JSON.stringify({
    submissionId,
    builderName,
    repoTitle,
    proofScore,
    dimensions,
    answeredCount: count,
  });

  const verificationHash = createHash("sha256")
    .update(payload)
    .digest("hex")
    .slice(0, 16)
    .toUpperCase();

  return {
    proofScore,
    dimensions,
    authenticityRisk,
    strengths,
    conceptGaps,
    verificationHash: `ST-${verificationHash}`,
  };
}
