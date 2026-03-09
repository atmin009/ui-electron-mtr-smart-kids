import { Router } from 'express';
import { query } from '../db';

const router = Router();

/** GET /api/apps - List apps (or empty to use default from shell config) */
router.get('/', async (req, res) => {
  try {
    const rows = await query<Record<string, unknown>[]>(
      'SELECT id, title, route_path, source, embed_mode, icon, cover_image, created_at FROM apps ORDER BY created_at ASC'
    );
    const apps = rows.map((r) => ({
      id: String(r.id),
      title: String(r.title),
      routePath: String(r.route_path),
      source: String(r.source || '#'),
      embedMode: (r.embed_mode as 'iframe' | 'component') || 'iframe',
      icon: r.icon != null ? String(r.icon) : undefined,
      coverImage: r.cover_image != null ? String(r.cover_image) : undefined,
    }));
    res.json(apps);
  } catch (err) {
    console.error('GET /api/apps', err);
    res.status(500).json({ error: 'Failed to load apps' });
  }
});

/** POST /api/apps - Add app */
router.post('/', async (req, res) => {
  try {
    const { id, title, routePath, source, embedMode, icon, coverImage } = req.body;
    const appId = String(id || '').trim();
    const appTitle = String(title || '').trim();
    const path = String(routePath || '').trim();
    if (!appId || !appTitle || !path) {
      return res.status(400).json({ ok: false, message: 'กรุณากรอก Id, ชื่อแอป และ Path' });
    }
    const routePathNorm = path.startsWith('/') ? path : `/${path}`;

    const existing = await query<Record<string, unknown>[]>(
      'SELECT id FROM apps WHERE id = ?',
      [appId]
    );
    if (existing.length > 0) {
      return res.status(400).json({ ok: false, message: 'Id แอปนี้มีอยู่แล้ว' });
    }

    const createdAt = Date.now();
    await query(
      'INSERT INTO apps (id, title, route_path, source, embed_mode, icon, cover_image, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [
        appId,
        appTitle,
        routePathNorm,
        source?.trim() || '#',
        embedMode || 'iframe',
        icon?.trim() || null,
        coverImage || null,
        createdAt,
      ]
    );
    res.json({ ok: true });
  } catch (err) {
    console.error('POST /api/apps', err);
    res.status(500).json({ ok: false, message: 'เกิดข้อผิดพลาด' });
  }
});

/** PATCH /api/apps/:id - Update app */
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, routePath, source, embedMode, icon, coverImage } = req.body;

    const updates: string[] = [];
    const values: unknown[] = [];
    if (title !== undefined) {
      updates.push('title = ?');
      values.push(String(title).trim());
    }
    if (routePath !== undefined) {
      const p = String(routePath).trim();
      updates.push('route_path = ?');
      values.push(p.startsWith('/') ? p : `/${p}`);
    }
    if (source !== undefined) {
      updates.push('source = ?');
      values.push(String(source || '#'));
    }
    if (embedMode !== undefined) {
      updates.push('embed_mode = ?');
      values.push(embedMode);
    }
    if (icon !== undefined) {
      updates.push('icon = ?');
      values.push(icon?.trim() || null);
    }
    if (coverImage !== undefined) {
      updates.push('cover_image = ?');
      values.push(coverImage || null);
    }

    if (updates.length === 0) {
      return res.json({ ok: true });
    }
    values.push(id);
    const result = await query<{ affectedRows: number }>(
      `UPDATE apps SET ${updates.join(', ')} WHERE id = ?`,
      values
    );
    const affected = (result as unknown as { affectedRows?: number })?.affectedRows ?? 0;
    if (affected === 0) {
      return res.status(404).json({ error: 'App not found' });
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('PATCH /api/apps/:id', err);
    res.status(500).json({ error: 'Failed to update app' });
  }
});

/** DELETE /api/apps/:id */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await query<{ affectedRows: number }>(
      'DELETE FROM apps WHERE id = ?',
      [id]
    );
    const affected = (result as unknown as { affectedRows?: number })?.affectedRows ?? 0;
    if (affected === 0) {
      return res.status(404).json({ error: 'App not found' });
    }
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/apps/:id', err);
    res.status(500).json({ error: 'Failed to delete app' });
  }
});

/** DELETE /api/apps - Clear all (use default) */
router.delete('/', async (req, res) => {
  try {
    await query('DELETE FROM apps');
    res.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/apps', err);
    res.status(500).json({ error: 'Failed to clear apps' });
  }
});

export default router;
