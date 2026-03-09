/**
 * API configuration.
 * Set VITE_API_URL in .env to use MySQL backend; leave empty for localStorage mode.
 */
export const API_BASE_URL =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL
    ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '')
    : '';

export function useApi(): boolean {
  return !!API_BASE_URL;
}
