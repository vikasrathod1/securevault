import { useEffect, useState } from 'react';
import { Card, AspectRatio, Center, ActionIcon, Group, Text, Badge, Menu, Box, Loader } from '@mantine/core';
import {
  IconPhoto,
  IconVideoFilled,
  IconHeart,
  IconHeartFilled,
  IconDownload,
  IconTrash,
  IconDotsVertical,
  IconPlayerPlayFilled,
} from '@tabler/icons-react';
// import { fileService } from '../services/fileService';
// import { formatBytes } from '../utils/fileKind';
import type { FileRecord } from '../types';
import { fileService } from '../services/fileService';
import { formatBytes } from '../utils/fileKind';

interface FileCardProps {
  file: FileRecord;
  sessionKey: CryptoKey;
  onFavorite: (id: string, next: boolean) => void;
  onDelete: (id: string) => void;
  onOpen: (file: FileRecord) => void;
}

export function FileCard({ file, sessionKey, onFavorite, onDelete, onOpen }: FileCardProps) {
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | null = null;
    setLoading(true);

    fileService
      .decryptThumbnail(file, sessionKey)
      .then((blob) => {
        if (cancelled) return;
        if (blob) {
          objectUrl = URL.createObjectURL(blob);
          setThumbUrl(objectUrl);
        }
      })
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [file, sessionKey]);

  return (
    <Card padding={0} radius="md" style={{ overflow: 'hidden', cursor: 'pointer' }}>
      <AspectRatio ratio={1} onClick={() => onOpen(file)}>
        {loading ? (
          <Center bg="var(--mantine-color-graphite-8)">
            <Loader size="sm" color="brass" />
          </Center>
        ) : thumbUrl ? (
          <Box pos="relative">
            <img src={thumbUrl} alt={file.originalName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            {file.kind === 'video' && (
              <Center pos="absolute" top={0} left={0} right={0} bottom={0} style={{ background: 'rgba(0,0,0,0.25)' }}>
                <IconPlayerPlayFilled size={28} color="white" />
              </Center>
            )}
          </Box>
        ) : (
          <Center bg="var(--mantine-color-graphite-8)">
            {file.kind === 'video' ? <IconVideoFilled size={32} opacity={0.4} /> : <IconPhoto size={32} opacity={0.4} />}
          </Center>
        )}
      </AspectRatio>

      <Box p="xs">
        <Group justify="space-between" wrap="nowrap" gap={4}>
          <Text size="xs" truncate style={{ flex: 1 }}>
            {file.originalName}
          </Text>
          <ActionIcon
            size="sm"
            variant="subtle"
            color={file.favorite ? 'ember' : 'gray'}
            onClick={(e) => {
              e.stopPropagation();
              onFavorite(file.id, !file.favorite);
            }}
          >
            {file.favorite ? <IconHeartFilled size={14} /> : <IconHeart size={14} />}
          </ActionIcon>
        </Group>
        <Group justify="space-between" mt={2}>
          <Badge size="xs" variant="light" color="graphite">
            {formatBytes(file.size)}
          </Badge>
          <Menu withinPortal position="bottom-end">
            <Menu.Target>
              <ActionIcon size="sm" variant="subtle" color="gray" onClick={(e) => e.stopPropagation()}>
                <IconDotsVertical size={14} />
              </ActionIcon>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Item
                leftSection={<IconDownload size={14} />}
                onClick={() => fileService.downloadOriginal(file, sessionKey, true)}
              >
                Download original
              </Menu.Item>
              <Menu.Item leftSection={<IconTrash size={14} />} color="ember" onClick={() => onDelete(file.id)}>
                Move to trash
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Group>
      </Box>
    </Card>
  );
}
