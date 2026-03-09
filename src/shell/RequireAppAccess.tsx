import { useEffect, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ถ้า Key ปัจจุบันไม่มีสิทธิ์เข้าถึงแอปนี้ จะ redirect ไปหน้าหลัก
 */
export function RequireAppAccess({
  appId,
  children,
}: {
  appId: string;
  children: ReactNode;
}) {
  const { allowedAppIds } = useAuth();
  const navigate = useNavigate();
  const allowed =
    allowedAppIds === null ||
    allowedAppIds.length === 0 ||
    allowedAppIds.includes(appId);

  useEffect(() => {
    if (!allowed) navigate('/', { replace: true });
  }, [allowed, navigate]);

  if (!allowed) return null;
  return <>{children}</>;
}
