import "server-only";
import { handleApiError, successResponse } from "../../../../../lib/api-response.js";
import { verifyCertificate } from "../../../../../features/reviewer/reviewer-service.js";

export const runtime = "nodejs";

export async function GET(_request, context) {
  try {
    const { hash } = await context.params;
    const certificate = await verifyCertificate(hash);
    return successResponse(
      { certificate },
      "Proof-of-Work certificate verified."
    );
  } catch (error) {
    return handleApiError(error, "GET /api/reviewer/verify/[hash]");
  }
}
