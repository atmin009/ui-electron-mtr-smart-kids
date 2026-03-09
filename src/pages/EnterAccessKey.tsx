import { useState, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';

export default function EnterAccessKey() {
  const { login, error, clearError } = useAuth();
  const [key, setKey] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearError();
    setSubmitting(true);
    try {
      await login(key);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen min-h-dvh w-full items-center justify-center bg-kids-cream p-4 sm:p-6">
      <div className="w-full max-w-sm sm:max-w-md">
        <div className="rounded-xl bg-kids-surface p-6 shadow-kids sm:p-8">
          <div className="mb-4 flex justify-center sm:mb-5">
            <img src="/logo.png" alt="Media Smart Kids" className="h-16 sm:h-20" />
          </div>
          <h1 className="mb-1 text-center text-xl font-semibold text-kids-ink sm:text-2xl">
            Media Smart Kids
          </h1>
          <p className="mb-5 text-center text-sm text-kids-inkSoft sm:mb-6 sm:text-base">
            กรุณากรอก Access Key เพื่อเข้าสู่ระบบ
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="access-key" className="mb-1.5 block text-sm font-medium text-kids-ink">
                Access Key
              </label>
              <input
                id="access-key"
                type="password"
                autoComplete="off"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="กรอก Access Key"
                disabled={submitting}
                className="w-full rounded-lg border border-kids-cloud bg-kids-cream px-3 py-2.5 text-kids-ink placeholder-kids-cloudDark focus:border-kids-sky focus:outline-none focus:ring-1 focus:ring-kids-sky disabled:opacity-60 sm:py-3"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50/80 px-3 py-2 text-sm text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !key.trim()}
              className="w-full rounded-lg bg-kids-sky py-2.5 text-sm font-medium text-white transition-colors hover:bg-kids-skyDark focus:outline-none focus:ring-2 focus:ring-kids-sky focus:ring-offset-2 disabled:opacity-50 sm:py-3 sm:text-base"
            >
              {submitting ? 'กำลังตรวจสอบ...' : 'เข้าสู่ระบบ'}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
