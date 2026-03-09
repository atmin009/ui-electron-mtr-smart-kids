import { useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import { useApps } from '../context/AppsContext';
import { useAuth } from '../context/AuthContext';

export default function ShellSidebar() {
  const { isAdmin, allowedAppIds } = useAuth();
  const { apps: allApps } = useApps();
  const childApps = useMemo(
    () =>
      allowedAppIds === null || allowedAppIds.length === 0
        ? allApps
        : allApps.filter((app) => allowedAppIds.includes(app.id)),
    [allApps, allowedAppIds]
  );

  const linkBase =
    'block rounded-md px-3 py-2.5 text-sm font-medium transition-colors sm:px-4 sm:py-3 sm:text-base';
  const linkActive = 'bg-kids-sky/12 text-kids-sky';
  const linkInactive = 'text-kids-ink hover:bg-kids-cloud/50 hover:text-kids-ink';

  return (
    <aside className="flex w-52 shrink-0 flex-col border-r border-kids-cloud/80 bg-kids-surface sm:w-60 lg:w-64">
      <nav className="flex flex-col gap-0.5 p-2 sm:p-3">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `${linkBase} ${isActive ? linkActive : linkInactive}`
          }
        >
          หน้าหลัก
        </NavLink>
        {childApps.map((app) => (
          <NavLink
            key={app.id}
            to={app.routePath}
            className={({ isActive }) =>
              `${linkBase} ${isActive ? linkActive : linkInactive}`
            }
          >
            {app.title}
          </NavLink>
        ))}
        {isAdmin && (
          <NavLink
            to="/admin/keys"
            className={({ isActive }) =>
              `mt-2 ${linkBase} ${isActive ? 'bg-kids-coral/15 text-kids-coralDark' : 'text-kids-coralDark hover:bg-kids-coral/10'}`
            }
          >
            Admin
          </NavLink>
        )}
      </nav>
    </aside>
  );
}
