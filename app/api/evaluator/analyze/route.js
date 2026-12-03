import "server-only";
import { handleApiError, successResponse } from "../../../../lib/api-response.js";
import { analyzeCodebase } from "../../../../features/evaluator/code-analyzer.js";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json();
    const result = await analyzeCodebase(body);
    return successResponse(
      {
        aiMode: result.aiMode,
        repoTitle: result.repoTitle,
        analysis: result.analysis,
        questions: result.questions,
      },
      "Codebase analyzed successfully."
    );
  } catch (error) {
    return handleApiError(error, "POST /api/evaluator/analyze");
  }
}
