import "server-only";
import { handleApiError, successResponse } from "../../../../../lib/api-response.js";
import {
  getSubmissionDossier,
  updateReviewDecision,
} from "../../../../../features/reviewer/reviewer-service.js";

export const runtime = "nodejs";

export async function GET(_request, context) {
  try {
    const { sessionId } = await context.params;
    const dossier = await getSubmissionDossier(sessionId);
    return successResponse({ dossier }, "Submission dossier retrieved.");
  } catch (error) {
    return handleApiError(error, "GET /api/reviewer/submissions/[sessionId]");
  }
}

export async function PATCH(request, context) {
  try {
    const { sessionId } = await context.params;
    const body = await request.json();
    const dossier = await updateReviewDecision(sessionId, body);
    return successResponse({ dossier }, "Review decision updated.");
  } catch (error) {
    return handleApiError(error, "PATCH /api/reviewer/submissions/[sessionId]");
  }
}
