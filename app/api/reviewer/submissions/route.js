import "server-only";
import { handleApiError, successResponse } from "../../../../lib/api-response.js";
import { getReviewerDashboard } from "../../../../features/reviewer/reviewer-service.js";

export const runtime = "nodejs";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const dashboard = await getReviewerDashboard({
      track: searchParams.get("track"),
      risk: searchParams.get("risk"),
      decision: searchParams.get("decision"),
      search: searchParams.get("search"),
    });
    return successResponse(dashboard, "Reviewer dashboard loaded.");
  } catch (error) {
    return handleApiError(error, "GET /api/reviewer/submissions");
  }
}
