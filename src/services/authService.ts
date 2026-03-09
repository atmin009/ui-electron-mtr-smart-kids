/**
 * Key-based authentication service.
 * - When VITE_API_URL is set: validates via API (MySQL)
 * - Otherwise: validates against LocalStorage keys
 */

import { getKeys } from './adminStore';
import { persistElectronStorage } from './electronStorage';
import { useApi } from '../config/api';
import { apiValidateAccessKey } from './apiClient';

const AUTH_STORAGE_KEY = 'mtr_smart_learning_auth';

export interface AuthState {
  authenticated: boolean;
  accessKey: string;
  validatedAt: number;
  isAdmin?: boolean;
  /** From API validate; null = all apps */
  allowedAppIds?: string[] | null;
}

const FALLBACK_KEYS = new Set([
  'MTR-2024-DEMO',
  'MTR-ADMIN-001',
  'MTR-SMART-LEARNING',
  'mtr-test',
]);
const FALLBACK_ADMIN_KEY = 'MTR-ADMIN-001';

const MOCK_API_DELAY = 600;

export async function validateAccessKey(
  key: string
): Promise<{
  valid: boolean;
  isAdmin?: boolean;
  allowedAppIds?: string[] | null;
  message?: string;
}> {
  const trimmed = key.trim();
  if (!trimmed) {
    return { valid: false, message: 'กรุณากรอก Access Key' };
  }

  if (useApi()) {
    const result = await apiValidateAccessKey(trimmed);
    return {
      valid: result.valid,
      isAdmin: result.isAdmin,
      allowedAppIds: result.allowedAppIds ?? null,
      message: result.message,
    };
  }

  await new Promise((r) => setTimeout(r, MOCK_API_DELAY));

  const storedKeys = (await getKeys()).filter((r) => r.status === 'active');
  if (storedKeys.length > 0) {
    const upper = trimmed.toUpperCase();
    const match = storedKeys.find((r) => r.key.toUpperCase() === upper);
    if (match) {
      return {
        valid: true,
        isAdmin: match.isAdmin,
        allowedAppIds: match.allowedAppIds ?? null,
      };
    }
    return { valid: false, message: 'Access Key ไม่ถูกต้อง กรุณาลองใหม่' };
  }

  const valid =
    FALLBACK_KEYS.has(trimmed.toUpperCase()) || FALLBACK_KEYS.has(trimmed);
  const isAdmin = trimmed.toUpperCase() === FALLBACK_ADMIN_KEY.toUpperCase();
  return valid
    ? { valid: true, isAdmin }
    : { valid: false, message: 'Access Key ไม่ถูกต้อง กรุณาลองใหม่' };
}

export function saveAuthState(
  accessKey: string,
  isAdmin?: boolean,
  allowedAppIds?: string[] | null
): void {
  const state: AuthState = {
    authenticated: true,
    accessKey: accessKey.trim(),
    validatedAt: Date.now(),
    isAdmin: !!isAdmin,
    allowedAppIds: allowedAppIds ?? undefined,
  };
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state));
    persistElectronStorage();
  } catch (e) {
    console.warn('Failed to save auth state', e);
  }
}

export function loadAuthState(): AuthState | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const state = JSON.parse(raw) as AuthState;
    if (!state || !state.authenticated || !state.accessKey) return null;
    return state;
  } catch {
    return null;
  }
}

export function clearAuthState(): void {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    persistElectronStorage();
  } catch (e) {
    console.warn('Failed to clear auth state', e);
  }
}
