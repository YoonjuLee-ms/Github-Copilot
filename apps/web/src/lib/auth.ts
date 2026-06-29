export const USER_ROLES = [
  "ats",
  "sales-specialist",
  "account-executive",
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export type Permission =
  | "dashboard:read"
  | "dashboard:next-actions:read"
  | "dashboard:export:write";

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  ats: ["dashboard:read", "dashboard:next-actions:read", "dashboard:export:write"],
  "sales-specialist": ["dashboard:read"],
  "account-executive": ["dashboard:read", "dashboard:next-actions:read"],
};

const ENTRA_ROLE_TO_USER_ROLE: Record<string, UserRole> = {
  ATS: "ats",
  SalesSpecialist: "sales-specialist",
  AccountExecutive: "account-executive",
};

function isUserRole(value: string): value is UserRole {
  return USER_ROLES.includes(value as UserRole);
}

export function normalizeUserRole(value: string | null | undefined): UserRole | null {
  if (!value) {
    return null;
  }

  const normalized = value.trim().toLowerCase();
  return isUserRole(normalized) ? normalized : null;
}

export function resolveClientUserRole(): UserRole {
  return normalizeUserRole(process.env.NEXT_PUBLIC_DEMO_USER_ROLE) ?? "ats";
}

export function canViewNextActions(role: UserRole): boolean {
  return role === "ats" || role === "account-executive";
}

export function resolveRoleFromEntraClaims(claims: string[]): UserRole | null {
  for (const claim of claims) {
    const mappedRole = ENTRA_ROLE_TO_USER_ROLE[claim];

    if (mappedRole) {
      return mappedRole;
    }
  }

  return null;
}

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}