const SALT_PREFIX = 'opentourismpms-v1:';

/**
 * Computes a salted SHA-256 hex digest using the browser Web Crypto API.
 */
export async function hashPassword(email: string, password: string): Promise<string> {
  const normalizedEmail = email.trim().toLowerCase();
  const payload = `${SALT_PREFIX}${normalizedEmail}:${password}`;
  const data = new TextEncoder().encode(payload);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Prevents CSV Formula Injection (CWE-1236) in Excel/LibreOffice exports.
 */
export function sanitizeCsvCell(value: string | number): string {
  const str = String(value);
  const needsPrefix = /^[=+\-@\t\r]/.test(str);
  const safe = needsPrefix ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

/**
 * Safely parses imported JSON while stripping dangerous prototype keys.
 */
export function parseSafeJson<T>(jsonText: string): T | null {
  try {
    return JSON.parse(jsonText, (key, value) => {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        return undefined;
      }
      return value;
    }) as T;
  } catch {
    return null;
  }
}
