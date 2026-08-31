// import { Container, Title, Text, Stack, SimpleGrid, Center, Button } from '@mantine/core';
// import { IconPhotoOff, IconUpload } from '@tabler/icons-react';
// import { Link } from 'react-router-dom';
// import { useLiveQuery } from 'dexie-react-hooks';
// import { notifications } from '@mantine/notifications';
// import { db } from '../db/database';
// import { useAuthStore } from '../stores/authStore';
// // import { fileService } from '../services/fileService';
// // import { FileCard } from '../components/FileCard';
// import type { FileRecord } from '../types';
// import { fileService } from '../services/fileService';
// import { FileCard } from '../components/FileCard';

// export function MyVault() {
//   const vault = useAuthStore((s) => s.vault);
//   const sessionKey = useAuthStore((s) => s.sessionKey);

//   const files = useLiveQuery(async () => {
//     if (!vault) return [];
//     const all = await db.files.where('vaultId').equals(vault.id).toArray();
//     return all.filter((f) => !f.deleted).sort((a, b) => b.createdAt - a.createdAt);
//   }, [vault?.id]);

//   async function handleFavorite(id: string, next: boolean) {
//     await fileService.toggleFavorite(id, next);
//   }

//   async function handleDelete(id: string) {
//     await fileService.softDelete(id);
//     notifications.show({ message: 'Moved to trash', color: 'brass' });
//   }

//   async function handleOpen(file: FileRecord) {
//     if (!sessionKey) return;
//     try {
//       const blob = await fileService.decryptFile(file, sessionKey);
//       const url = URL.createObjectURL(blob);
//       window.open(url, '_blank', 'noopener');
//       // Give the new tab a moment to load the blob before revoking.
//       setTimeout(() => URL.revokeObjectURL(url), 60_000);
//     } catch {
//       notifications.show({ message: 'Could not open this file.', color: 'ember' });
//     }
//   }

//   if (!sessionKey) return null;

//   return (
//     <Container size="lg" py="md">
//       <Stack gap={2} mb="lg">
//         <Title order={2}>My Vault</Title>
//         <Text c="dimmed" size="sm">
//           {files ? `${files.length} item${files.length === 1 ? '' : 's'}` : 'Loading…'}
//         </Text>
//       </Stack>

//       {files && files.length === 0 && (
//         <Center py={80}>
//           <Stack align="center" gap="sm">
//             <IconPhotoOff size={40} opacity={0.4} />
//             <Text c="dimmed">Nothing here yet.</Text>
//             <Button component={Link} to="/upload" leftSection={<IconUpload size={16} />} color="brass">
//               Upload photos or videos
//             </Button>
//           </Stack>
//         </Center>
//       )}

//       {files && files.length > 0 && (
//         <SimpleGrid cols={{ base: 2, sm: 3, md: 4, lg: 5 }} spacing="md">
//           {files.map((file) => (
//             <FileCard
//               key={file.id}
//               file={file}
//               sessionKey={sessionKey}
//               onFavorite={handleFavorite}
//               onDelete={handleDelete}
//               onOpen={handleOpen}
//             />
//           ))}
//         </SimpleGrid>
//       )}
//     </Container>
//   );
// }


import {
  Container,
  Title,
  Text,
  Stack,
  SimpleGrid,
  Center,
  Button,
  Tabs,
} from '@mantine/core';

import {
  IconPhotoOff,
  IconUpload,
  IconPhoto,
  IconVideo,
  IconFileTypePdf,
  IconFiles,
} from '@tabler/icons-react';

import { Link } from 'react-router-dom';

import { useLiveQuery } from 'dexie-react-hooks';

import { notifications } from '@mantine/notifications';

import { db } from '../db/database';

import { useAuthStore } from '../stores/authStore';

import type { FileRecord } from '../types';

import { fileService } from '../services/fileService';

import { FileCard } from '../components/FileCard';


type FileCategory =
  | 'all'
  | 'photos'
  | 'videos'
  | 'pdfs';


export function MyVault() {
  const vault = useAuthStore(
    (s) => s.vault
  );

  const sessionKey = useAuthStore(
    (s) => s.sessionKey
  );


  const files = useLiveQuery(
    async () => {
      if (!vault) {
        return [];
      }

      const allFiles =
        await db.files
          .where('vaultId')
          .equals(vault.id)
          .toArray();


      return allFiles
        .filter(
          (file) => !file.deleted
        )
        .sort(
          (a, b) =>
            b.createdAt -
            a.createdAt
        );
    },
    [vault?.id]
  );


  /*
   * Check file type.
   *
   * Supports common possible property names.
   */
 function getMimeType(
  file: FileRecord
): string {
const record =
  file as unknown as Record<string, unknown>;

  const mimeType =
    record.mimeType ||
    record.type ||
    record.contentType ||
    '';

  return typeof mimeType === 'string'
    ? mimeType.toLowerCase()
    : '';
}


function getFileName(
  file: FileRecord
): string {
const record =
  file as unknown as Record<string, unknown>;

  /*
   * Different possible filename fields.
   */
  const fileName =
    record.name ||
    record.fileName ||
    record.originalName ||
    '';

  return typeof fileName === 'string'
    ? fileName.toLowerCase()
    : '';
}


function isPhoto(
  file: FileRecord
): boolean {
  const mimeType =
    getMimeType(file);

  const fileName =
    getFileName(file);

  return (
    mimeType.startsWith('image/') ||
    /\.(jpg|jpeg|png|gif|webp|bmp|svg|heic|heif)$/i.test(
      fileName
    )
  );
}


function isVideo(
  file: FileRecord
): boolean {
  const mimeType =
    getMimeType(file);

  const fileName =
    getFileName(file);

  return (
    mimeType.startsWith('video/') ||
    /\.(mp4|mov|webm|avi|mkv|m4v|3gp)$/i.test(
      fileName
    )
  );
}


function isPdf(
  file: FileRecord
): boolean {
  const mimeType =
    getMimeType(file);

  const fileName =
    getFileName(file);

  return (
    mimeType === 'application/pdf' ||
    fileName.endsWith('.pdf')
  );
}


  /*
   * Filter files by category.
   */
  function getFilesByCategory(
    category: FileCategory
  ): FileRecord[] {
    if (!files) {
      return [];
    }


    switch (category) {
      case 'photos':
        return files.filter(
          isPhoto
        );

      case 'videos':
        return files.filter(
          isVideo
        );

      case 'pdfs':
        return files.filter(
          isPdf
        );

      case 'all':
      default:
        return files;
    }
  }


  async function handleFavorite(
    id: string,
    next: boolean
  ) {
    await fileService.toggleFavorite(
      id,
      next
    );
  }


  async function handleDelete(
    id: string
  ) {
    await fileService.softDelete(
      id
    );

    notifications.show({
      message:
        'Moved to trash',
      color:
        'brass',
    });
  }


  async function handleOpen(
    file: FileRecord
  ) {
    if (!sessionKey) {
      notifications.show({
        message:
          'Vault is locked.',
        color:
          'red',
      });

      return;
    }


    try {
      const blob =
        await fileService.decryptFile(
          file,
          sessionKey
        );


      const url =
        URL.createObjectURL(
          blob
        );


      window.open(
        url,
        '_blank',
        'noopener'
      );


      setTimeout(
        () => {
          URL.revokeObjectURL(
            url
          );
        },
        60_000
      );

    } catch (
      error
    ) {
      console.error(
        'Could not open file:',
        error
      );

      notifications.show({
        message:
          'Could not open this file.',
        color:
          'ember',
      });
    }
  }


  /*
   * Empty category component.
   */
  function EmptyCategory({
    message,
  }: {
    message: string;
  }) {
    return (
      <Center py={70}>
        <Stack
          align="center"
          gap="sm"
        >
          <IconPhotoOff
            size={40}
            opacity={0.4}
          />

          <Text c="dimmed">
            {message}
          </Text>

          <Button
            component={Link}
            to="/upload"
            leftSection={
              <IconUpload
                size={16}
              />
            }
            color="brass"
          >
            Upload Files
          </Button>
        </Stack>
      </Center>
    );
  }


  /*
   * File grid component.
   */
  function FileGrid({
    category,
    emptyMessage,
  }: {
    category: FileCategory;
    emptyMessage: string;
  }) {
    const categoryFiles =
      getFilesByCategory(
        category
      );


    if (
      categoryFiles.length === 0
    ) {
      return (
        <EmptyCategory
          message={emptyMessage}
        />
      );
    }


    return (
      <SimpleGrid
        cols={{
          base: 2,
          sm: 3,
          md: 4,
          lg: 5,
        }}
        spacing="md"
      >
        {categoryFiles.map(
          (file) => (
            <FileCard
              key={file.id}
              file={file}
              sessionKey={sessionKey!}
              onFavorite={
                handleFavorite
              }
              onDelete={
                handleDelete
              }
              onOpen={
                handleOpen
              }
            />
          )
        )}
      </SimpleGrid>
    );
  }


  /*
   * Do not render vault files
   * without encryption key.
   */
  if (!sessionKey) {
    return (
      <Container
        size="lg"
        py="md"
      >
        <Center py={100}>
          <Stack
            align="center"
          >
            <Title order={3}>
              Vault Locked
            </Title>

            <Text c="dimmed">
              Please unlock your vault
              to view your files.
            </Text>
          </Stack>
        </Center>
      </Container>
    );
  }


  return (
    <Container
      size="lg"
      py="md"
    >

      {/* HEADER */}

      <Stack
        gap={2}
        mb="lg"
      >
        <Title order={2}>
          My Vault
        </Title>

        <Text
          c="dimmed"
          size="sm"
        >
          {files
            ? `${files.length} item${
                files.length === 1
                  ? ''
                  : 's'
              }`
            : 'Loading…'}
        </Text>
      </Stack>


      {/* LOADING */}

      {!files && (
        <Center py={80}>
          <Text c="dimmed">
            Loading files...
          </Text>
        </Center>
      )}


      {/* EMPTY VAULT */}

      {files &&
        files.length === 0 && (
          <Center py={80}>
            <Stack
              align="center"
              gap="sm"
            >
              <IconPhotoOff
                size={40}
                opacity={0.4}
              />

              <Text c="dimmed">
                Nothing here yet.
              </Text>

              <Button
                component={Link}
                to="/upload"
                leftSection={
                  <IconUpload
                    size={16}
                  />
                }
                color="brass"
              >
                Upload Files
              </Button>
            </Stack>
          </Center>
        )}


      {/* FILE TABS */}

      {files &&
        files.length > 0 && (

          <Tabs
            defaultValue="all"
          >

            <Tabs.List
              mb="lg"
            >

              {/* ALL */}

              <Tabs.Tab
                value="all"
                leftSection={
                  <IconFiles
                    size={16}
                  />
                }
              >
                All
                {' '}
                (
                {files.length}
                )
              </Tabs.Tab>


              {/* PHOTOS */}

              <Tabs.Tab
                value="photos"
                leftSection={
                  <IconPhoto
                    size={16}
                  />
                }
              >
                Photos
                {' '}
                (
                {
                  getFilesByCategory(
                    'photos'
                  ).length
                }
                )
              </Tabs.Tab>


              {/* VIDEOS */}

              <Tabs.Tab
                value="videos"
                leftSection={
                  <IconVideo
                    size={16}
                  />
                }
              >
                Videos
                {' '}
                (
                {
                  getFilesByCategory(
                    'videos'
                  ).length
                }
                )
              </Tabs.Tab>


              {/* PDFS */}

              <Tabs.Tab
                value="pdfs"
                leftSection={
                  <IconFileTypePdf
                    size={16}
                  />
                }
              >
                PDFs
                {' '}
                (
                {
                  getFilesByCategory(
                    'pdfs'
                  ).length
                }
                )
              </Tabs.Tab>

            </Tabs.List>


            {/* ALL FILES */}

            <Tabs.Panel
              value="all"
            >
              <FileGrid
                category="all"
                emptyMessage="No files found."
              />
            </Tabs.Panel>


            {/* PHOTOS */}

            <Tabs.Panel
              value="photos"
            >
              <FileGrid
                category="photos"
                emptyMessage="No photos found."
              />
            </Tabs.Panel>


            {/* VIDEOS */}

            <Tabs.Panel
              value="videos"
            >
              <FileGrid
                category="videos"
                emptyMessage="No videos found."
              />
            </Tabs.Panel>


            {/* PDFS */}

            <Tabs.Panel
              value="pdfs"
            >
              <FileGrid
                category="pdfs"
                emptyMessage="No PDF files found."
              />
            </Tabs.Panel>

          </Tabs>

        )}

    </Container>
  );
}