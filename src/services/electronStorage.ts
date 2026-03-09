/**
 * Electron persistent storage bridge.
 * เมื่อรันใน Electron จะโหลด/บันทึกข้อมูลลงไฟล์แทน localStorage เพื่อให้ข้อมูลคงอยู่
 */

const STORAGE_KEYS = [
  'mtr_smart_learning_admin_keys',
  'mtr_smart_learning_admin_apps',
  'mtr_smart_learning_auth',
];

declare global {
  interface Window {
    electronAPI?: {
      storage?: {
        load: () => Promise<Record<string, string>>;
        save: (data: Record<string, string>) => Promise<void>;
      };
    };
  }
}

export function isElectron(): boolean {
  return typeof window !== 'undefined' && !!window.electronAPI?.storage;
}

/** โหลดข้อมูลจากไฟล์ (Electron) มาใส่ใน localStorage ก่อนใช้งาน */
export async function initElectronStorage(): Promise<void> {
  if (!isElectron()) return;
  try {
    const data = await window.electronAPI!.storage!.load();
    for (const key of STORAGE_KEYS) {
      if (data[key] != null) {
        localStorage.setItem(key, data[key]);
      }
    }
  } catch (e) {
    console.warn('Failed to init Electron storage', e);
  }
}

/** บันทึกข้อมูลจาก localStorage ลงไฟล์ (Electron) */
export function persistElectronStorage(): void {
  if (!isElectron()) return;
  try {
    const data: Record<string, string> = {};
    for (const key of STORAGE_KEYS) {
      const val = localStorage.getItem(key);
      if (val != null) data[key] = val;
    }
    window.electronAPI!.storage!.save(data);
  } catch (e) {
    console.warn('Failed to persist Electron storage', e);
  }
}
