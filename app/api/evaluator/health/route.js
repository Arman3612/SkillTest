import "server-only";
import { handleApiError, successResponse } from "../../../../lib/api-response.js";
import { getGeminiConfigStatus } from "../../../../lib/gemini-client.js";
import { getStorageMode } from "../../../../lib/store.js";

export const runtime = "nodejs";

export async function GET() {
  try {
    const gemini = getGeminiConfigStatus();
    const storageMode = getStorageMode();
    return successResponse(
      {
        service: "skilltrace-evaluator",
        status: "healthy",
        gemini,
        storageMode,
        lambdaRuntime: Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME),
        timestamp: new Date().toISOString(),
      },
      "SkillTrace evaluator health check passed."
    );
  } catch (error) {
    return handleApiError(error, "GET /api/evaluator/health");
  }
}
