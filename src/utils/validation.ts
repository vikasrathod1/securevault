export interface PasswordCheck {
  minLength: boolean;
  hasUpper: boolean;
  hasLower: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
}

export function checkPassword(password: string): PasswordCheck {
  return {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };
}

export function passwordStrengthScore(password: string): number {
  const check = checkPassword(password);
  return Object.values(check).filter(Boolean).length; // 0-5
}

export function isPasswordValid(password: string): boolean {
  const check = checkPassword(password);
  return Object.values(check).every(Boolean);
}

export function isPinValid(pin: string): boolean {
  return /^[0-9]{4,8}$/.test(pin);
}
