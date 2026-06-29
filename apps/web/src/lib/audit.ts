type AuditLevel = "info" | "warn" | "error";

type AuditEvent = {
  event: string;
  correlationId: string;
  level?: AuditLevel;
  actorId?: string;
  role?: string;
  resource?: string;
  action?: string;
  outcome?: "success" | "failure";
  details?: Record<string, string | number | boolean | null | undefined>;
};

function toLogLine(payload: AuditEvent): string {
  return JSON.stringify({
    timestamp: new Date().toISOString(),
    ...payload,
  });
}

export function auditLog(payload: AuditEvent): void {
  const level = payload.level ?? "info";
  const line = toLogLine(payload);

  if (level === "error") {
    console.error(line);
    return;
  }

  if (level === "warn") {
    console.warn(line);
    return;
  }

  console.info(line);
}