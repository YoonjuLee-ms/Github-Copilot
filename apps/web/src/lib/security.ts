// Shared fallback message to avoid leaking internal implementation details.
export const GENERIC_ERROR_MESSAGE =
  "Something went wrong while processing your request.";

// Maps unknown errors to safe client-facing messages.
export function getSafeErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) {
    return GENERIC_ERROR_MESSAGE;
  }

  // Allow only high-level domain errors that are safe for users.
  if (error.message === "Failed to load dashboard data.") {
    return error.message;
  }

  if (error.message === "Dashboard payload failed validation.") {
    return "Received unexpected dashboard data format.";
  }

  return GENERIC_ERROR_MESSAGE;
}

// Logs operational details without exposing stack traces in production clients.
export function reportClientError(
  error: unknown,
  context: string,
  digest?: string,
): void {
  if (process.env.NODE_ENV !== "production") {
    console.error(`[${context}]`, error);
    return;
  }

  console.error(`[${context}]`, {
    name: error instanceof Error ? error.name : "UnknownError",
    digest: digest ?? "n/a",
  });
}
