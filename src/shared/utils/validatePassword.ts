export type PasswordStrength = "weak" | "medium" | "strong";

export interface ValidatePasswordResult {
  isValid: boolean;
  errors: string[];
  strength: PasswordStrength;
}

const MESSAGES = {
  length: "Password must be at least 12 characters long",
  uppercase: "Password must contain at least one uppercase letter",
  lowercase: "Password must contain at least one lowercase letter",
  number: "Password must contain at least one number",
  special: "Password must contain at least one special character",
} as const;

const hasUppercase = (s: string) => /[A-Z]/.test(s);
const hasLowercase = (s: string) => /[a-z]/.test(s);
const hasNumber = (s: string) => /\d/.test(s);
// Common special characters set aligned with OWASP recommendations
const hasSpecial = (s: string) =>
  /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/.test(s);

export function validatePassword(password: string): ValidatePasswordResult {
  const errors: string[] = [];

  if (password.length < 12) {
    errors.push(MESSAGES.length);
  }
  if (!hasUppercase(password)) {
    errors.push(MESSAGES.uppercase);
  }
  if (!hasLowercase(password)) {
    errors.push(MESSAGES.lowercase);
  }
  if (!hasNumber(password)) {
    errors.push(MESSAGES.number);
  }
  if (!hasSpecial(password)) {
    errors.push(MESSAGES.special);
  }

  const isValid = errors.length === 0;

  // eslint-disable-next-line sonarjs/no-hardcoded-passwords
  let strength: PasswordStrength = "weak";
  if (isValid) {
    strength = password.length >= 16 ? "strong" : "medium";
  }

  return { isValid, errors, strength };
}
