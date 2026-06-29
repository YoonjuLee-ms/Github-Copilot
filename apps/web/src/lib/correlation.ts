const CORRELATION_HEADER = "x-correlation-id";

function isSafeCorrelationId(value: string): boolean {
  return value.length > 0 && value.length <= 128 && /^[a-zA-Z0-9-_.]+$/.test(value);
}

export function resolveCorrelationId(headers: Headers): string {
  const incoming = headers.get(CORRELATION_HEADER);

  if (incoming && isSafeCorrelationId(incoming)) {
    return incoming;
  }

  return crypto.randomUUID();
}

export function withCorrelationHeader(
  headers: HeadersInit | undefined,
  correlationId: string,
): Headers {
  const nextHeaders = new Headers(headers);
  nextHeaders.set(CORRELATION_HEADER, correlationId);
  return nextHeaders;
}