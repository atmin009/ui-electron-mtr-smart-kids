import { useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAdmin === false) {
      navigate('/', { replace: true });
    }
  }, [isAdmin, navigate]);

  if (isAdmin === false) {
    return null;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-kids-cream">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-kids-cloud bg-kids-surface px-6 shadow-kids">
        <h1 className="text-lg font-bold text-kids-coralDark">Admin Dashboard</h1>
        <NavLink
          to="/"
          className="rounded-kids px-3 py-2 text-sm font-semibold text-kids-inkSoft hover:bg-kids-cloud hover:text-kids-ink"
        >
          ← กลับไป Dashboard
        </NavLink>
      </header>
      <div className="flex flex-1 overflow-hidden">
        <aside className="flex w-56 shrink-0 flex-col border-r border-kids-cloud bg-kids-paper p-3">
          <nav className="flex flex-col gap-1">
            <NavLink
              to="/admin/keys"
              className={({ isActive }) =>
                `rounded-kids px-4 py-2.5 text-sm font-semibold ${
                  isActive
                    ? 'bg-kids-sky text-white'
                    : 'text-kids-ink hover:bg-kids-cloud hover:text-kids-skyDark'
                }`
              }
            >
              จัดการ Key
            </NavLink>
            <NavLink
              to="/admin/apps"
              className={({ isActive }) =>
                `rounded-kids px-4 py-2.5 text-sm font-semibold ${
                  isActive
                    ? 'bg-kids-sky text-white'
                    : 'text-kids-ink hover:bg-kids-cloud hover:text-kids-skyDark'
                }`
              }
            >
              จัดการ Apps
            </NavLink>
          </nav>
        </aside>
        <main className="flex-1 overflow-auto bg-kids-cream p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
