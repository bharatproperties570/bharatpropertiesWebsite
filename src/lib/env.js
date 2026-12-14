/* global process */

export const IS_PRODUCTION = process.env.NODE_ENV === 'production';

export function getSiteUrl() {
  const url = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.bharatproperties.co';
  return url.replace(/\/+$/, '');
}

export function validateServerEnv() {
  if (typeof window !== 'undefined') return;

  const dangerousKeys = [
    'NEXT_PUBLIC_CRM_API_KEY',
    'NEXT_PUBLIC_GEMINI_API_KEY',
    'NEXT_PUBLIC_CRM_KEY',
  ];
  for (const key of dangerousKeys) {
    if (process.env[key]) {
      console.error(
        `[SECURITY ERROR] ${key} must not be exposed with NEXT_PUBLIC_. Use server-only environment variables instead.`
      );
    }
  }
}
