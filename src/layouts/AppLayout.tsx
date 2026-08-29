import { Outlet, useNavigate, NavLink as RouterNavLink, useLocation } from 'react-router-dom';
import { AppShell, Group, Text, ActionIcon, Tooltip, UnstyledButton } from '@mantine/core';
import { IconLock, IconSunMoon, IconShieldCheckFilled, IconLayoutDashboard, IconPhoto, IconUpload } from '@tabler/icons-react';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: IconLayoutDashboard },
  { to: '/vault', label: 'My Vault', icon: IconPhoto },
  { to: '/upload', label: 'Upload', icon: IconUpload },
];
import { useAuthStore } from '../stores/authStore';
import { useUIStore } from '../stores/uiStore';
import { useAutoLock } from '../hooks/useAutoLock';

export function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const vault = useAuthStore((s) => s.vault);
  const lock = useAuthStore((s) => s.lock);
  const colorScheme = useUIStore((s) => s.colorScheme);
  const toggleColorScheme = useUIStore((s) => s.toggleColorScheme);

  useAutoLock();

  function handleLockNow() {
    lock();
    navigate('/lock');
  }

  return (
    <AppShell header={{ height: 60 }} padding="md">
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group gap={32}>
            <Group gap={8}>
              <IconShieldCheckFilled size={20} color="var(--mantine-color-brass-5)" />
              <Text fw={600}>{vault?.name ?? 'SecureVault'}</Text>
            </Group>
            <Group gap={4} visibleFrom="sm">
              {NAV_ITEMS.map((item) => {
                const active = location.pathname === item.to;
                return (
                  <UnstyledButton
                    key={item.to}
                    component={RouterNavLink}
                    to={item.to}
                    px="sm"
                    py={6}
                    style={{
                      borderRadius: 8,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      color: active ? 'var(--mantine-color-brass-4)' : 'var(--mantine-color-dimmed)',
                      background: active ? 'var(--mantine-color-graphite-8)' : 'transparent',
                    }}
                  >
                    <item.icon size={16} />
                    <Text size="sm" fw={500}>
                      {item.label}
                    </Text>
                  </UnstyledButton>
                );
              })}
            </Group>
          </Group>
          <Group gap="xs">
            <Tooltip label="Toggle theme">
              <ActionIcon variant="subtle" color="gray" onClick={toggleColorScheme}>
                <IconSunMoon size={18} />
              </ActionIcon>
            </Tooltip>
            <Tooltip label="Lock vault now">
              <ActionIcon variant="light" color="brass" onClick={handleLockNow}>
                <IconLock size={18} />
              </ActionIcon>
            </Tooltip>
          </Group>
        </Group>
      </AppShell.Header>
      <AppShell.Main bg={colorScheme === 'dark' ? 'var(--mantine-color-graphite-9)' : undefined}>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
