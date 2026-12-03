import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFENSE_STATUSES, TRACKS } from "../../lib/domain-contracts.js";

describe("builder-service.js (demo mode lifecycle)", () => {
  let tmpDir;
  let originalCwd;

  beforeEach(async () => {
    originalCwd = process.cwd();
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "skilltrace-builder-"));
    process.chdir(tmpDir);
    vi.resetModules();
  });

  afterEach(async () => {
    process.chdir(originalCwd);
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it("creates a defense session from a code snippet and completes evaluation", async () => {
    const { startBuilderSession, submitBuilderAnswer } = await import(
      "./builder-service.js"
    );

    const session = await startBuilderSession({
      builderName: "Test Builder",
      track: TRACKS.BACKEND,
      snippetTitle: "api/orders/route.js",
      codeSnippet:
        "export async function POST(req) { const body = await req.json(); if (!body.id) return Response.json({ ok: false }, { status: 400 }); return Response.json({ ok: true }); }",
      questionCount: 2,
      demoMode: true,
    });

    expect(session.id).toMatch(/^st-/);
    expect(session.status).toBe(DEFENSE_STATUSES.IN_DEFENSE);
    expect(session.questions).toHaveLength(2);
    expect(session.inspectedFileCount).toBe(1);

    const afterQ1 = await submitBuilderAnswer(session.id, {
      questionIndex: 1,
      answer:
        "In route.js we validate body.id upfront and return HTTP 400 to avoid downstream database writes under malformed input.",
      demoMode: true,
    });
    expect(afterQ1.evaluations).toHaveLength(1);
    expect(afterQ1.status).toBe(DEFENSE_STATUSES.IN_DEFENSE);

    const afterQ2 = await submitBuilderAnswer(session.id, {
      questionIndex: 2,
      answer:
        "Under concurrent retries we should add an idempotency key and try/catch error fallback around req.json timeout.",
      demoMode: true,
    });
    expect(afterQ2.evaluations).toHaveLength(2);
    expect(afterQ2.status).not.toBe(DEFENSE_STATUSES.IN_DEFENSE);
    expect(afterQ2.summary.verificationHash).toMatch(/^ST-[A-F0-9]{16}$/);
  });
});
