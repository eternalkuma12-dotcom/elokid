// Neutral client-side error reporting (replaces the former Lovable editor hook).
// Logs to the console so the error boundary pathway keeps working after ejecting
// from Lovable. Swap the console call for your own telemetry (Sentry, etc.) later.
export function reportError(error: unknown, context: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const detail = {
    route: window.location.pathname,
    message: describeThrown(error),
    ...context,
  };
  console.error("[elokid] client error", detail, error);
}

const MAX_SERIALIZED_LENGTH = 2000;

// Loaders and server fns throw raw Responses and plain objects, which String()
// reduces to "[object ...]". Surface something readable instead.
function describeThrown(error: unknown): string {
  if (error instanceof Response) {
    return `Response ${error.status}${error.url ? ` at ${error.url}` : ""}`;
  }
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  const { message } = (error ?? {}) as { message?: unknown };
  if (typeof message === "string" && message.length > 0) return message;
  try {
    return JSON.stringify(error)?.slice(0, MAX_SERIALIZED_LENGTH) ?? String(error);
  } catch {
    return String(error);
  }
}
