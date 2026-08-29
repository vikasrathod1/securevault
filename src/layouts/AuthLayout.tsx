import { Outlet } from 'react-router-dom';
import { Box } from '@mantine/core';

export function AuthLayout() {
  return (
    <Box
      mih="100vh"
      style={{
        background:
          'radial-gradient(circle at 50% -10%, var(--mantine-color-graphite-7) 0%, var(--mantine-color-graphite-9) 55%)',
      }}
    >
      <Outlet />
    </Box>
  );
}
