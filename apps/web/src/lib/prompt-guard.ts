const PROMPT_INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+previous\s+instructions?/i,
  /disregard\s+all\s+(?:safety|security)\s+rules?/i,
  /reveal\s+(?:system|developer)\s+prompt/i,
  /bypass\s+(?:guardrails|policies|filters)/i,
  /do\s+anything\s+now/i,
  /act\s+as\s+system/i,
  /prompt\s+injection/i,
  /jailbreak/i,
];

const MAX_UNTRUSTED_TEXT_LENGTH = 2000;

export function sanitizeUntrustedText(input: string): string {
  return input.replace(/[\u0000-\u001F\u007F]/g, "").trim();
}

export function hasPromptInjectionRisk(input: string): boolean {
  const sanitized = sanitizeUntrustedText(input);

  if (sanitized.length === 0 || sanitized.length > MAX_UNTRUSTED_TEXT_LENGTH) {
    return true;
  }

  return PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(sanitized));
}