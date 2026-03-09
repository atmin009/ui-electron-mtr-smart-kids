import { Router } from 'express';
import { query } from '../db';

const router = Router();

/** POST /api/auth/validate - Validate access key */
router.post('/validate', async (req, res) => {
  try {
    const { key } = req.body;
    const trimmed = String(key || '').trim();
    if (!trimmed) {
      return res.status(400).json({
        valid: false,
        message: 'กรุณากรอก Access Key',
      });
    }

    const rows = await query<Record<string, unknown>[]>(
      'SELECT id, is_admin, allowed_app_ids FROM `keys` WHERE status = ? AND UPPER(`key`) = ?',
      ['active', trimmed.toUpperCase()]
    );

    if (rows.length > 0) {
      const row = rows[0];
      let allowedAppIds: string[] | null = null;
      if (row.allowed_app_ids != null) {
        try {
          const parsed = JSON.parse(row.allowed_app_ids as string);
          allowedAppIds = Array.isArray(parsed) ? parsed : null;
        } catch {
          allowedAppIds = null;
        }
      }
      return res.json({
        valid: true,
        isAdmin: !!row.is_admin,
        allowedAppIds: allowedAppIds || undefined,
      });
    }

    // Fallback keys when DB has no keys
    const FALLBACK_KEYS = new Set([
      'MTR-2024-DEMO',
      'MTR-ADMIN-001',
      'MTR-SMART-LEARNING',
      'mtr-test',
    ]);
    const upper = trimmed.toUpperCase();
    const valid = FALLBACK_KEYS.has(upper) || FALLBACK_KEYS.has(trimmed);
    const isAdmin = upper === 'MTR-ADMIN-001';

    if (valid) {
      return res.json({ valid: true, isAdmin });
    }

    res.json({
      valid: false,
      message: 'Access Key ไม่ถูกต้อง กรุณาลองใหม่',
    });
  } catch (err) {
    console.error('POST /api/auth/validate', err);
    res.status(500).json({
      valid: false,
      message: 'เกิดข้อผิดพลาดในการตรวจสอบ',
    });
  }
});

export default router;
