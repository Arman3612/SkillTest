import { describe, expect, it } from "vitest";
import { computeProofOfWorkSummary, deriveRiskLevel } from "./scoring.js";
import { RISK_LEVELS } from "./domain-contracts.js";

describe("scoring.js", () => {
  it("computes weighted proofScore, LOW risk, and deterministic ST- hash", () => {
    const summary = computeProofOfWorkSummary({
      submissionId: "st-test-01",
      builderName: "Aarav",
      repoTitle: "demo/repo",
      evaluations: [
        {
          scores: {
            architecture: 88,
            implementation: 90,
            debugging: 84,
            authenticity: 92,
          },
          strengths: ["Clean route separation"],
          gaps: [],
        },
        {
          scores: {
            architecture: 84,
            implementation: 86,
            debugging: 80,
            authenticity: 88,
          },
          strengths: ["Clean route separation", "Clear error handling"],
          gaps: ["Add timeout retry"],
        },
      ],
    });

    expect(summary.dimensions).toEqual({
      architecture: 86,
      implementation: 88,
      debugging: 82,
      authenticity: 90,
    });
    expect(summary.proofScore).toBe(87);
    expect(summary.authenticityRisk).toBe(RISK_LEVELS.LOW);
    expect(summary.verificationHash).toMatch(/^ST-[A-F0-9]{16}$/);
    expect(summary.strengths).toEqual([
      "Clean route separation",
      "Clear error handling",
    ]);
    expect(summary.conceptGaps).toEqual(["Add timeout retry"]);
  });

  it("flags HIGH risk when authenticity and score are weak", () => {
    expect(deriveRiskLevel(35, 40)).toBe(RISK_LEVELS.HIGH);
    expect(deriveRiskLevel(60, 55)).toBe(RISK_LEVELS.MEDIUM);
    expect(deriveRiskLevel(85, 80)).toBe(RISK_LEVELS.LOW);
  });
});
