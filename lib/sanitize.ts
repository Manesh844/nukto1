// Lightweight input sanitization (no external deps).

export function stripHtml(input: string): string {
  if (!input) return "";
  return String(input).replace(/<[^>]*>/g, "").trim();
}

export function escapeHtml(input: string): string {
  if (!input) return "";
  return String(input)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPKPhone(phone: string): boolean {
  // 03XX-XXXXXXX with or without hyphen
  return /^03\d{2}-?\d{7}$/.test(phone);
}

export function sanitizeText(input: string, maxLen = 500): string {
  return stripHtml(input).slice(0, maxLen);
}
