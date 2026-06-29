import { createRemoteJWKSet, jwtVerify, type JWTPayload } from "jose";

import { resolveRoleFromEntraClaims, type UserRole } from "@/lib/auth";
import { getManagedSecret } from "@/lib/key-vault";

export type AuthPrincipal = {
  id: string;
  role: UserRole;
  displayName: string;
};

type VerifyTokenResult =
  | { ok: true; principal: AuthPrincipal }
  | { ok: false; code: "AUTH_UNAUTHORIZED" | "AUTH_FORBIDDEN" };

type EntraConfig = {
  issuer: string;
  audience: string;
  jwksUri: string;
};

let jwksCache: ReturnType<typeof createRemoteJWKSet> | null = null;
let cachedJwksUri: string | null = null;

function extractTokenFromAuthorizationHeader(
  authorizationHeader: string | null,
): string | null {
  if (!authorizationHeader) {
    return null;
  }

  const [scheme, token] = authorizationHeader.split(" ");

  if (!scheme || !token) {
    return null;
  }

  if (scheme.toLowerCase() !== "bearer") {
    return null;
  }

  return token.trim();
}

async function resolveEntraConfig(): Promise<EntraConfig | null> {
  const tenantId = await getManagedSecret("ENTRA_TENANT_ID");
  const audience = await getManagedSecret("ENTRA_CLIENT_ID");

  if (!tenantId || !audience) {
    return null;
  }

  const issuer =
    (await getManagedSecret("ENTRA_ISSUER")) ??
    `https://login.microsoftonline.com/${tenantId}/v2.0`;

  const jwksUri =
    (await getManagedSecret("ENTRA_JWKS_URI")) ??
    `https://login.microsoftonline.com/${tenantId}/discovery/v2.0/keys`;

  return {
    issuer,
    audience,
    jwksUri,
  };
}

function resolveRoleFromPayload(payload: JWTPayload): UserRole | null {
  const rolesClaim = payload.roles;

  if (!Array.isArray(rolesClaim)) {
    return null;
  }

  const normalizedClaims = rolesClaim.filter(
    (item): item is string => typeof item === "string",
  );

  return resolveRoleFromEntraClaims(normalizedClaims);
}

function resolvePrincipal(payload: JWTPayload): AuthPrincipal | null {
  const role = resolveRoleFromPayload(payload);

  if (!role) {
    return null;
  }

  const id =
    (typeof payload.oid === "string" && payload.oid) ||
    (typeof payload.sub === "string" && payload.sub) ||
    null;

  if (!id) {
    return null;
  }

  const displayName =
    (typeof payload.name === "string" && payload.name) ||
    (typeof payload.preferred_username === "string" && payload.preferred_username) ||
    "unknown-user";

  return {
    id,
    role,
    displayName,
  };
}

function canBypassAuthInCurrentEnvironment(): boolean {
  return (
    process.env.NODE_ENV !== "production" &&
    (process.env.ENABLE_AUTH_BYPASS ?? "true") === "true"
  );
}

export async function verifyEntraAccessToken(
  authorizationHeader: string | null,
): Promise<VerifyTokenResult> {
  const token = extractTokenFromAuthorizationHeader(authorizationHeader);

  if (!token) {
    return { ok: false, code: "AUTH_UNAUTHORIZED" };
  }

  const config = await resolveEntraConfig();

  if (!config) {
    if (canBypassAuthInCurrentEnvironment()) {
      return { ok: false, code: "AUTH_UNAUTHORIZED" };
    }

    return { ok: false, code: "AUTH_UNAUTHORIZED" };
  }

  if (!jwksCache || cachedJwksUri !== config.jwksUri) {
    jwksCache = createRemoteJWKSet(new URL(config.jwksUri));
    cachedJwksUri = config.jwksUri;
  }

  try {
    const result = await jwtVerify(token, jwksCache, {
      issuer: config.issuer,
      audience: config.audience,
      algorithms: ["RS256"],
    });

    const principal = resolvePrincipal(result.payload);

    if (!principal) {
      return { ok: false, code: "AUTH_FORBIDDEN" };
    }

    return {
      ok: true,
      principal,
    };
  } catch {
    return { ok: false, code: "AUTH_UNAUTHORIZED" };
  }
}