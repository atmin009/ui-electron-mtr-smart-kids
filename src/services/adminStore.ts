/**
 * Admin storage: Keys and Apps.
 * - When VITE_API_URL is set: uses MySQL backend via API
 * - Otherwise: uses LocalStorage (Electron persists to file)
 */

import type { ChildAppDefinition } from '../config/shellConfig';
import { persistElectronStorage } from './electronStorage';
import { shellConfig } from '../config/shellConfig';
import { useApi } from '../config/api';
import * as api from './apiClient';

const STORAGE_KEYS = 'mtr_smart_learning_admin_keys';
const STORAGE_APPS = 'mtr_smart_learning_admin_apps';

// --- Keys ---

export type KeyStatus = 'active' | 'revoked';

export interface KeyRecord {
  id: string;
  key: string;
  status: KeyStatus;
  isAdmin: boolean;
  owner?: string;
  allowedAppIds?: string[];
  createdAt: number;
}

function loadKeysRaw(): KeyRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS);
    if (!raw) return [];
    const list = JSON.parse(raw) as KeyRecord[];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function saveKeys(list: KeyRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS, JSON.stringify(list));
    persistElectronStorage();
  } catch (e) {
    console.warn('Failed to save admin keys', e);
  }
}

export async function getKeys(): Promise<KeyRecord[]> {
  if (useApi()) return api.apiGetKeys();
  return loadKeysRaw();
}

export interface AddKeyOptions {
  isAdmin?: boolean;
  owner?: string;
  allowedAppIds?: string[];
}

export async function addKey(
  key: string,
  isAdmin: boolean,
  options?: AddKeyOptions
): Promise<{ ok: boolean; message?: string }> {
  if (useApi()) {
    return api.apiAddKey(key, isAdmin, {
      owner: options?.owner,
      allowedAppIds: options?.allowedAppIds,
    });
  }
  const trimmed = key.trim();
  if (!trimmed) return { ok: false, message: 'กรุณากรอก Key' };
  const list = loadKeysRaw();
  const upper = trimmed.toUpperCase();
  if (list.some((r) => r.key.toUpperCase() === upper)) {
    return { ok: false, message: 'Key นี้มีอยู่แล้ว' };
  }
  const record: KeyRecord = {
    id: `key-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    key: trimmed,
    status: 'active',
    isAdmin: !!isAdmin,
    owner: options?.owner?.trim() || undefined,
    allowedAppIds:
      options?.allowedAppIds && options.allowedAppIds.length > 0
        ? options.allowedAppIds
        : undefined,
    createdAt: Date.now(),
  };
  saveKeys([...list, record]);
  return { ok: true };
}

export async function updateKeyStatus(id: string, status: KeyStatus): Promise<boolean> {
  if (useApi()) {
    await api.apiUpdateKeyStatus(id, status);
    return true;
  }
  const list = loadKeysRaw();
  const idx = list.findIndex((r) => r.id === id);
  if (idx === -1) return false;
  list[idx] = { ...list[idx], status };
  saveKeys(list);
  return true;
}

export interface UpdateKeyOptions {
  isAdmin?: boolean;
  owner?: string;
  allowedAppIds?: string[] | null;
}

export async function updateKey(id: string, options: UpdateKeyOptions): Promise<boolean> {
  if (useApi()) {
    await api.apiUpdateKey(id, options);
    return true;
  }
  const list = loadKeysRaw();
  const idx = list.findIndex((r) => r.id === id);
  if (idx === -1) return false;
  const prev = list[idx];
  list[idx] = {
    ...prev,
    ...(options.isAdmin !== undefined && { isAdmin: options.isAdmin }),
    ...(options.owner !== undefined && { owner: options.owner?.trim() || undefined }),
    ...(options.allowedAppIds !== undefined && {
      allowedAppIds:
        options.allowedAppIds && options.allowedAppIds.length > 0
          ? options.allowedAppIds
          : undefined,
    }),
  };
  saveKeys(list);
  return true;
}

export async function deleteKey(id: string): Promise<boolean> {
  if (useApi()) {
    await api.apiDeleteKey(id);
    return true;
  }
  const list = loadKeysRaw().filter((r) => r.id !== id);
  if (list.length === loadKeysRaw().length) return false;
  saveKeys(list);
  return true;
}

export function maskKey(key: string): string {
  if (key.length <= 4) return '****';
  return key.slice(0, 2) + '***' + key.slice(-2);
}

/**
 * Returns app ids that this key can access. null = all apps.
 * For API mode: use allowedAppIds from auth state (passed from validate).
 * For localStorage: read from stored keys.
 */
export function getKeyPermissions(accessKey: string): string[] | null {
  const list = loadKeysRaw().filter((r) => r.status === 'active');
  const upper = accessKey.trim().toUpperCase();
  const record = list.find((r) => r.key.toUpperCase() === upper);
  if (!record) return null;
  if (!record.allowedAppIds || record.allowedAppIds.length === 0) return null;
  return record.allowedAppIds;
}

// --- Apps ---

function loadAppsRaw(): ChildAppDefinition[] {
  try {
    const raw = localStorage.getItem(STORAGE_APPS);
    if (!raw) return [];
    const list = JSON.parse(raw) as ChildAppDefinition[];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function saveApps(list: ChildAppDefinition[]): void {
  try {
    localStorage.setItem(STORAGE_APPS, JSON.stringify(list));
    persistElectronStorage();
  } catch (e) {
    console.warn('Failed to save admin apps', e);
  }
}

export async function getApps(): Promise<ChildAppDefinition[]> {
  if (useApi()) {
    const stored = await api.apiGetApps();
    if (stored.length > 0) return stored;
    return [...shellConfig.childApps];
  }
  const stored = loadAppsRaw();
  if (stored.length > 0) return stored;
  return [...shellConfig.childApps];
}

export async function hasStoredApps(): Promise<boolean> {
  if (useApi()) {
    const apps = await api.apiGetApps();
    return apps.length > 0;
  }
  return loadAppsRaw().length > 0;
}

export async function setApps(list: ChildAppDefinition[]): Promise<void> {
  if (useApi()) {
    await api.apiClearApps();
    for (const app of list) {
      await api.apiAddApp(app);
    }
    return;
  }
  saveApps(list);
}

export async function addApp(
  app: ChildAppDefinition
): Promise<{ ok: boolean; message?: string }> {
  if (useApi()) {
    return api.apiAddApp(app);
  }
  if (!app.id?.trim() || !app.title?.trim() || !app.routePath?.trim()) {
    return { ok: false, message: 'กรุณากรอก Id, ชื่อแอป และ Path' };
  }
  const list = await getApps();
  if (list.some((a) => a.id === app.id)) {
    return { ok: false, message: 'Id แอปนี้มีอยู่แล้ว' };
  }
  const path = app.routePath.startsWith('/') ? app.routePath : `/${app.routePath}`;
  saveApps([
    ...list,
    { ...app, routePath: path, source: app.source || '#', embedMode: app.embedMode || 'iframe' },
  ]);
  return { ok: true };
}

export async function updateApp(
  id: string,
  updates: Partial<ChildAppDefinition>
): Promise<boolean> {
  if (useApi()) {
    await api.apiUpdateApp(id, updates);
    return true;
  }
  const list = await getApps();
  const idx = list.findIndex((a) => a.id === id);
  if (idx === -1) return false;
  const path =
    updates.routePath?.startsWith('/')
      ? updates.routePath
      : updates.routePath
        ? `/${updates.routePath}`
        : list[idx].routePath;
  list[idx] = { ...list[idx], ...updates, routePath: path ?? list[idx].routePath };
  saveApps(list);
  return true;
}

export async function deleteApp(id: string): Promise<boolean> {
  if (useApi()) {
    await api.apiDeleteApp(id);
    return true;
  }
  const list = await getApps();
  const filtered = list.filter((a) => a.id !== id);
  if (filtered.length === list.length) return false;
  saveApps(filtered);
  return true;
}

export async function getEffectiveChildApps(): Promise<ChildAppDefinition[]> {
  if (useApi()) {
    const stored = await api.apiGetApps();
    if (stored.length > 0) return stored;
    return shellConfig.childApps;
  }
  const stored = loadAppsRaw();
  if (stored.length > 0) return stored;
  return shellConfig.childApps;
}
