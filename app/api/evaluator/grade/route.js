import "server-only";
import {
  DomainError,
  handleApiError,
  successResponse,
} from "../../../../lib/api-response.js";
import { gradeDefenseAnswer } from "../../../../features/evaluator/oral-grader.js";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body?.question?.question) {
      throw new DomainError(
        "A valid question object is required.",
        "INVALID_QUESTION",
        400
      );
    }

    const grade = await gradeDefenseAnswer({
      repoTitle: body.repoTitle || "standalone-check",
      analysisSummary: body.analysisSummary || "",
      files: Array.isArray(body.files) ? body.files : [],
      question: body.question,
      answer: body.answer,
      previousInteractionId: body.previousInteractionId || null,
      demoMode: Boolean(body.demoMode),
    });

    return successResponse({ grade }, "Answer graded successfully.");
  } catch (error) {
    return handleApiError(error, "POST /api/evaluator/grade");
  }
}
