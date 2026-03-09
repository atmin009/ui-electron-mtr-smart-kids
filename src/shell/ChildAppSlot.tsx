import { useMemo } from 'react';

export type EmbedMode = 'iframe' | 'component';

export interface ChildAppSlotProps {
  appId: string;
  title: string;
  source: string;
  embedMode: EmbedMode;
}

/** ทำให้ URL มี protocol (https://) ถ้ากรอกแค่โดเมน */
function normalizeIframeSrc(url: string): string {
  const s = (url || '').trim();
  if (!s || s === '#') return '';
  if (s.startsWith('http://') || s.startsWith('https://')) return s;
  return `https://${s}`;
}

/** ตรวจว่า URL เป็น PDF (ใน Electron โหลด PDF ตรงๆ มักได้หน้าขาว จึงใช้ viewer แทน) */
function isPdfUrl(url: string): boolean {
  try {
    const path = new URL(url).pathname.toLowerCase();
    return path.endsWith('.pdf') || path.includes('.pdf?');
  } catch {
    return url.toLowerCase().includes('.pdf');
  }
}

export function ChildAppSlot({ appId, title, source, embedMode }: ChildAppSlotProps) {
  const iframeSrc = useMemo(() => normalizeIframeSrc(source), [source]);
  const isPdf = useMemo(() => !!iframeSrc && isPdfUrl(iframeSrc), [iframeSrc]);

  const content = useMemo(() => {
    if (embedMode === 'iframe') {
      if (!iframeSrc) {
        return (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-kids-paper p-6 text-sm text-kids-inkSoft">
            <p>ยังไม่ได้กำหนด URL ของแอป</p>
            <p className="text-xs">
              ไปที่ Admin → จัดการ Apps → แก้ไขแอป แล้วกรอก Source (เช่น
              https://app-sheet.mtr4263.com)
            </p>
          </div>
        );
      }
      if (isPdf) {
        const pdfViewerUrl = `https://docs.google.com/viewer?url=${encodeURIComponent(iframeSrc)}&embedded=true`;
        return (
          <iframe
            key={`${appId}-pdf`}
            src={pdfViewerUrl}
            title={title}
            className="embedded-app-iframe h-full w-full border-0"
          />
        );
      }
      return (
        <div className="flex h-full w-full flex-col min-h-0">
          <iframe
            key={appId}
            src={iframeSrc}
            title={title}
            className="embedded-app-iframe flex-1 min-h-0 w-full border-0"
            allow="fullscreen"
          />
        </div>
      );
    }
    return (
      <div className="flex h-full w-full items-center justify-center bg-kids-paper p-6 text-sm text-kids-inkSoft sm:text-base">
        โหลดแอป: {title}
      </div>
    );
  }, [appId, title, iframeSrc, embedMode, isPdf]);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="relative min-h-0 flex-1 overflow-hidden">{content}</div>
    </div>
  );
}
