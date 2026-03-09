import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ShellHeader() {
  const { logout, isAdmin } = useAuth();
  const location = useLocation();
  const showBack = location.pathname !== '/';

  return (
    <header className="relative z-10 flex shrink-0 items-center justify-between border-b border-kids-cloud/80 bg-kids-surface px-4 py-2.5 sm:px-6 sm:py-3">
      <div className="flex items-center gap-3">
        {showBack && (
          <Link
            to="/"
            className="rounded-md px-2 py-1.5 text-sm text-kids-sky transition-colors hover:bg-kids-cloud/60 hover:text-kids-skyDark"
          >
            ← หน้าหลัก
          </Link>
        )}
        <img src="/logo.png" alt="Media Smart Kids" className="h-8 sm:h-9" />
        <h1 className="text-lg font-semibold tracking-tight text-kids-ink sm:text-xl">
          Media Smart Kids
        </h1>
      </div>
      <div className="flex items-center gap-2">
        {isAdmin && (
          <Link
            to="/admin/keys"
            className="rounded-md px-2 py-1.5 text-sm text-kids-coralDark transition-colors hover:bg-kids-coral/10"
          >
            Admin
          </Link>
        )}
        <button
          type="button"
          onClick={logout}
          className="rounded-md px-3 py-1.5 text-sm text-kids-inkSoft transition-colors hover:bg-kids-cloud/60 hover:text-kids-ink"
        >
          ออกจากระบบ
        </button>
      </div>
    </header>
  );
}
