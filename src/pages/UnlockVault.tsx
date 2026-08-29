// import { useEffect, useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { Center, Paper, Stack, Title, Text, PasswordInput, Button, SegmentedControl, Group } from '@mantine/core';
// import { vaultService, VaultUnlockError } from '../services/vaultService';
// import { vaultRepository } from '../db/vaultRepository';
// import { useAuthStore } from '../stores/authStore';
// import { VaultDial } from '../components/VaultDial';
// import type { VaultRecord } from '../types';

// export function UnlockVault() {
//   const navigate = useNavigate();
//   const unlock = useAuthStore((s) => s.unlock);

//   const [vault, setVault] = useState<VaultRecord | null>(null);
//   const [mode, setMode] = useState<'password' | 'pin'>('password');
//   const [secret, setSecret] = useState('');
//   const [submitting, setSubmitting] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [shake, setShake] = useState(false);

//   useEffect(() => {
//     vaultRepository.getFirst().then((v) => v && setVault(v));
//   }, []);

//   async function handleSubmit() {
//     setError(null);
//     if (!secret) return;
//     setSubmitting(true);
//     try {
//       const result =
//         mode === 'password' ? await vaultService.unlockWithPassword(secret) : await vaultService.unlockWithPin(secret);
//       unlock(result.vault, result.key);
//       navigate('/dashboard');
//     } catch (e) {
//       const message = e instanceof VaultUnlockError ? e.message : 'Unable to unlock vault.';
//       setError(message);
//       setSecret('');
//       setShake(true);
//       setTimeout(() => setShake(false), 400);
//     } finally {
//       setSubmitting(false);
//     }
//   }

//   return (
//     <Center mih="100vh" px="md">
//       <Paper
//         w={420}
//         p="xl"
//         radius="lg"
//         withBorder
//         style={shake ? { animation: 'shake 0.4s' } : undefined}
//       >
//         <style>{`@keyframes shake { 10%,90%{transform:translateX(-2px)} 20%,80%{transform:translateX(4px)} 30%,50%,70%{transform:translateX(-8px)} 40%,60%{transform:translateX(8px)} }`}</style>
//         <Stack align="center" gap="lg">
//           <VaultDial size={120} progress={0.4} />
//           <Stack align="center" gap={2}>
//             <Title order={2}>{vault?.name ?? 'SecureVault'}</Title>
//             <Text c="dimmed" size="sm">
//               Vault locked
//             </Text>
//           </Stack>

//           {vault?.pinEnabled && (
//             <SegmentedControl
//               value={mode}
//               onChange={(v) => {
//                 setMode(v as 'password' | 'pin');
//                 setSecret('');
//                 setError(null);
//               }}
//               data={[
//                 { label: 'Password', value: 'password' },
//                 { label: 'PIN', value: 'pin' },
//               ]}
//               fullWidth
//             />
//           )}

//           <PasswordInput
//             w="100%"
//             placeholder={mode === 'password' ? 'Enter your password' : 'Enter your PIN'}
//             value={secret}
//             onChange={(e) => setSecret(mode === 'pin' ? e.currentTarget.value.replace(/\D/g, '') : e.currentTarget.value)}
//             onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
//             maxLength={mode === 'pin' ? 8 : undefined}
//             autoFocus
//           />

//           {error && (
//             <Text c="ember.4" size="sm">
//               {error}
//             </Text>
//           )}

//           <Group w="100%">
//             <Button color="brass" fullWidth onClick={handleSubmit} loading={submitting} disabled={!secret}>
//               Unlock
//             </Button>
//           </Group>
//         </Stack>
//       </Paper>
//     </Center>
//   );
// }
