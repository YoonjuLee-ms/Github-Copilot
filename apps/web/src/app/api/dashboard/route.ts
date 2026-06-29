import { NextResponse } from "next/server";

import { hasPermission, normalizeUserRole } from "@/lib/auth";
import { auditLog } from "@/lib/audit";
import { resolveCorrelationId, withCorrelationHeader } from "@/lib/correlation";
import { verifyEntraAccessToken } from "@/lib/entra-jwt";
import { hasPromptInjectionRisk, sanitizeUntrustedText } from "@/lib/prompt-guard";
import { rateLimit, resolveRateLimitKey } from "@/lib/rate-limit";
import { fetchDashboardData } from "@/services/dashboard.service";

function resolveRequestRole(request: Request): string | null {
  const roleFromHeader = request.headers.get("x-user-role");

  if (roleFromHeader) {
    return roleFromHeader;
  }

  return process.env.DEMO_USER_ROLE ?? null;
}

function canBypassAuthInCurrentEnvironment(): boolean {
  return (
    process.env.NODE_ENV !== "production" &&
    (process.env.ENABLE_AUTH_BYPASS ?? "true") === "true"
  );
}

function buildJsonResponse(
  body: unknown,
  status: number,
  correlationId: string,
  extraHeaders?: HeadersInit,
): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: withCorrelationHeader(
      {
        "Cache-Control": "no-store",
        Vary: "authorization, x-user-role",
        ...extraHeaders,
      },
      correlationId,
    ),
  });
}

export async function GET(request: Request): Promise<NextResponse> {
  const correlationId = resolveCorrelationId(request.headers);

  const authResult = await verifyEntraAccessToken(
    request.headers.get("authorization"),
  );

  const demoRole = normalizeUserRole(resolveRequestRole(request));

  const principal =
    authResult.ok
      ? authResult.principal
      : canBypassAuthInCurrentEnvironment() && demoRole
        ? {
            id: "demo-user",
            role: demoRole,
            displayName: "Demo User",
          }
        : null;

  if (!principal) {
    auditLog({
      event: "dashboard_access_denied",
      correlationId,
      level: "warn",
      resource: "dashboard",
      action: "read",
      outcome: "failure",
      details: {
        reason: authResult.ok ? "missing-principal" : authResult.code,
      },
    });

    return buildJsonResponse(
      {
        code: "AUTH_UNAUTHORIZED",
        message: "Unauthorized request.",
      },
      401,
      correlationId,
    );
  }

  const key = resolveRateLimitKey(request, principal.id);
  const limit = rateLimit(key);

  if (!limit.allowed) {
    auditLog({
      event: "dashboard_rate_limited",
      correlationId,
      level: "warn",
      actorId: principal.id,
      role: principal.role,
      resource: "dashboard",
      action: "read",
      outcome: "failure",
      details: {
        retryAfterSeconds: limit.retryAfterSeconds,
      },
    });

    return buildJsonResponse(
      {
        code: "RATE_LIMITED",
        message: "Too many requests.",
      },
      429,
      correlationId,
      {
        "Retry-After": String(limit.retryAfterSeconds),
        "X-RateLimit-Remaining": String(limit.remaining),
      },
    );
  }

  if (!hasPermission(principal.role, "dashboard:read")) {
    auditLog({
      event: "dashboard_forbidden",
      correlationId,
      level: "warn",
      actorId: principal.id,
      role: principal.role,
      resource: "dashboard",
      action: "read",
      outcome: "failure",
      details: {
        requiredPermission: "dashboard:read",
      },
    });

    return buildJsonResponse(
      {
        code: "AUTH_FORBIDDEN",
        message: "Forbidden request.",
      },
      403,
      correlationId,
      {
        "X-RateLimit-Remaining": String(limit.remaining),
      },
    );
  }

  const url = new URL(request.url);
  const accountInput = url.searchParams.get("account");

  if (accountInput) {
    const sanitized = sanitizeUntrustedText(accountInput);

    if (hasPromptInjectionRisk(sanitized)) {
      auditLog({
        event: "prompt_injection_blocked",
        correlationId,
        level: "warn",
        actorId: principal.id,
        role: principal.role,
        resource: "dashboard",
        action: "read",
        outcome: "failure",
        details: {
          field: "account",
        },
      });

      return buildJsonResponse(
        {
          code: "INPUT_VALIDATION_FAILED",
          message: "Input validation failed.",
        },
        400,
        correlationId,
        {
          "X-RateLimit-Remaining": String(limit.remaining),
        },
      );
    }
  }

  auditLog({
    event: "dashboard_request_started",
    correlationId,
    actorId: principal.id,
    role: principal.role,
    resource: "dashboard",
    action: "read",
    outcome: "success",
  });

  try {
    const payload = await fetchDashboardData();

    auditLog({
      event: "dashboard_request_completed",
      correlationId,
      actorId: principal.id,
      role: principal.role,
      resource: "dashboard",
      action: "read",
      outcome: "success",
    });

    return buildJsonResponse(payload, 200, correlationId, {
      "X-RateLimit-Remaining": String(limit.remaining),
    });
  } catch {
    auditLog({
      event: "dashboard_request_failed",
      correlationId,
      level: "error",
      actorId: principal.id,
      role: principal.role,
      resource: "dashboard",
      action: "read",
      outcome: "failure",
    });

    return buildJsonResponse(
      {
        code: "DASHBOARD_LOAD_FAILED",
        message: "Failed to load dashboard data.",
      },
      500,
      correlationId,
      {
        "X-RateLimit-Remaining": String(limit.remaining),
      },
    );
  }
}