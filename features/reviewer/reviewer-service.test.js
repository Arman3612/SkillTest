import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { REVIEW_DECISIONS } from "../../lib/domain-contracts.js";

describe("reviewer-service.js", () => {
  let tmpDir;
  let originalCwd;

  beforeEach(async () => {
    originalCwd = process.cwd();
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "skilltrace-reviewer-"));
    process.chdir(tmpDir);
    vi.resetModules();
  });

  afterEach(async () => {
    process.chdir(originalCwd);
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it("loads seeded dashboard, filters by risk, and updates review decision", async () => {
    const {
      getReviewerDashboard,
      updateReviewDecision,
      verifyCertificate,
    } = await import("./reviewer-service.js");

    const allDashboard = await getReviewerDashboard();
    expect(allDashboard.stats.totalSubmissions).toBeGreaterThanOrEqual(2);

    const lowRiskOnly = await getReviewerDashboard({ risk: "LOW" });
    expect(
      lowRiskOnly.submissions.every((s) => s.summary.authenticityRisk === "LOW")
    ).toBe(true);

    const updated = await updateReviewDecision("st-lpu-102", {
      decision: REVIEW_DECISIONS.VERIFIED,
      note: "Cleared after live whiteboard walkthrough.",
    });
    expect(updated.reviewDecision).toBe(REVIEW_DECISIONS.VERIFIED);
    expect(updated.reviewerNote).toBe(
      "Cleared after live whiteboard walkthrough."
    );

    const cert = await verifyCertificate("ST-9A4F2C81E0B73D12");
    expect(cert.id).toBe("st-lpu-101");
  });
});
