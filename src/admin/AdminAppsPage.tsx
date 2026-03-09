import { useState, useEffect } from 'react';
import {
  getApps,
  hasStoredApps,
  addApp,
  updateApp,
  deleteApp,
  setApps,
} from '../services/adminStore';
import { useApps } from '../context/AppsContext';
import type { ChildAppDefinition } from '../config/shellConfig';

const defaultForm: Partial<ChildAppDefinition> = {
  id: '',
  title: '',
  routePath: '',
  source: '#',
  embedMode: 'iframe',
  icon: '📱',
  coverImage: undefined,
};

const MAX_IMAGE_SIZE = 3 * 1024 * 1024; // 3MB (localStorage โดยรวมจำกัด ~5–10MB)

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function AdminAppsPage() {
  const { refresh: refreshApps } = useApps();
  const [apps, setAppsState] = useState<ChildAppDefinition[]>([]);
  const [hasStored, setHasStored] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<ChildAppDefinition>>(defaultForm);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const refresh = () => {
    getApps().then(setAppsState);
    hasStoredApps().then(setHasStored);
    refreshApps();
  };

  useEffect(() => {
    getApps().then(setAppsState);
    hasStoredApps().then(setHasStored);
  }, []);

  const resetForm = () => {
    setForm(defaultForm);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!form.id?.trim() || !form.title?.trim() || !form.routePath?.trim()) {
      setMessage({ type: 'err', text: 'กรุณากรอก Id, ชื่อแอป และ Path' });
      return;
    }
    const path = form.routePath!.startsWith('/') ? form.routePath : `/${form.routePath}`;
    const app: ChildAppDefinition = {
      id: form.id!.trim(),
      title: form.title!.trim(),
      routePath: path,
      source: form.source?.trim() || '#',
      embedMode: (form.embedMode as 'iframe' | 'component') || 'iframe',
      icon: form.icon?.trim() || undefined,
      coverImage: form.coverImage || undefined,
    };

    if (editingId) {
      const ok = await updateApp(editingId, app);
      if (ok) {
        setMessage({ type: 'ok', text: 'บันทึกแอปแล้ว' });
        resetForm();
        refresh();
      } else {
        setMessage({ type: 'err', text: 'ไม่พบแอปนี้' });
      }
    } else {
      const result = await addApp(app);
      if (result.ok) {
        setMessage({ type: 'ok', text: 'เพิ่มแอปแล้ว' });
        resetForm();
        refresh();
      } else {
        setMessage({ type: 'err', text: result.message ?? 'เกิดข้อผิดพลาด' });
      }
    }
  };

  const handleEdit = (app: ChildAppDefinition) => {
    setForm({
      id: app.id,
      title: app.title,
      routePath: app.routePath,
      source: app.source,
      embedMode: app.embedMode,
      icon: app.icon ?? '',
      coverImage: app.coverImage,
    });
    setEditingId(app.id);
  };

  const handleCoverImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) {
      setMessage({ type: 'err', text: 'กรุณาเลือกไฟล์รูปภาพ (jpg, png, gif, webp)' });
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setMessage({ type: 'err', text: 'ขนาดภาพไม่เกิน 3MB เพื่อการบันทึกในระบบ' });
      return;
    }
    setMessage(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setForm((f) => ({ ...f, coverImage: dataUrl }));
    } catch {
      setMessage({ type: 'err', text: 'อ่านไฟล์ไม่สำเร็จ' });
    }
    e.target.value = '';
  };

  const clearCoverImage = () => setForm((f) => ({ ...f, coverImage: undefined }));

  const handleDelete = async (id: string) => {
    if (confirmDelete === id) {
      await deleteApp(id);
      setConfirmDelete(null);
      resetForm();
      refresh();
      setMessage({ type: 'ok', text: 'ลบแอปแล้ว' });
    } else {
      setConfirmDelete(id);
    }
  };

  const handleUseDefault = async () => {
    await setApps([]);
    refresh();
    setMessage({ type: 'ok', text: 'ใช้รายการแอปจากระบบเริ่มต้นแล้ว' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-kids-ink">จัดการ Apps</h2>
          <p className="mt-1 text-sm text-kids-inkSoft">
            {hasStored
              ? 'กำลังใช้รายการแอปที่กำหนดเอง'
              : 'กำลังใช้รายการแอปจากระบบเริ่มต้น'}
          </p>
        </div>
        {hasStored && (
          <button
            type="button"
            onClick={handleUseDefault}
            className="rounded-lg border border-kids-cloud px-3 py-2 text-sm text-kids-ink hover:bg-kids-cloud"
          >
            ใช้รายการเริ่มต้น
          </button>
        )}
      </div>

      {/* ฟอร์มเพิ่ม/แก้ไข */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-kids-cloudDark bg-kids-surface p-5"
      >
        <h3 className="mb-4 text-sm font-semibold text-kids-ink">
          {editingId ? 'แก้ไขแอป' : 'เพิ่มแอป (Path ของ React Sub-app)'}
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-kids-inkSoft">Id (ภาษาอังกฤษ)</label>
            <input
              type="text"
              value={form.id ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, id: e.target.value }))}
              placeholder="learning"
              disabled={!!editingId}
              className="w-full rounded-lg border border-kids-cloud bg-kids-paper px-3 py-2 text-sm text-kids-ink placeholder-kids-cloudDark disabled:opacity-60 focus:border-kids-sky focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-kids-inkSoft">ชื่อแอป</label>
            <input
              type="text"
              value={form.title ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="เรียนรู้"
              className="w-full rounded-lg border border-kids-cloud bg-kids-paper px-3 py-2 text-sm text-kids-ink placeholder-kids-cloudDark focus:border-kids-sky focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-kids-inkSoft">Path (Route)</label>
            <input
              type="text"
              value={form.routePath ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, routePath: e.target.value }))}
              placeholder="/app/learning"
              className="w-full rounded-lg border border-kids-cloud bg-kids-paper px-3 py-2 text-sm text-kids-ink placeholder-kids-cloudDark focus:border-kids-sky focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-kids-inkSoft">Source (URL หรือ component)</label>
            <input
              type="text"
              value={form.source ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}
              placeholder="https://... หรือ #"
              className="w-full rounded-lg border border-kids-cloud bg-kids-paper px-3 py-2 text-sm text-kids-ink placeholder-kids-cloudDark focus:border-kids-sky focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-kids-inkSoft">โหมด</label>
            <select
              value={form.embedMode ?? 'iframe'}
              onChange={(e) =>
                setForm((f) => ({ ...f, embedMode: e.target.value as 'iframe' | 'component' }))
              }
              className="w-full rounded-lg border border-kids-cloud bg-kids-paper px-3 py-2 text-sm text-kids-ink focus:border-kids-sky focus:outline-none"
            >
              <option value="iframe">iframe</option>
              <option value="component">component</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-kids-inkSoft">ไอคอน (emoji)</label>
            <input
              type="text"
              value={form.icon ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}
              placeholder="📚"
              className="w-full rounded-lg border border-kids-cloud bg-kids-paper px-3 py-2 text-sm text-kids-ink placeholder-kids-cloudDark focus:border-kids-sky focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-kids-inkSoft">ภาพปกการ์ด</label>
            <div className="flex flex-wrap items-start gap-3">
              <label className="cursor-pointer rounded-lg border border-kids-cloud bg-kids-paper px-3 py-2 text-sm text-kids-ink hover:bg-kids-cloud/50">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  className="sr-only"
                  onChange={handleCoverImageChange}
                />
                อัปโหลดรูป
              </label>
              {form.coverImage && (
                <>
                  <div className="relative h-16 w-24 overflow-hidden rounded-lg border border-kids-cloud bg-kids-cloud">
                    <img src={form.coverImage} alt="ปก" className="h-full w-full object-cover" />
                  </div>
                  <button
                    type="button"
                    onClick={clearCoverImage}
                    className="text-xs text-kids-inkSoft hover:text-red-600"
                  >
                    ลบภาพ
                  </button>
                </>
              )}
            </div>
            <p className="mt-1 text-xs text-kids-inkSoft">ไม่เกิน 3MB (jpg, png, gif, webp) — ภาพใหญ่หลายแอปอาจเต็มพื้นที่เก็บ</p>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <button
            type="submit"
            className="rounded-lg bg-kids-sky px-4 py-2 text-sm font-semibold text-white hover:bg-kids-skyDark"
          >
            {editingId ? 'บันทึก' : 'เพิ่มแอป'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-kids-cloud px-4 py-2 text-sm text-kids-ink hover:bg-kids-cloud"
            >
              ยกเลิก
            </button>
          )}
        </div>
        {message && (
          <p
            className={`mt-3 text-sm ${message.type === 'ok' ? 'text-green-400' : 'text-red-400'}`}
          >
            {message.text}
          </p>
        )}
      </form>

      {/* ตาราง Apps */}
      <div className="rounded-xl border border-kids-cloudDark bg-kids-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-kids-cloud bg-kids-cloud">
                <th className="px-4 py-3 font-semibold text-kids-ink">ปก / ไอคอน</th>
                <th className="px-4 py-3 font-semibold text-kids-ink">ชื่อแอป</th>
                <th className="px-4 py-3 font-semibold text-kids-ink">Path</th>
                <th className="px-4 py-3 font-semibold text-kids-ink">Source</th>
                <th className="px-4 py-3 font-semibold text-kids-ink">โหมด</th>
                <th className="px-4 py-3 font-semibold text-kids-ink">การดำเนินการ</th>
              </tr>
            </thead>
            <tbody>
              {apps.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-kids-inkSoft">
                    ยังไม่มีแอป
                  </td>
                </tr>
              ) : (
                apps.map((app) => (
                  <tr
                    key={app.id}
                    className="border-b border-kids-cloud hover:bg-kids-cloud/50"
                  >
                    <td className="px-4 py-3">
                      {app.coverImage ? (
                        <img src={app.coverImage} alt="" className="h-10 w-14 rounded object-cover" />
                      ) : (
                        <span className="text-2xl">{app.icon ?? '📱'}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium text-kids-ink">{app.title}</td>
                    <td className="px-4 py-3 font-mono text-kids-ink">{app.routePath}</td>
                    <td className="px-4 py-3 max-w-[180px] truncate text-kids-inkSoft" title={app.source}>
                      {app.source}
                    </td>
                    <td className="px-4 py-3 text-kids-inkSoft">{app.embedMode}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(app)}
                          className="text-kids-sky hover:underline"
                        >
                          แก้ไข
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(app.id)}
                          className={
                            confirmDelete === app.id
                              ? 'text-red-400 font-semibold hover:underline'
                              : 'text-kids-inkSoft hover:text-red-400 hover:underline'
                          }
                        >
                          {confirmDelete === app.id ? 'ยืนยันลบ?' : 'ลบ'}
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
