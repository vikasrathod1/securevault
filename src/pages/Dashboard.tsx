import { Link } from 'react-router-dom';
import { Container, Title, Text, SimpleGrid, Card, Group, ThemeIcon, Stack, Alert, Button } from '@mantine/core';
import { IconPhoto, IconVideo, IconFolder, IconHeart, IconDatabase, IconInfoCircle, IconUpload } from '@tabler/icons-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { useAuthStore } from '../stores/authStore';

export function Dashboard() {
  const vault = useAuthStore((s) => s.vault);

  const stats = useLiveQuery(async () => {
    if (!vault) return null;
    const [allFiles, albums, storageEstimate] = await Promise.all([
      db.files.where('vaultId').equals(vault.id).toArray(),
      db.albums.where('vaultId').equals(vault.id).count(),
      typeof navigator.storage?.estimate === 'function' ? navigator.storage.estimate() : Promise.resolve(undefined),
    ]);
    const active = allFiles.filter((f) => !f.deleted);
    return {
      photos: active.filter((f) => f.kind === 'image').length,
      videos: active.filter((f) => f.kind === 'video').length,
      favorites: active.filter((f) => f.favorite).length,
      albums,
      storageEstimate,
    };
  }, [vault?.id]);

  const usedMB = stats?.storageEstimate?.usage ? (stats.storageEstimate.usage / (1024 * 1024)).toFixed(1) : null;
  const quotaMB = stats?.storageEstimate?.quota ? (stats.storageEstimate.quota / (1024 * 1024)).toFixed(0) : null;

  const cards = [
    { icon: IconPhoto, label: 'Photos', value: stats?.photos ?? 0 },
    { icon: IconVideo, label: 'Videos', value: stats?.videos ?? 0 },
    { icon: IconFolder, label: 'Albums', value: stats?.albums ?? 0 },
    { icon: IconHeart, label: 'Favorites', value: stats?.favorites ?? 0 },
  ];

  return (
    <Container size="lg" py="md">
      <Group justify="space-between" mb="lg" align="flex-end">
        <Stack gap={2}>
          <Title order={2}>Welcome back</Title>
          <Text c="dimmed" size="sm">
            Everything here is decrypted only in memory, on this device.
          </Text>
        </Stack>
        <Button component={Link} to="/upload" leftSection={<IconUpload size={16} />} color="brass">
          Upload
        </Button>
      </Group>

      <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md" mb="lg">
        {cards.map((c) => (
          <Card key={c.label} padding="lg" radius="md">
            <ThemeIcon size={36} radius="md" variant="light" color="brass" mb="sm">
              <c.icon size={20} stroke={1.6} />
            </ThemeIcon>
            <Text fz={28} fw={700} lh={1}>
              {c.value}
            </Text>
            <Text size="sm" c="dimmed">
              {c.label}
            </Text>
          </Card>
        ))}
      </SimpleGrid>

      <Card padding="lg" radius="md" mb="lg">
        <Group justify="space-between" mb="xs">
          <Group gap={8}>
            <IconDatabase size={18} color="var(--mantine-color-brass-5)" />
            <Text fw={600}>Storage</Text>
          </Group>
        </Group>
        {usedMB && quotaMB ? (
          <Text size="sm" c="dimmed">
            {usedMB} MB used of {quotaMB} MB estimated available in this browser.
          </Text>
        ) : (
          <Text size="sm" c="dimmed">
            Storage estimate isn't available in this browser.
          </Text>
        )}
      </Card>

      <Alert icon={<IconInfoCircle size={18} />} color="brass" variant="light">
        Vault creation, encryption, unlock, upload, and My Vault are fully live. Albums,
        dedicated photo/video viewers, sharing, and scanning land in the next stages.
      </Alert>
    </Container>
  );
}
