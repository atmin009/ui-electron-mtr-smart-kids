import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMemo } from 'react';
import { useApps } from '../context/AppsContext';
import { useAuth } from '../context/AuthContext';
import type { ChildAppDefinition } from '../config/shellConfig';

function AppCard({
  app,
  isFocused,
  onFocus,
  onSelect,
}: {
  app: ChildAppDefinition;
  isFocused: boolean;
  onFocus: () => void;
  onSelect: () => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isFocused && ref.current) {
      ref.current.focus();
      ref.current.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    }
  }, [isFocused]);

  const icon = app.icon ?? '📱';
  const hasCover = !!app.coverImage;

  return (
    <button
      ref={ref}
      type="button"
      onClick={onSelect}
      onFocus={onFocus}
      tabIndex={isFocused ? 0 : -1}
      className={`flex flex-col overflow-hidden rounded-xl bg-kids-surface text-left transition-all duration-150 focus:outline-none min-h-[180px] sm:min-h-[220px] md:min-h-[260px] ${
        isFocused
          ? 'ring-2 ring-kids-sky ring-offset-2 ring-offset-kids-cream'
          : 'hover:bg-kids-paper'
      }`}
    >
      <div className="relative flex flex-1 min-h-[112px] sm:min-h-[140px] md:min-h-[168px] w-full items-center justify-center bg-kids-cloud/40">
        {hasCover ? (
          <img
            src={app.coverImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <span className="text-5xl sm:text-6xl md:text-7xl" aria-hidden>
            {icon}
          </span>
        )}
      </div>
      <span
        className={`block px-3 py-3 text-center font-medium text-kids-ink sm:font-semibold sm:py-3 md:px-4 md:py-3.5 ${
          isFocused ? 'text-base sm:text-lg' : 'text-sm sm:text-base'
        }`}
      >
        {app.title}
      </span>
    </button>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const { allowedAppIds } = useAuth();
  const { apps: allApps, isLoading } = useApps();

  const apps = useMemo(
    () =>
      allowedAppIds === null || allowedAppIds.length === 0
        ? allApps
        : allApps.filter((app) => allowedAppIds.includes(app.id)),
    [allApps, allowedAppIds]
  );
  const [focusedIndex, setFocusedIndex] = useState(0);
  const count = apps.length;

  const clampedIndex = count > 0 ? Math.min(Math.max(0, focusedIndex), count - 1) : 0;

  const gridCols = count <= 2 ? Math.min(2, count) || 1 : count <= 4 ? 2 : 4;
  const moveFocus = useCallback(
    (direction: 'left' | 'right' | 'up' | 'down') => {
      if (count === 0) return;
      const cols = gridCols;
      setFocusedIndex((i) => {
        let next = i;
        if (direction === 'left') next = i - 1;
        else if (direction === 'right') next = i + 1;
        else if (direction === 'up') next = i - cols;
        else if (direction === 'down') next = i + cols;
        return Math.min(Math.max(0, next), count - 1);
      });
    },
    [count, gridCols]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          moveFocus('left');
          break;
        case 'ArrowRight':
          e.preventDefault();
          moveFocus('right');
          break;
        case 'ArrowUp':
          e.preventDefault();
          moveFocus('up');
          break;
        case 'ArrowDown':
          e.preventDefault();
          moveFocus('down');
          break;
        case 'Enter':
          e.preventDefault();
          if (apps[clampedIndex]) navigate(apps[clampedIndex].routePath);
          break;
        default:
          break;
      }
    },
    [moveFocus, apps, clampedIndex, navigate]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.focus();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-full min-h-[40vh] flex-col items-center justify-center p-6 text-center sm:p-8">
        <div className="mb-3 h-8 w-8 animate-spin rounded-full border-2 border-kids-sky border-t-transparent" />
        <p className="text-sm text-kids-inkSoft sm:text-base">กำลังโหลดแอป...</p>
      </div>
    );
  }

  if (apps.length === 0) {
    return (
      <div className="flex h-full min-h-[40vh] flex-col items-center justify-center p-6 text-center sm:p-8">
        <h2 className="mb-3 text-xl font-semibold text-kids-ink sm:text-2xl">
          ยินดีต้อนรับสู่ Media Smart Kids
        </h2>
        <p className="max-w-md text-sm text-kids-inkSoft sm:text-base">
          ยังไม่มีแอปในเมนู เพิ่มรายการใน shellConfig เพื่อแสดงบนหน้าหลัก
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="h-full min-h-0 overflow-auto p-4 focus:outline-none sm:p-6 lg:p-8"
      role="grid"
      aria-label="แอปพลิเคชัน"
    >
      <h2 className="mb-4 text-base font-medium text-kids-ink sm:mb-6 sm:text-lg">
        เลือกแอป
      </h2>
      <div
        className="grid gap-4 sm:gap-5 md:gap-6"
        style={{
          gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, 220px), 1fr))`,
        }}
        role="group"
      >
        {apps.map((app, index) => (
          <AppCard
            key={app.id}
            app={app}
            isFocused={index === clampedIndex}
            onFocus={() => setFocusedIndex(index)}
            onSelect={() => navigate(app.routePath)}
          />
        ))}
      </div>
    </div>
  );
}
