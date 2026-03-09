import { useState, useMemo, useEffect } from 'react';
import {
  getKeys,
  getApps,
  addKey,
  updateKeyStatus,
  updateKey,
  deleteKey,
  maskKey,
  type KeyRecord,
  type KeyStatus,
} from '../services/adminStore';
import type { ChildAppDefinition } from '../config/shellConfig';

export default function AdminKeysPage() {
  const [keys, setKeys] = useState<KeyRecord[]>([]);
  const [apps, setApps] = useState<ChildAppDefinition[]>([]);

  useEffect(() => {
    getKeys().then(setKeys);
    getApps().then(setApps);
  }, []);

  const refresh = () => {
    getKeys().then(setKeys);
    getApps().then(setApps);
  };
  const [newKey, setNewKey] = useState('');
  const [newKeyAdmin, setNewKeyAdmin] = useState(false);
  const [newKeyOwner, setNewKeyOwner] = useState('');
  const [newKeyAllApps, setNewKeyAllApps] = useState(true);
  const [newKeyAllowedIds, setNewKeyAllowedIds] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editOwner, setEditOwner] = useState('');
  const [editAdmin, setEditAdmin] = useState(false);
  const [editAllApps, setEditAllApps] = useState(true);
  const [editAllowedIds, setEditAllowedIds] = useState<string[]>([]);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const resetAddForm = () => {
    setNewKey('');
    setNewKeyAdmin(false);
    setNewKeyOwner('');
    setNewKeyAllApps(true);
    setNewKeyAllowedIds([]);
  };

  const startEdit = (r: KeyRecord) => {
    setEditingId(r.id);
    setEditOwner(r.owner ?? '');
    setEditAdmin(r.isAdmin);
    setEditAllApps(!r.allowedAppIds || r.allowedAppIds.length === 0);
    setEditAllowedIds(r.allowedAppIds ?? []);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const result = await addKey(newKey, newKeyAdmin, {
      owner: newKeyOwner || undefined,
      allowedAppIds: newKeyAllApps ? undefined : newKeyAllowedIds,
    });
    if (result.ok) {
      setMessage({ type: 'ok', text: 'เพิ่ม Key สำเร็จ' });
      resetAddForm();
      refresh();
    } else {
      setMessage({ type: 'err', text: result.message ?? 'เกิดข้อผิดพลาด' });
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    setMessage(null);
    const ok = await updateKey(editingId, {
      isAdmin: editAdmin,
      owner: editOwner || undefined,
      allowedAppIds: editAllApps ? null : editAllowedIds,
    });
    if (ok) {
      setMessage({ type: 'ok', text: 'บันทึกสิทธิ์แล้ว' });
      setEditingId(null);
      refresh();
    } else {
      setMessage({ type: 'err', text: 'บันทึกไม่สำเร็จ' });
    }
  };

  const handleRevoke = async (id: string) => {
    await updateKeyStatus(id, 'revoked');
    refresh();
    setMessage({ type: 'ok', text: 'ปิดการใช้งาน Key แล้ว' });
  };

  const handleReactivate = async (id: string) => {
    await updateKeyStatus(id, 'active');
    refresh();
    setMessage({ type: 'ok', text: 'เปิดใช้งาน Key แล้ว' });
  };

  const handleDelete = async (id: string) => {
    if (confirmDelete === id) {
      await deleteKey(id);
      setConfirmDelete(null);
      setEditingId((prev) => (prev === id ? null : prev));
      refresh();
      setMessage({ type: 'ok', text: 'ลบ Key แล้ว' });
    } else {
      setConfirmDelete(id);
    }
  };

  const toggleAddAppId = (id: string) => {
    setNewKeyAllowedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleEditAppId = (id: string) => {
    setEditAllowedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const allowedAppsLabel = (r: KeyRecord) => {
    if (!r.allowedAppIds || r.allowedAppIds.length === 0) return 'ทุกแอป';
    const names = r.allowedAppIds
      .map((id) => apps.find((a) => a.id === id)?.title ?? id)
      .join(', ');
    return names || '—';
  };

  const activeCount = useMemo(() => keys.filter((k) => k.status === 'active').length, [keys]);
  const adminCount = useMemo(() => keys.filter((k) => k.isAdmin).length, [keys]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-kids-ink">จัดการ Key และสิทธิ์</h2>
        <p className="mt-1 text-sm text-kids-inkSoft">
          สถานะ: ใช้งานได้ {activeCount} · Admin {adminCount} · กำหนดเจ้าของและแอปที่เข้าถึงได้
        </p>
      </div>

      {/* Form เพิ่ม Key */}
      <form
        onSubmit={handleAdd}
        className="rounded-xl border border-kids-cloudDark bg-kids-surface p-5"
      >
        <h3 className="mb-4 text-sm font-semibold text-kids-ink">เพิ่ม Access Key</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-kids-inkSoft">Key</label>
            <input
              type="text"
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
              placeholder="เช่น MTR-2024-XXX"
              className="w-full rounded-lg border border-kids-cloud bg-kids-paper px-3 py-2 text-sm text-kids-ink placeholder-kids-cloudDark focus:border-kids-sky focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-kids-inkSoft">เจ้าของ (หน่วยงาน/ชื่อ)</label>
            <input
              type="text"
              value={newKeyOwner}
              onChange={(e) => setNewKeyOwner(e.target.value)}
              placeholder="เช่น ครูสมชาย, ห้อง 1/1"
              className="w-full rounded-lg border border-kids-cloud bg-kids-paper px-3 py-2 text-sm text-kids-ink placeholder-kids-cloudDark focus:border-kids-sky focus:outline-none"
            />
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2 text-sm text-kids-ink">
              <input
                type="checkbox"
                checked={newKeyAdmin}
                onChange={(e) => setNewKeyAdmin(e.target.checked)}
                className="rounded border-kids-cloud text-kids-sky focus:ring-kids-sky"
              />
              สิทธิ์ Admin
            </label>
          </div>
        </div>
        <div className="mt-4">
          <span className="mb-2 block text-xs font-medium text-kids-inkSoft">เข้าถึงแอป</span>
          <div className="flex flex-wrap gap-3">
            <label className="flex items-center gap-2 text-sm text-kids-ink">
              <input
                type="radio"
                name="add-all-apps"
                checked={newKeyAllApps}
                onChange={() => setNewKeyAllApps(true)}
                className="text-kids-sky focus:ring-kids-sky"
              />
              ทุกแอป
            </label>
            <label className="flex items-center gap-2 text-sm text-kids-ink">
              <input
                type="radio"
                name="add-all-apps"
                checked={!newKeyAllApps}
                onChange={() => setNewKeyAllApps(false)}
                className="text-kids-sky focus:ring-kids-sky"
              />
              เลือกแอป
            </label>
            {!newKeyAllApps && (
              <div className="flex flex-wrap gap-2">
                {apps.map((app) => (
                  <label
                    key={app.id}
                    className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-kids-cloud bg-kids-paper px-2.5 py-1.5 text-xs text-kids-ink hover:bg-kids-cloud"
                  >
                    <input
                      type="checkbox"
                      checked={newKeyAllowedIds.includes(app.id)}
                      onChange={() => toggleAddAppId(app.id)}
                      className="rounded text-kids-sky focus:ring-kids-sky"
                    />
                    {app.title}
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <button
            type="submit"
            className="rounded-lg bg-kids-sky px-4 py-2 text-sm font-semibold text-white hover:bg-kids-skyDark"
          >
            เพิ่ม Key
          </button>
        </div>
        {message && !editingId && (
          <p
            className={`mt-3 text-sm ${message.type === 'ok' ? 'text-green-400' : 'text-red-400'}`}
          >
            {message.text}
          </p>
        )}
      </form>

      {/* Form แก้ไขสิทธิ์ */}
      {editingId && (
        <form
          onSubmit={handleSaveEdit}
          className="rounded-xl border border-kids-coral bg-kids-surface p-5"
        >
          <h3 className="mb-4 text-sm font-semibold text-kids-coralDark">แก้ไขสิทธิ์ Key</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-kids-inkSoft">เจ้าของ</label>
              <input
                type="text"
                value={editOwner}
                onChange={(e) => setEditOwner(e.target.value)}
                placeholder="หน่วยงาน/ชื่อ"
                className="w-full rounded-lg border border-kids-cloud bg-kids-paper px-3 py-2 text-sm text-kids-ink placeholder-kids-cloudDark focus:border-kids-sky focus:outline-none"
              />
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 text-sm text-kids-ink">
                <input
                  type="checkbox"
                  checked={editAdmin}
                  onChange={(e) => setEditAdmin(e.target.checked)}
                  className="rounded border-kids-cloud text-kids-sky focus:ring-kids-sky"
                />
                สิทธิ์ Admin
              </label>
            </div>
          </div>
          <div className="mt-4">
            <span className="mb-2 block text-xs font-medium text-kids-inkSoft">เข้าถึงแอป</span>
            <div className="flex flex-wrap gap-3">
              <label className="flex items-center gap-2 text-sm text-kids-ink">
                <input
                  type="radio"
                  name="edit-all-apps"
                  checked={editAllApps}
                  onChange={() => setEditAllApps(true)}
                  className="text-kids-sky focus:ring-kids-sky"
                />
                ทุกแอป
              </label>
              <label className="flex items-center gap-2 text-sm text-kids-ink">
                <input
                  type="radio"
                  name="edit-all-apps"
                  checked={!editAllApps}
                  onChange={() => setEditAllApps(false)}
                  className="text-kids-sky focus:ring-kids-sky"
                />
                เลือกแอป
              </label>
              {!editAllApps && (
                <div className="flex flex-wrap gap-2">
                  {apps.map((app) => (
                    <label
                      key={app.id}
                      className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-kids-cloud bg-kids-paper px-2.5 py-1.5 text-xs text-kids-ink hover:bg-kids-cloud"
                    >
                      <input
                        type="checkbox"
                        checked={editAllowedIds.includes(app.id)}
                        onChange={() => toggleEditAppId(app.id)}
                        className="rounded text-kids-sky focus:ring-kids-sky"
                      />
                      {app.title}
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="submit"
              className="rounded-lg bg-kids-sky px-4 py-2 text-sm font-semibold text-white hover:bg-kids-skyDark"
            >
              บันทึก
            </button>
            <button
              type="button"
              onClick={cancelEdit}
              className="rounded-lg border border-kids-cloud px-4 py-2 text-sm text-kids-ink hover:bg-kids-cloud"
            >
              ยกเลิก
            </button>
          </div>
          {message && editingId && (
            <p
              className={`mt-3 text-sm ${message.type === 'ok' ? 'text-green-400' : 'text-red-400'}`}
            >
              {message.text}
            </p>
          )}
        </form>
      )}

      {/* ตาราง Key */}
      <div className="rounded-xl border border-kids-cloudDark bg-kids-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-kids-cloudDark bg-kids-paper">
                <th className="px-4 py-3 font-semibold text-kids-ink">Key</th>
                <th className="px-4 py-3 font-semibold text-kids-ink">เจ้าของ</th>
                <th className="px-4 py-3 font-semibold text-kids-ink">สถานะ</th>
                <th className="px-4 py-3 font-semibold text-kids-ink">Admin</th>
                <th className="px-4 py-3 font-semibold text-kids-ink">เข้าถึงแอป</th>
                <th className="px-4 py-3 font-semibold text-kids-ink">สร้างเมื่อ</th>
                <th className="px-4 py-3 font-semibold text-kids-ink">การดำเนินการ</th>
              </tr>
            </thead>
            <tbody>
              {keys.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-kids-inkSoft">
                    ยังไม่มี Key ที่กำหนดเอง ระบบใช้ Key เริ่มต้น (เช่น MTR-ADMIN-001)
                  </td>
                </tr>
              ) : (
                keys.map((r) => (
                  <tr
                    key={r.id}
                    className={`border-b border-kids-cloudDark/80 hover:bg-kids-cloud/50 ${
                      editingId === r.id ? 'bg-kids-coral/10' : ''
                    }`}
                  >
                    <td className="px-4 py-3 font-mono text-kids-ink">{maskKey(r.key)}</td>
                    <td className="px-4 py-3 text-kids-ink">{r.owner || '—'}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                          r.status === 'active'
                            ? 'bg-kids-mint/30 text-green-700'
                            : 'bg-kids-cloudDark text-kids-inkSoft'
                        }`}
                      >
                        {r.status === 'active' ? 'ใช้งาน' : 'ปิดใช้'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-kids-ink">{r.isAdmin ? 'ใช่' : '—'}</td>
                    <td className="max-w-[200px] px-4 py-3 text-kids-inkSoft" title={allowedAppsLabel(r)}>
                      <span className="line-clamp-2">{allowedAppsLabel(r)}</span>
                    </td>
                    <td className="px-4 py-3 text-kids-inkSoft">
                      {new Date(r.createdAt).toLocaleString('th-TH')}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(r)}
                          className="text-kids-sky hover:underline"
                        >
                          แก้ไขสิทธิ์
                        </button>
                        {r.status === 'active' ? (
                          <button
                            type="button"
                            onClick={() => handleRevoke(r.id)}
                            className="text-kids-coralDark hover:underline"
                          >
                            ปิดใช้
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleReactivate(r.id)}
                            className="text-green-400 hover:underline"
                          >
                            เปิดใช้
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(r.id)}
                          className={
                            confirmDelete === r.id
                              ? 'text-red-400 font-semibold hover:underline'
                              : 'text-kids-inkSoft hover:text-red-400 hover:underline'
                          }
                        >
                          {confirmDelete === r.id ? 'ยืนยันลบ?' : 'ลบ'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
