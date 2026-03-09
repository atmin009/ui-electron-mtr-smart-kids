import { BrowserRouter } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppsProvider } from './context/AppsContext';
import ShellLayout from './shell/ShellLayout';
import EnterAccessKey from './pages/EnterAccessKey';

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-kids-cream">
        <div className="text-tv-xl font-semibold text-kids-sky">กำลังโหลด...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <EnterAccessKey />;
  }

  return (
    <BrowserRouter>
      <AppsProvider>
        <ShellLayout />
      </AppsProvider>
    </BrowserRouter>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
