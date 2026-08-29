// import { Link } from 'react-router-dom';
// import { Container, Stack, Title, Text, Button, Group, SimpleGrid, Card, ThemeIcon, Center, Box } from '@mantine/core';
// import {
//   IconLock,
//   IconPhoto,
//   IconShieldLock,
//   IconQrcode,
//   IconShare,
//   IconScan,
//   IconDatabaseExport,
// } from '@tabler/icons-react';
// import { VaultDial } from '../components/VaultDial';

// const features = [
//   { icon: IconShieldLock, title: 'Client-side encryption', text: 'Files are encrypted with AES-256-GCM in your browser before they ever touch storage. Nothing plaintext leaves your device.' },
//   { icon: IconPhoto, title: 'Original quality, always', text: 'Photos and videos are stored exactly as uploaded — no compression, no resizing, no transcoding. What you put in is what you get back.' },
//   { icon: IconLock, title: 'PIN or password lock', text: 'Unlock with a strong password or a quick PIN. Auto-lock kicks in after inactivity, so a closed laptop is a closed vault.' },
//   { icon: IconShare, title: 'Private sharing', text: 'Share small files through an encrypted link, or export an encrypted package for anything larger.' },
//   { icon: IconQrcode, title: 'QR & barcode tools', text: 'Generate QR codes for sharing, or scan QR codes and common barcode formats with your camera.' },
//   { icon: IconScan, title: 'Document scanner', text: 'Capture, crop, and straighten documents with your camera, then export as JPG, PNG, or PDF.' },
//   { icon: IconDatabaseExport, title: 'Backup & restore', text: 'Export your entire encrypted vault to a single file and restore it later — on this device or another.' },
// ];

// export function Landing() {
//   return (
//     <Container size="lg" py={80}>
//       <Stack align="center" gap="xl" mb={96}>
//         <Center>
//           <VaultDial size={200} />
//         </Center>
//         <Stack align="center" gap="xs" maw={640}>
//           <Text tt="uppercase" fw={600} c="brass.4" size="sm" style={{ letterSpacing: 2 }}>
//             SecureVault
//           </Text>
//           <Title order={1} ta="center" fz={{ base: 34, sm: 46 }} lh={1.1}>
//             Your private photo &amp; video vault
//           </Title>
//           <Text ta="center" c="dimmed" size="lg" mt="sm">
//             Protect your personal photos and videos directly in your browser with client-side
//             encryption. No account, no server, no compromise on quality.
//           </Text>
//         </Stack>
//         <Group>
//           <Button component={Link} to="/create-vault" size="md" color="brass">
//             Create secure vault
//           </Button>
//           <Button component={Link} to="/about" size="md" variant="default">
//             Learn how it works
//           </Button>
//         </Group>
//       </Stack>

//       <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="lg">
//         {features.map((f) => (
//           <Card key={f.title} padding="lg" radius="md">
//             <ThemeIcon size={40} radius="md" variant="light" color="brass" mb="sm">
//               <f.icon size={22} stroke={1.6} />
//             </ThemeIcon>
//             <Text fw={600} mb={4}>
//               {f.title}
//             </Text>
//             <Text size="sm" c="dimmed">
//               {f.text}
//             </Text>
//           </Card>
//         ))}
//       </SimpleGrid>

//       <Box mt={96} ta="center">
//         <Text size="sm" c="dimmed">
//           SecureVault runs entirely in your browser. Read the{' '}
//           <Text component={Link} to="/privacy" c="brass.4" span>
//             privacy &amp; security model
//           </Text>{' '}
//           before storing anything sensitive.
//         </Text>
//       </Box>
//     </Container>
//   );
// }


import { Link } from 'react-router-dom';

import {
  Container,
  Stack,
  Title,
  Text,
  Button,
  Group,
  SimpleGrid,
  Card,
  ThemeIcon,
  Center,
  Box,
  Divider,
} from '@mantine/core';

import {
  IconLock,
  IconPhoto,
  IconShieldLock,
  IconQrcode,
  IconShare,
  IconScan,
  IconDatabaseExport,
  IconLogin,
  IconUserPlus,
} from '@tabler/icons-react';

import { VaultDial } from '../components/VaultDial';

const features = [
  {
    icon: IconShieldLock,
    title: 'Client-side encryption',
    text: 'Files are encrypted with AES-256-GCM in your browser before they are stored. Your original files remain private and protected.',
  },
  {
    icon: IconPhoto,
    title: 'Original quality, always',
    text: 'Photos and videos are stored exactly as uploaded — no compression, no resizing, no transcoding. What you put in is what you get back.',
  },
  {
    icon: IconLock,
    title: 'PIN or password lock',
    text: 'Unlock with a strong password or a quick PIN. Auto-lock protects your vault after inactivity.',
  },
  {
    icon: IconShare,
    title: 'Private sharing',
    text: 'Share small files through an encrypted link, or export an encrypted package for anything larger.',
  },
  {
    icon: IconQrcode,
    title: 'QR & barcode tools',
    text: 'Generate QR codes for sharing, or scan QR codes and common barcode formats with your camera.',
  },
  {
    icon: IconScan,
    title: 'Document scanner',
    text: 'Capture, crop, and straighten documents with your camera, then export as JPG, PNG, or PDF.',
  },
  {
    icon: IconDatabaseExport,
    title: 'Backup & restore',
    text: 'Export your entire encrypted vault to a single file and restore it later — on this device or another.',
  },
];

export function Landing() {
  return (
    <Container size="lg" py={80}>

      {/* =========================================
          HERO SECTION
      ========================================== */}

      <Stack
        align="center"
        gap="xl"
        mb={96}
      >

        {/* Vault Icon */}
        <Center>
          <VaultDial size={200} />
        </Center>

        {/* Heading */}
        <Stack
          align="center"
          gap="xs"
          maw={640}
        >

          <Text
            tt="uppercase"
            fw={600}
            c="brass.4"
            size="sm"
            style={{
              letterSpacing: 2,
            }}
          >
            SecureVault
          </Text>

          <Title
            order={1}
            ta="center"
            fz={{
              base: 34,
              sm: 46,
            }}
            lh={1.1}
          >
            Your private photo &amp; video vault
          </Title>

          <Text
            ta="center"
            c="dimmed"
            size="lg"
            mt="sm"
          >
            Protect your personal photos, videos and
            documents directly in your browser with
            client-side encryption.
          </Text>

        </Stack>

        {/* =========================================
            LOGIN / REGISTER
        ========================================== */}

        <Stack
          align="center"
          gap="md"
          w="100%"
        >

          <Group
            justify="center"
            gap="sm"
          >

            <Button
              component={Link}
              to="/login"
              size="md"
              color="brass"
              leftSection={
                <IconLogin size={18} />
              }
            >
              Login
            </Button>

            <Button
              component={Link}
              to="/register"
              size="md"
              variant="default"
              leftSection={
                <IconUserPlus size={18} />
              }
            >
              Register
            </Button>

          </Group>

          <Text
            size="xs"
            c="dimmed"
          >
            Already have a SecureVault account? Sign in.
          </Text>

        </Stack>

        <Divider
          w="100%"
          maw={500}
        />

        {/* =========================================
            FIRST TIME USER
        ========================================== */}

        <Stack
          align="center"
          gap="xs"
        >

          <Text
            size="sm"
            fw={500}
          >
            New to SecureVault?
          </Text>

          <Button
            component={Link}
            to="/create-vault"
            size="md"
            variant="subtle"
            color="brass"
          >
            Create your secure vault
          </Button>

        </Stack>

      </Stack>


      {/* =========================================
          FEATURES
      ========================================== */}

      <SimpleGrid
        cols={{
          base: 1,
          sm: 2,
          md: 3,
        }}
        spacing="lg"
      >

        {features.map((f) => (
          <Card
            key={f.title}
            padding="lg"
            radius="md"
          >

            <ThemeIcon
              size={40}
              radius="md"
              variant="light"
              color="brass"
              mb="sm"
            >
              <f.icon
                size={22}
                stroke={1.6}
              />
            </ThemeIcon>

            <Text
              fw={600}
              mb={4}
            >
              {f.title}
            </Text>

            <Text
              size="sm"
              c="dimmed"
            >
              {f.text}
            </Text>

          </Card>
        ))}

      </SimpleGrid>


      {/* =========================================
          PRIVACY FOOTER
      ========================================== */}

      <Box
        mt={96}
        ta="center"
      >

        <Text
          size="sm"
          c="dimmed"
        >
          SecureVault runs primarily in your browser.
          Read the{' '}

          <Text
            component={Link}
            to="/privacy"
            c="brass.4"
            span
          >
            privacy &amp; security model
          </Text>

          {' '}before storing anything sensitive.
        </Text>

      </Box>

    </Container>
  );
}