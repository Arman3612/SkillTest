import "server-only";
import { handleApiError, successResponse } from "../../../../../../lib/api-response.js";
import { submitBuilderAnswer } from "../../../../../../features/builder/builder-service.js";

export const runtime = "nodejs";

export async function POST(request, context) {
  try {
    const { sessionId } = await context.params;
    const body = await request.json();
    const session = await submitBuilderAnswer(sessionId, body);
    return successResponse(
      { session },
      "Oral defense answer evaluated."
    );
  } catch (error) {
    return handleApiError(error, "POST /api/builder/sessions/[sessionId]/answer");
  }
}
