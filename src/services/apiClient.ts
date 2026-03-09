/**
 * API client for Media Smart Kids backend (MySQL).
 * Used when VITE_API_URL is configured.
 */

import { API_BASE_URL } from '../config/api';
import type { KeyRecord } from './adminStore';
import type { ChildAppDefinition } from '../config/shellConfig';

async function fetchApi<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // 400 responses may contain { ok: false, message } - return for add/update
    if (res.status === 400 && data && typeof data === 'object' && 'ok' in data) {
      return data as T;
    }
    throw new Error(data.message || data.error || `HTTP ${res.status}`);
  }
  return data as T;
}

// --- Keys ---
export async function apiGetKeys(): Promise<KeyRecord[]> {
  const list = await fetchApi<Array<{
    id: string;
    key: string;
    status: string;
    isAdmin: boolean;
    owner?: string;
    allowedAppIds?: string[];
    createdAt: number;
  }>>('/api/keys');
  return list.map((r) => ({
    id: r.id,
    key: r.key,
    status: r.status as 'active' | 'revoked',
    isAdmin: r.isAdmin,
    owner: r.owner,
    allowedAppIds: r.allowedAppIds,
    createdAt: r.createdAt,
  }));
}

export async function apiAddKey(
  key: string,
  isAdmin: boolean,
  options?: { owner?: string; allowedAppIds?: string[] }
): Promise<{ ok: boolean; message?: string }> {
  return fetchApi<{ ok: boolean; message?: string }>('/api/keys', {
    method: 'POST',
    body: JSON.stringify({
      key,
      isAdmin,
      owner: options?.owner,
      allowedAppIds: options?.allowedAppIds,
    }),
  });
}

export async function apiUpdateKeyStatus(
  id: string,
  status: 'active' | 'revoked'
): Promise<void> {
  await fetchApi(`/api/keys/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function apiUpdateKey(
  id: string,
  options: { isAdmin?: boolean; owner?: string; allowedAppIds?: string[] | null }
): Promise<void> {
  const body: Record<string, unknown> = {};
  if (options.isAdmin !== undefined) body.isAdmin = options.isAdmin;
  if (options.owner !== undefined) body.owner = options.owner;
  if (options.allowedAppIds !== undefined) body.allowedAppIds = options.allowedAppIds;
  await fetchApi(`/api/keys/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export async function apiDeleteKey(id: string): Promise<void> {
  await fetchApi(`/api/keys/${id}`, { method: 'DELETE' });
}

// --- Apps ---
export async function apiGetApps(): Promise<ChildAppDefinition[]> {
  const list = await fetchApi<Array<{
    id: string;
    title: string;
    routePath: string;
    source: string;
    embedMode: string;
    icon?: string;
    coverImage?: string;
  }>>('/api/apps');
  return list.map((r) => ({
    id: r.id,
    title: r.title,
    routePath: r.routePath,
    source: r.source,
    embedMode: (r.embedMode as 'iframe' | 'component') || 'iframe',
    icon: r.icon,
    coverImage: r.coverImage,
  }));
}

export async function apiAddApp(
  app: ChildAppDefinition
): Promise<{ ok: boolean; message?: string }> {
  return fetchApi<{ ok: boolean; message?: string }>('/api/apps', {
    method: 'POST',
    body: JSON.stringify({
      id: app.id,
      title: app.title,
      routePath: app.routePath,
      source: app.source,
      embedMode: app.embedMode,
      icon: app.icon,
      coverImage: app.coverImage,
    }),
  });
}

export async function apiUpdateApp(
  id: string,
  updates: Partial<ChildAppDefinition>
): Promise<void> {
  const body: Record<string, unknown> = {};
  if (updates.title !== undefined) body.title = updates.title;
  if (updates.routePath !== undefined) body.routePath = updates.routePath;
  if (updates.source !== undefined) body.source = updates.source;
  if (updates.embedMode !== undefined) body.embedMode = updates.embedMode;
  if (updates.icon !== undefined) body.icon = updates.icon;
  if (updates.coverImage !== undefined) body.coverImage = updates.coverImage;
  await fetchApi(`/api/apps/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export async function apiDeleteApp(id: string): Promise<void> {
  await fetchApi(`/api/apps/${id}`, { method: 'DELETE' });
}

export async function apiClearApps(): Promise<void> {
  await fetchApi('/api/apps', { method: 'DELETE' });
}

// --- Auth ---
export async function apiValidateAccessKey(
  key: string
): Promise<{
  valid: boolean;
  isAdmin?: boolean;
  allowedAppIds?: string[];
  message?: string;
}> {
  return fetchApi<{
    valid: boolean;
    isAdmin?: boolean;
    allowedAppIds?: string[];
    message?: string;
  }>('/api/auth/validate', {
    method: 'POST',
    body: JSON.stringify({ key }),
  });
}
