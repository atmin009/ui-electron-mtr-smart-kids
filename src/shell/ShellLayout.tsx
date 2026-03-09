import { Routes, Route, Navigate } from 'react-router-dom';
import ShellHeader from './ShellHeader';
import { ChildAppSlot } from './ChildAppSlot';
import { RequireAppAccess } from './RequireAppAccess';
import { useApps } from '../context/AppsContext';
import AdminLayout from '../admin/AdminLayout';
import AdminKeysPage from '../admin/AdminKeysPage';
import AdminAppsPage from '../admin/AdminAppsPage';
import Home from '../pages/Home';

export default function ShellLayout() {
  const { apps: childApps } = useApps();

  return (
    <div className="flex min-h-screen min-h-dvh w-full flex-col sm:min-w-0">
      <ShellHeader />
      <main className="shell-content bg-kids-cream">
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="keys" element={<AdminKeysPage />} />
              <Route path="apps" element={<AdminAppsPage />} />
              <Route index element={<Navigate to="keys" replace />} />
            </Route>
            {childApps.map((app) => (
              <Route
                key={app.id}
                path={app.routePath}
                element={
                  <RequireAppAccess appId={app.id}>
                    <ChildAppSlot
                      appId={app.id}
                      title={app.title}
                      source={app.source}
                      embedMode={app.embedMode}
                    />
                  </RequireAppAccess>
                }
              />
            ))}
            <Route path="*" element={<Home />} />
            </Routes>
          </div>
      </main>
    </div>
  );
}
