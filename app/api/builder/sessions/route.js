import "server-only";
import { handleApiError, successResponse } from "../../../../lib/api-response.js";
import {
  listBuilderSessions,
  startBuilderSession,
} from "../../../../features/builder/builder-service.js";

export const runtime = "nodejs";

export async function GET() {
  try {
    const sessions = await listBuilderSessions();
    return successResponse(
      { sessions },
      "Builder defense sessions retrieved successfully."
    );
  } catch (error) {
    return handleApiError(error, "GET /api/builder/sessions");
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const session = await startBuilderSession(body);
    return successResponse(
      { session },
      "Oral defense session initialized.",
      201
    );
  } catch (error) {
    return handleApiError(error, "POST /api/builder/sessions");
  }
}
