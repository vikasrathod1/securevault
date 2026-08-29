import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  Center,
  Paper,
  Stack,
  Title,
  Text,
  TextInput,
  PasswordInput,
  Button,
  Anchor,
} from '@mantine/core';

import { generateSalt, createPasswordVerifier } from '../crypto/auth';

import { userRepository } from '../db/userRepository';
import { vaultRepository } from '../db/vaultRepository';

export function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRegister() {
    setError(null);

    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }

    if (!email.trim() && !phone.trim()) {
      setError('Enter an email or phone number.');
      return;
    }

    if (password.length < 8) {
      setError(
        'Password must contain at least 8 characters.'
      );

      return;
    }

    setLoading(true);

    try {
      const userId = crypto.randomUUID();
      const vaultId = crypto.randomUUID();

      const passwordSalt = generateSalt();

      const passwordVerifier =
        await createPasswordVerifier(
          password,
          passwordSalt
        );

      // Create user
      await userRepository.create({
        id: userId,

        name: name.trim(),

        email:
          email.trim()
            ? email.trim().toLowerCase()
            : undefined,

        phone:
          phone.trim()
            ? phone.trim()
            : undefined,

        vaultId,

        passwordSalt,

        passwordVerifier,

        createdAt: new Date(),
      });

      // Create vault
      await vaultRepository.create({
        id: vaultId,

        userId,

        name: `${name}'s Vault`,

        salt: generateSalt(),

        verificationData: '',

        pinEnabled: false,

        createdAt: new Date(),
      });

      navigate('/login');

    } catch (error) {
      console.error(error);

      setError(
        'Unable to create account. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Center mih="100vh" px="md">

      <Paper
        w={420}
        p="xl"
        radius="lg"
        withBorder
      >

        <Stack gap="md">

          <Stack gap={2} align="center">

            <Title order={2}>
              Create Account
            </Title>

            <Text
              c="dimmed"
              size="sm"
            >
              Create your private SecureVault
            </Text>

          </Stack>

          <TextInput
            label="Name"
            placeholder="Enter your name"
            value={name}
            onChange={(e) =>
              setName(e.currentTarget.value)
            }
          />

          <TextInput
            label="Email"
            placeholder="example@gmail.com"
            value={email}
            onChange={(e) =>
              setEmail(e.currentTarget.value)
            }
          />

          <TextInput
            label="Phone Number"
            placeholder="+91 9876543210"
            value={phone}
            onChange={(e) =>
              setPhone(e.currentTarget.value)
            }
          />

          <PasswordInput
            label="Password"
            placeholder="Minimum 8 characters"
            value={password}
            onChange={(e) =>
              setPassword(e.currentTarget.value)
            }
          />

          {error && (
            <Text c="red" size="sm">
              {error}
            </Text>
          )}

          <Button
            color="brass"
            fullWidth
            loading={loading}
            onClick={handleRegister}
          >
            Create Account
          </Button>

          <Text
            size="sm"
            ta="center"
            c="dimmed"
          >
            Already have an account?{' '}

            <Anchor
              component="button"
              onClick={() =>
                navigate('/login')
              }
            >
              Sign In
            </Anchor>

          </Text>

        </Stack>

      </Paper>

    </Center>
  );
}