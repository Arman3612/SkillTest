import "server-only";
import { handleApiError, successResponse } from "../../../../../lib/api-response.js";
import { getBuilderSession } from "../../../../../features/builder/builder-service.js";

export const runtime = "nodejs";

export async function GET(_request, context) {
  try {
    const { sessionId } = await context.params;
    const session = await getBuilderSession(sessionId);
    return successResponse(
      { session },
      "Defense session retrieved."
    );
  } catch (error) {
    return handleApiError(error, "GET /api/builder/sessions/[sessionId]");
  }
}
