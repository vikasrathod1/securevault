import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Center,
  Paper,
  Stack,
  Title,
  Text,
  TextInput,
  PasswordInput,
  Button,
  Progress,
  Group,
  Alert,
  Checkbox,
  Anchor,
} from '@mantine/core';
import { IconAlertTriangle, IconArrowLeft } from '@tabler/icons-react';
import { vaultService } from '../services/vaultService';
import { useAuthStore } from '../stores/authStore';
import { checkPassword, passwordStrengthScore, isPasswordValid, isPinValid } from '../utils/validation';

const STRENGTH_COLORS = ['ember', 'ember', 'brass', 'brass', 'verdigris', 'verdigris'];
const STRENGTH_LABELS = ['Very weak', 'Weak', 'Fair', 'Good', 'Strong', 'Excellent'];

export function CreateVault() {
  const navigate = useNavigate();
  const unlock = useAuthStore((s) => s.unlock);

  const [name, setName] = useState('My Vault');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pinEnabled, setPinEnabled] = useState(false);
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength = passwordStrengthScore(password);
  const check = checkPassword(password);
  const passwordsMatch = password.length > 0 && password === confirmPassword;
  const pinsMatch = !pinEnabled || (pin.length > 0 && pin === confirmPin);
  const pinFormatOk = !pinEnabled || isPinValid(pin);

  const canSubmit =
    name.trim().length > 0 &&
    isPasswordValid(password) &&
    passwordsMatch &&
    (!pinEnabled || (pinFormatOk && pinsMatch)) &&
    acknowledged &&
    !submitting;

  async function handleSubmit() {
    setError(null);
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      const { vault, key } = await vaultService.createVault({
        name: name.trim(),
        password,
        pin: pinEnabled ? pin : undefined,
      });
      unlock(vault, key);
      navigate('/dashboard');
    } catch {
      setError('Could not create the vault. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Center mih="100vh" px="md" py={40}>
      <Paper w={480} p="xl" radius="lg" withBorder>
        <Anchor component={Link} to="/" size="sm" c="dimmed" mb="md" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <IconArrowLeft size={14} /> Back
        </Anchor>
        <Stack gap={2} mb="lg">
          <Title order={2}>Create your vault</Title>
          <Text c="dimmed" size="sm">
            Everything is encrypted and stored on this device. Choose a password you won't forget.
          </Text>
        </Stack>

        <Stack gap="md">
          <TextInput
            label="Vault name"
            value={name}
            onChange={(e) => setName(e.currentTarget.value)}
            maxLength={60}
          />

          <div>
            <PasswordInput
              label="Password"
              value={password}
              onChange={(e) => setPassword(e.currentTarget.value)}
              placeholder="At least 8 characters"
            />
            {password.length > 0 && (
              <Stack gap={4} mt={6}>
                <Progress value={(strength / 5) * 100} color={STRENGTH_COLORS[strength]} size={4} radius="xl" />
                <Text size="xs" c="dimmed">
                  {STRENGTH_LABELS[strength]} · needs uppercase, lowercase, number &amp; symbol
                </Text>
              </Stack>
            )}
            {password.length > 0 && !isPasswordValid(password) && (
              <Text size="xs" c="ember.4" mt={4}>
                {[
                  !check.minLength && '8+ characters',
                  !check.hasUpper && 'an uppercase letter',
                  !check.hasLower && 'a lowercase letter',
                  !check.hasNumber && 'a number',
                  !check.hasSpecial && 'a special character',
                ]
                  .filter(Boolean)
                  .join(', ')}
              </Text>
            )}
          </div>

          <PasswordInput
            label="Confirm password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.currentTarget.value)}
            error={confirmPassword.length > 0 && !passwordsMatch ? 'Passwords do not match' : undefined}
          />

          <Checkbox
            label="Also set up a quick-unlock PIN"
            checked={pinEnabled}
            onChange={(e) => setPinEnabled(e.currentTarget.checked)}
          />

          {pinEnabled && (
            <Group grow>
              <PasswordInput
                label="PIN (4–8 digits)"
                value={pin}
                onChange={(e) => setPin(e.currentTarget.value.replace(/\D/g, ''))}
                maxLength={8}
                error={pin.length > 0 && !pinFormatOk ? 'Use 4–8 digits' : undefined}
              />
              <PasswordInput
                label="Confirm PIN"
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.currentTarget.value.replace(/\D/g, ''))}
                maxLength={8}
                error={confirmPin.length > 0 && !pinsMatch ? 'PINs do not match' : undefined}
              />
            </Group>
          )}

          <Alert icon={<IconAlertTriangle size={18} />} color="ember" variant="light">
            SecureVault has no servers and no password recovery. If you forget your password and
            have no backup, your encrypted files cannot be recovered — by anyone.
          </Alert>

          <Checkbox
            label="I understand there is no password recovery"
            checked={acknowledged}
            onChange={(e) => setAcknowledged(e.currentTarget.checked)}
          />

          {error && (
            <Text c="ember.4" size="sm">
              {error}
            </Text>
          )}

          <Button color="brass" size="md" fullWidth onClick={handleSubmit} loading={submitting} disabled={!canSubmit}>
            Create vault
          </Button>
        </Stack>
      </Paper>
    </Center>
  );
}
