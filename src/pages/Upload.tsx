// import { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { Dropzone } from '@mantine/dropzone';
// import {
//   Container,
//   Title,
//   Text,
//   Stack,
//   Group,
//   Paper,
//   Progress,
//   Button,
//   ThemeIcon,
//   Badge,
//   ScrollArea,
// } from '@mantine/core';
// import { IconUpload, IconPhoto, IconVideo, IconX, IconCheck, IconFileUpload } from '@tabler/icons-react';
// import { useAuthStore } from '../stores/authStore';
// import { fileService, type UploadProgressEvent } from '../services/fileService';
// import { formatBytes } from '../utils/fileKind';
// // import { fileService, type UploadProgressEvent } from '../services/fileService';
// // import { formatBytes } from '../utils/fileKind';

// interface QueueItem {
//   name: string;
//   size: number;
//   status: UploadProgressEvent['status'];
//   error?: string;
// }

// const STATUS_LABEL: Record<UploadProgressEvent['status'], string> = {
//   hashing: 'Verifying…',
//   encrypting: 'Encrypting…',
//   thumbnailing: 'Generating thumbnail…',
//   saving: 'Saving…',
//   done: 'Stored',
//   error: 'Failed',
// };

// const STATUS_PROGRESS: Record<UploadProgressEvent['status'], number> = {
//   hashing: 15,
//   encrypting: 55,
//   thumbnailing: 75,
//   saving: 90,
//   done: 100,
//   error: 100,
// };

// export function Upload() {
//   const navigate = useNavigate();
//   const vault = useAuthStore((s) => s.vault);
//   const key = useAuthStore((s) => s.sessionKey);
//   const [queue, setQueue] = useState<QueueItem[]>([]);
//   const [uploading, setUploading] = useState(false);
//   const [doneCount, setDoneCount] = useState(0);

//   async function handleDrop(files: File[]) {
//     if (!vault || !key || files.length === 0) return;
//     setUploading(true);
//     setQueue(files.map((f) => ({ name: f.name, size: f.size, status: 'hashing' })));
//     setDoneCount(0);

//     await fileService.uploadMany(files, {
//       vaultId: vault.id,
//       key,
//       onProgress: (event) => {
//         setQueue((prev) =>
//           prev.map((item) => (item.name === event.fileName ? { ...item, status: event.status, error: event.error } : item))
//         );
//         if (event.status === 'done') setDoneCount((c) => c + 1);
//       },
//     });

//     setUploading(false);
//   }

//   const allDone = queue.length > 0 && queue.every((q) => q.status === 'done' || q.status === 'error');

//   return (
//     <Container size="md" py="md">
//       <Stack gap={2} mb="lg">
//         <Title order={2}>Upload</Title>
//         <Text c="dimmed" size="sm">
//           Files are encrypted in your browser before they're stored. Nothing is resized, compressed,
//           or converted — originals are preserved exactly.
//         </Text>
//       </Stack>

//       <Dropzone
//         onDrop={handleDrop}
//         maxSize={4 * 1024 * 1024 * 1024}
//         accept={['image/*', 'video/*']}
//         loading={uploading}
//         radius="md"
//         p="xl"
//       >
//         <Group justify="center" gap="xl" style={{ pointerEvents: 'none' }} py={40}>
//           <Dropzone.Accept>
//             <ThemeIcon size={52} radius="xl" color="brass" variant="light">
//               <IconUpload size={26} />
//             </ThemeIcon>
//           </Dropzone.Accept>
//           <Dropzone.Reject>
//             <ThemeIcon size={52} radius="xl" color="ember" variant="light">
//               <IconX size={26} />
//             </ThemeIcon>
//           </Dropzone.Reject>
//           <Dropzone.Idle>
//             <ThemeIcon size={52} radius="xl" color="gray" variant="light">
//               <IconFileUpload size={26} />
//             </ThemeIcon>
//           </Dropzone.Idle>

//           <Stack gap={2}>
//             <Text size="lg" fw={600}>
//               Drag photos or videos here
//             </Text>
//             <Text size="sm" c="dimmed">
//               or click to browse — original quality and metadata preserved
//             </Text>
//           </Stack>
//         </Group>
//       </Dropzone>

//       {queue.length > 0 && (
//         <Paper mt="lg" p="md" radius="md" withBorder>
//           <Group justify="space-between" mb="sm">
//             <Text fw={600} size="sm">
//               {doneCount} / {queue.length} uploaded
//             </Text>
//             {allDone && (
//               <Button size="xs" color="brass" onClick={() => navigate('/vault')}>
//                 View in vault
//               </Button>
//             )}
//           </Group>
//           <ScrollArea.Autosize mah={320}>
//             <Stack gap="xs">
//               {queue.map((item) => (
//                 <Group key={item.name} justify="space-between" wrap="nowrap">
//                   <Group gap="xs" wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
//                     <ThemeIcon size={28} radius="md" variant="light" color={item.status === 'error' ? 'ember' : 'brass'}>
//                       {item.status === 'done' ? (
//                         <IconCheck size={16} />
//                       ) : item.name.match(/\.(mp4|mov|webm|avi|mkv)$/i) ? (
//                         <IconVideo size={16} />
//                       ) : (
//                         <IconPhoto size={16} />
//                       )}
//                     </ThemeIcon>
//                     <div style={{ minWidth: 0, flex: 1 }}>
//                       <Text size="sm" truncate>
//                         {item.name}
//                       </Text>
//                       <Text size="xs" c="dimmed">
//                         {formatBytes(item.size)}
//                       </Text>
//                     </div>
//                   </Group>
//                   <Stack gap={2} align="flex-end" w={140}>
//                     <Badge
//                       size="sm"
//                       variant="light"
//                       color={item.status === 'error' ? 'ember' : item.status === 'done' ? 'verdigris' : 'brass'}
//                     >
//                       {item.status === 'error' && item.error ? item.error : STATUS_LABEL[item.status]}
//                     </Badge>
//                     <Progress
//                       value={STATUS_PROGRESS[item.status]}
//                       color={item.status === 'error' ? 'ember' : 'brass'}
//                       size={4}
//                       w="100%"
//                       radius="xl"
//                     />
//                   </Stack>
//                 </Group>
//               ))}
//             </Stack>
//           </ScrollArea.Autosize>
//         </Paper>
//       )}
//     </Container>
//   );
// }
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Dropzone } from '@mantine/dropzone';

import {
  Container,
  Title,
  Text,
  Stack,
  Group,
  Paper,
  Progress,
  Button,
  ThemeIcon,
  Badge,
  ScrollArea,
  Alert,
} from '@mantine/core';

import {
  IconUpload,
  IconPhoto,
  IconVideo,
  IconX,
  IconCheck,
  IconFileUpload,
  IconAlertCircle,
} from '@tabler/icons-react';

import { useAuthStore } from '../stores/authStore';

import {
  fileService,
  type UploadProgressEvent,
} from '../services/fileService';

import { formatBytes } from '../utils/fileKind';


interface QueueItem {
  name: string;
  size: number;
  status: UploadProgressEvent['status'];
  error?: string;
}


const STATUS_LABEL: Record<
  UploadProgressEvent['status'],
  string
> = {
  hashing: 'Verifying…',
  encrypting: 'Encrypting…',
  thumbnailing: 'Generating thumbnail…',
  saving: 'Saving…',
  done: 'Stored',
  error: 'Failed',
};


const STATUS_PROGRESS: Record<
  UploadProgressEvent['status'],
  number
> = {
  hashing: 15,
  encrypting: 55,
  thumbnailing: 75,
  saving: 90,
  done: 100,
  error: 100,
};


export function Upload() {
  const navigate = useNavigate();

  /*
   * Get vault information from auth store.
   */
  const vault = useAuthStore((s) => s.vault);

  /*
   * Get encryption key from auth store.
   */
  const key = useAuthStore((s) => s.sessionKey);

  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [doneCount, setDoneCount] = useState(0);

  const [errorMessage, setErrorMessage] =
    useState<string | null>(null);


  async function handleDrop(files: File[]) {
    setErrorMessage(null);

    if (files.length === 0) {
      return;
    }


    console.log('UPLOAD DEBUG:', {
      vault,
      hasSessionKey: !!key,
      files: files.map((file) => ({
        name: file.name,
        size: file.size,
        type: file.type,
      })),
    });


    /*
     * Check vault.
     */
    if (!vault) {
      console.error(
        'Upload stopped: No vault found.'
      );

      setErrorMessage(
        'Your vault is not available. Please unlock or open your vault first.'
      );

      return;
    }


    /*
     * Check encryption key.
     */
    if (!key) {
      console.error(
        'Upload stopped: Session encryption key is missing.'
      );

      setErrorMessage(
        'Your vault is locked. Please unlock your vault before uploading files.'
      );

      return;
    }


    setUploading(true);
    setDoneCount(0);


    /*
     * Create upload queue.
     */
    setQueue(
      files.map((file) => ({
        name: file.name,
        size: file.size,
        status: 'hashing',
      }))
    );


    try {
      console.log(
        'Starting upload...',
        {
          vaultId: vault.id,
        }
      );


      /*
       * IMPORTANT:
       *
       * Your original fileService.uploadMany()
       * used vaultId and key.
       *
       * Do not send userId unless your
       * fileService explicitly requires it.
       */
      await fileService.uploadMany(files, {
        vaultId: vault.id,
        key,

        onProgress: (
          event: UploadProgressEvent
        ) => {
          console.log(
            'Upload progress:',
            event
          );


          setQueue(
            (previousQueue) =>
              previousQueue.map(
                (item) => {
                  if (
                    item.name !==
                    event.fileName
                  ) {
                    return item;
                  }

                  return {
                    ...item,
                    status: event.status,
                    error: event.error,
                  };
                }
              )
          );


          if (
            event.status === 'done'
          ) {
            setDoneCount(
              (count) =>
                count + 1
            );
          }


          if (
            event.status === 'error'
          ) {
            console.error(
              'File upload error:',
              {
                fileName:
                  event.fileName,
                error:
                  event.error,
              }
            );
          }
        },
      });


      console.log(
        'Upload process completed.'
      );


    } catch (error) {
      console.error(
        'Upload failed:',
        error
      );


      let message =
        'Upload failed. Please try again.';


      if (
        error instanceof Error &&
        error.message
      ) {
        message =
          error.message;
      }


      setErrorMessage(
        message
      );


      setQueue(
        (previousQueue) =>
          previousQueue.map(
            (item) => {
              if (
                item.status === 'done'
              ) {
                return item;
              }

              return {
                ...item,
                status: 'error',
                error: message,
              };
            }
          )
      );


    } finally {
      setUploading(false);
    }
  }


  const allDone =
    queue.length > 0 &&
    queue.every(
      (item) =>
        item.status === 'done' ||
        item.status === 'error'
    );


  const successCount =
    queue.filter(
      (item) =>
        item.status === 'done'
    ).length;


  return (
    <Container
      size="md"
      py="md"
    >

      {/* PAGE HEADER */}
      <Stack
        gap={2}
        mb="lg"
      >
        <Title order={2}>
          Upload
        </Title>

        <Text
          c="dimmed"
          size="sm"
        >
          Files are encrypted in your browser before
          they are stored. Nothing is resized,
          compressed, or converted.
          Original quality is preserved exactly.
        </Text>
      </Stack>


      {/* ERROR MESSAGE */}
      {errorMessage && (
        <Alert
          mb="md"
          color="red"
          title="Upload Error"
          icon={
            <IconAlertCircle
              size={18}
            />
          }
          withCloseButton
          onClose={() =>
            setErrorMessage(null)
          }
        >
          {errorMessage}
        </Alert>
      )}


      {/* VAULT NOT AVAILABLE */}
      {!vault && (
        <Alert
          mb="md"
          color="orange"
          title="Vault Not Available"
        >
          Your vault could not be found or loaded.
        </Alert>
      )}


      {/* VAULT LOCKED */}
      {vault && !key && (
        <Alert
          mb="md"
          color="yellow"
          title="Vault Locked"
        >
          Your encryption key is not available.
          Please unlock your vault before uploading.
        </Alert>
      )}


      {/* DROPZONE */}
      <Dropzone
        onDrop={handleDrop}

        maxSize={
          4 *
          1024 *
          1024 *
          1024
        }

        accept={[
          'image/*',
          'video/*',
        ]}

        loading={uploading}

        disabled={
          !vault ||
          !key ||
          uploading
        }

        radius="md"
        p="xl"
      >

        <Group
          justify="center"
          gap="xl"
          style={{
            pointerEvents: 'none',
          }}
          py={40}
        >

          {/* ACCEPT */}
          <Dropzone.Accept>
            <ThemeIcon
              size={52}
              radius="xl"
              color="brass"
              variant="light"
            >
              <IconUpload size={26} />
            </ThemeIcon>
          </Dropzone.Accept>


          {/* REJECT */}
          <Dropzone.Reject>
            <ThemeIcon
              size={52}
              radius="xl"
              color="red"
              variant="light"
            >
              <IconX size={26} />
            </ThemeIcon>
          </Dropzone.Reject>


          {/* IDLE */}
          <Dropzone.Idle>
            <ThemeIcon
              size={52}
              radius="xl"
              color="gray"
              variant="light"
            >
              <IconFileUpload size={26} />
            </ThemeIcon>
          </Dropzone.Idle>


          {/* TEXT */}
          <Stack gap={2}>
            <Text
              size="lg"
              fw={600}
            >
              Drag photos or videos here
            </Text>

            <Text
              size="sm"
              c="dimmed"
            >
              {!vault
                ? 'Vault is not available'
                : !key
                  ? 'Please unlock your vault first'
                  : 'or click to browse — original quality and metadata preserved'}
            </Text>
          </Stack>

        </Group>

      </Dropzone>


      {/* UPLOAD QUEUE */}
      {queue.length > 0 && (
        <Paper
          mt="lg"
          p="md"
          radius="md"
          withBorder
        >

          {/* QUEUE HEADER */}
          <Group
            justify="space-between"
            mb="sm"
          >
            <Stack gap={0}>
              <Text
                fw={600}
                size="sm"
              >
                {successCount}
                {' / '}
                {queue.length}
                {' uploaded'}
              </Text>

              {uploading && (
                <Text
                  size="xs"
                  c="dimmed"
                >
                  Uploading files...
                </Text>
              )}
            </Stack>


            {/* VIEW VAULT BUTTON */}
            {allDone &&
              successCount > 0 && (
                <Button
                  size="xs"
                  color="brass"
                  onClick={() =>
                    navigate('/vault')
                  }
                >
                  View in vault
                </Button>
              )}

          </Group>


          {/* FILE LIST */}
          <ScrollArea.Autosize
            mah={320}
          >
            <Stack gap="xs">

              {queue.map(
                (item) => {
                  const isVideo =
                    /\.(mp4|mov|webm|avi|mkv|m4v|3gp)$/i.test(
                      item.name
                    );

                  const isError =
                    item.status ===
                    'error';

                  const isDone =
                    item.status ===
                    'done';


                  return (
                    <Group
                      key={
                        `${item.name}-${item.size}`
                      }
                      justify="space-between"
                      wrap="nowrap"
                    >

                      {/* FILE INFO */}
                      <Group
                        gap="xs"
                        wrap="nowrap"
                        style={{
                          flex: 1,
                          minWidth: 0,
                        }}
                      >

                        <ThemeIcon
                          size={28}
                          radius="md"
                          variant="light"
                          color={
                            isError
                              ? 'red'
                              : isDone
                                ? 'green'
                                : 'brass'
                          }
                        >
                          {isDone ? (
                            <IconCheck size={16} />
                          ) : isVideo ? (
                            <IconVideo size={16} />
                          ) : (
                            <IconPhoto size={16} />
                          )}
                        </ThemeIcon>


                        <div
                          style={{
                            minWidth: 0,
                            flex: 1,
                          }}
                        >
                          <Text
                            size="sm"
                            truncate
                          >
                            {item.name}
                          </Text>

                          <Text
                            size="xs"
                            c="dimmed"
                          >
                            {formatBytes(
                              item.size
                            )}
                          </Text>
                        </div>

                      </Group>


                      {/* STATUS */}
                      <Stack
                        gap={2}
                        align="flex-end"
                        w={140}
                      >

                        <Badge
                          size="sm"
                          variant="light"
                          color={
                            isError
                              ? 'red'
                              : isDone
                                ? 'green'
                                : 'brass'
                          }
                        >
                          {isError &&
                          item.error
                            ? item.error
                            : STATUS_LABEL[
                                item.status
                              ]}
                        </Badge>


                        <Progress
                          value={
                            STATUS_PROGRESS[
                              item.status
                            ]
                          }
                          color={
                            isError
                              ? 'red'
                              : isDone
                                ? 'green'
                                : 'brass'
                          }
                          size={4}
                          w="100%"
                          radius="xl"
                        />

                      </Stack>

                    </Group>
                  );
                }
              )}

            </Stack>
          </ScrollArea.Autosize>

        </Paper>
      )}

    </Container>
  );
}