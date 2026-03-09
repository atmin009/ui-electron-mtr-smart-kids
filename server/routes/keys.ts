import { Router } from 'express';
import { query } from '../db';

const router = Router();

export interface KeyRecord {
  id: string;
  key: string;
  status: 'active' | 'revoked';
  is_admin: number;
  owner: string | null;
  allowed_app_ids: string[] | null;
  created_at: number;
}

function toKeyRecord(row: Record<string, unknown>): KeyRecord {
  let allowedAppIds: string[] | null = null;
  if (row.allowed_app_ids != null) {
    try {
      const parsed = JSON.parse(row.allowed_app_ids as string);
      allowedAppIds = Array.isArray(parsed) ? parsed : null;
    } catch {
      allowedAppIds = null;
    }
  }
  return {
    id: String(row.id),
    key: String(row.key),
    status: (row.status as 'active' | 'revoked') || 'active',
    is_admin: Number(row.is_admin) || 0,
    owner: row.owner != null ? String(row.owner) : null,
    allowed_app_ids: allowedAppIds,
    created_at: Number(row.created_at),
  };
}

/** GET /api/keys - List all keys */
router.get('/', async (req, res) => {
  try {
    const rows = await query<Record<string, unknown>[]>(
      'SELECT id, `key`, status, is_admin, owner, allowed_app_ids, created_at FROM `keys` ORDER BY created_at DESC'
    );
    const keys = rows.map(toKeyRecord).map((k) => ({
      id: k.id,
      key: k.key,
      status: k.status,
      isAdmin: !!k.is_admin,
      owner: k.owner || undefined,
      allowedAppIds: k.allowed_app_ids || undefined,
      createdAt: k.created_at,
    }));
    res.json(keys);
  } catch (err) {
    console.error('GET /api/keys', err);
    res.status(500).json({ error: 'Failed to load keys' });
  }
});

/** POST /api/keys - Add key */
router.post('/', async (req, res) => {
  try {
    const { key, isAdmin, owner, allowedAppIds } = req.body;
    const trimmed = String(key || '').trim();
    if (!trimmed) {
      return res.status(400).json({ ok: false, message: 'กรุณากรอก Key' });
    }
    const id = `key-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const upper = trimmed.toUpperCase();

    const existing = await query<Record<string, unknown>[]>(
      'SELECT id FROM `keys` WHERE UPPER(`key`) = ?',
      [upper]
    );
    if (existing.length > 0) {
      return res.status(400).json({ ok: false, message: 'Key นี้มีอยู่แล้ว' });
    }

    const allowedJson =
      allowedAppIds && Array.isArray(allowedAppIds) && allowedAppIds.length > 0
        ? JSON.stringify(allowedAppIds)
        : null;
    const createdAt = Date.now();

    await query(
      'INSERT INTO `keys` (id, `key`, status, is_admin, owner, allowed_app_ids, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, trimmed, 'active', isAdmin ? 1 : 0, owner?.trim() || null, allowedJson, createdAt]
    );
    res.json({ ok: true });
  } catch (err) {
    console.error('POST /api/keys', err);
    res.status(500).json({ ok: false, message: 'เกิดข้อผิดพลาด' });
  }
});

/** PATCH /api/keys/:id - Update key status or details */
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, isAdmin, owner, allowedAppIds } = req.body;

    if (status !== undefined) {
      if (status !== 'active' && status !== 'revoked') {
        return res.status(400).json({ error: 'Invalid status' });
      }
      await query('UPDATE `keys` SET status = ? WHERE id = ?', [status, id]);
    }

    if (isAdmin !== undefined || owner !== undefined || allowedAppIds !== undefined) {
      const updates: string[] = [];
      const values: unknown[] = [];
      if (isAdmin !== undefined) {
        updates.push('is_admin = ?');
        values.push(isAdmin ? 1 : 0);
      }
      if (owner !== undefined) {
        updates.push('owner = ?');
        values.push(owner?.trim() || null);
      }
      if (allowedAppIds !== undefined) {
        updates.push('allowed_app_ids = ?');
        values.push(
          allowedAppIds && Array.isArray(allowedAppIds) && allowedAppIds.length > 0
            ? JSON.stringify(allowedAppIds)
            : null
        );
      }
      values.push(id);
      await query(`UPDATE \`keys\` SET ${updates.join(', ')} WHERE id = ?`, values);
    }

    res.json({ ok: true });
  } catch (err) {
    console.error('PATCH /api/keys/:id', err);
    res.status(500).json({ error: 'Failed to update key' });
  }
});

/** DELETE /api/keys/:id */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query<{ affectedRows: number }>(
      'DELETE FROM `keys` WHERE id = ?',
      [id]
    );
    const affected = (result as unknown as { affectedRows?: number })?.affectedRows ?? 0;
    if (affected === 0) {
      return res.status(404).json({ error: 'Key not found' });
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/keys/:id', err);
    res.status(500).json({ error: 'Failed to delete key' });
  }
});

export default router;
