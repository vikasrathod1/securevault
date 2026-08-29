import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

const ACTIVITY_EVENTS = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'] as const;
const CHECK_INTERVAL_MS = 5000;

/** Watches for inactivity / tab-blur and locks the vault (clears the in-memory key) accordingly. */
export function useAutoLock() {
  const navigate = useNavigate();
  const vault = useAuthStore((s) => s.vault);
  const isUnlocked = useAuthStore((s) => s.isUnlocked);
  const touchActivity = useAuthStore((s) => s.touchActivity);
  const lock = useAuthStore((s) => s.lock);
  const lastActivityRef = useRef(Date.now());

  useEffect(() => {
    if (!isUnlocked) return;

    const onActivity = () => {
      lastActivityRef.current = Date.now();
      touchActivity();
    };
    ACTIVITY_EVENTS.forEach((evt) => window.addEventListener(evt, onActivity, { passive: true }));

    const onBlur = () => {
      if (vault?.lockOnBlur) {
        lock();
        navigate('/lock');
      }
    };
    window.addEventListener('blur', onBlur);

    const interval = window.setInterval(() => {
      const minutes = vault?.autoLockMinutes ?? 5;
      if (minutes <= 0) return; // "Never"
      const elapsedMs = Date.now() - lastActivityRef.current;
      if (elapsedMs >= minutes * 60_000) {
        lock();
        navigate('/lock');
      }
    }, CHECK_INTERVAL_MS);

    return () => {
      ACTIVITY_EVENTS.forEach((evt) => window.removeEventListener(evt, onActivity));
      window.removeEventListener('blur', onBlur);
      window.clearInterval(interval);
    };
  }, [isUnlocked, vault, navigate, lock, touchActivity]);
}
