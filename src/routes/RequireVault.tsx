import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { Center, Loader } from '@mantine/core';
import { vaultService } from '../services/vaultService';

/** Ensures a vault has been created before letting the user reach unlock/vault routes. */
export function RequireVault() {
  const [status, setStatus] = useState<'checking' | 'exists' | 'missing'>('checking');

  useEffect(() => {
    let cancelled = false;
    vaultService.hasVault().then((exists) => {
      if (!cancelled) setStatus(exists ? 'exists' : 'missing');
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (status === 'checking') {
    return (
      <Center h="100vh" bg="var(--mantine-color-graphite-9)">
        <Loader color="brass" />
      </Center>
    );
  }

  if (status === 'missing') return <Navigate to="/create-vault" replace />;

  return <Outlet />;
}
