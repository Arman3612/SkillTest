export class DomainError extends Error {
  constructor(message, code = "DOMAIN_ERROR", status = 400, details = null) {
    super(message);
    this.name = "DomainError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function successResponse(data, message = "Request successful.", status = 200) {
  return Response.json(
    { success: true, data, message },
    { status }
  );
}

export function errorResponse(message, code = "ERROR", status = 400, details = null) {
  return Response.json(
    {
      success: false,
      error: {
        code,
        message,
        ...(details ? { details } : {}),
      },
    },
    { status }
  );
}

export function handleApiError(error, context = "API") {
  if (
    error instanceof DomainError ||
    (Number.isInteger(error?.status) &&
      error.status >= 400 &&
      error.status <= 599 &&
      typeof error?.code === "string")
  ) {
    return errorResponse(
      error.message,
      error.code,
      error.status,
      error.details ?? null
    );
  }

  if (error instanceof SyntaxError) {
    return errorResponse("Invalid JSON request body.", "INVALID_JSON", 400);
  }

  console.error(`[${context}] Unhandled error:`, error);

  return errorResponse(
    "An unexpected server error occurred.",
    "INTERNAL_SERVER_ERROR",
    500
  );
}
