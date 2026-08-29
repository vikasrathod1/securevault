import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

/** Guards vault-content routes: if the session key isn't in memory, send the user to the lock screen. */
export function VaultUnlockedRoute() {
  const isUnlocked = useAuthStore((s) => s.isUnlocked);
  if (!isUnlocked) return <Navigate to="/lock" replace />;
  return <Outlet />;
}
