export interface AuthValidationResult {
  valid: boolean;
  error?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): AuthValidationResult {
  const trimmed = email.trim();
  if (!trimmed) {
    return { valid: false, error: "Email address is required." };
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return { valid: false, error: "Enter a valid email address." };
  }
  return { valid: true };
}

export function validatePassword(password: string): AuthValidationResult {
  if (!password) {
    return { valid: false, error: "Password is required." };
  }
  if (password.length < 8) {
    return {
      valid: false,
      error: "Password must be at least 8 characters long.",
    };
  }
  return { valid: true };
}

/**
 * Prevents open-redirect vulnerabilities by permitting only relative
 * same-origin paths starting with a single "/".
 */
export function sanitizeNextPath(
  candidate: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!candidate) return fallback;
  const trimmed = candidate.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }
  return trimmed;
}
