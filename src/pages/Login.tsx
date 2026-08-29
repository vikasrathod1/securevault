import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Center,
  Paper,
  Stack,
  Title,
  Text,
  PasswordInput,
  TextInput,
  Button,
  Divider,
  Anchor,
} from "@mantine/core";

import { IconMail, IconLock } from "@tabler/icons-react";

import { authService, LoginError } from "../services/authService";
import { useAuthStore } from "../stores/authStore";
import { VaultDial } from "../components/VaultDial";

export function Login() {
  const navigate = useNavigate();

  // const unlock = useAuthStore((state) => state.unlock);
  const unlock = useAuthStore((state) => state.unlock); //this is a function that will be used to unlock the vault after successful login

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

async function handleLogin() {
  setError(null);

  if (
    !identifier.trim() ||
    !password
  ) {
    setError(
      'Please enter your email/phone and password.'
    );

    return;
  }

  setSubmitting(true);

  try {
    const result =
      await authService.login(
        identifier,
        password
      );


    console.log(
      'Login successful:',
      {
        userId: result.user.id,
        vaultId: result.vault.id,
        hasSessionKey:
          !!result.sessionKey,
      }
    );


    /*
     * Save vault + AES encryption key.
     */
    unlock(
      result.vault,
      result.sessionKey
    );


    /*
     * Clear password immediately.
     */
    setPassword('');


    /*
     * Go to dashboard.
     */
    navigate(
      '/dashboard'
    );

  } catch (e) {

    console.error(
      'Login error:',
      e
    );

    if (
      e instanceof LoginError
    ) {
      setError(
        e.message
      );
    } else if (
      e instanceof Error
    ) {
      setError(
        e.message
      );
    } else {
      setError(
        'Unable to sign in.'
      );
    }

    setPassword('');

  } finally {

    setSubmitting(false);

  }
}

  return (
    <Center mih="100vh" px="md">
      <Paper w={420} p="xl" radius="lg" withBorder>
        <Stack align="center" gap="lg">
          <VaultDial size={120} progress={0.4} />

          <Stack align="center" gap={2}>
            <Title order={2}>Welcome Back</Title>

            <Text c="dimmed" size="sm">
              Sign in to access your secure vault
            </Text>
          </Stack>

          <TextInput
            w="100%"
            label="Email or Phone"
            placeholder="Enter email or phone number"
            leftSection={<IconMail size={18} />}
            value={identifier}
            onChange={(event) => {
              setIdentifier(event.currentTarget.value);

              setError(null);
            }}
          />

          <PasswordInput
            w="100%"
            label="Password"
            placeholder="Enter your password"
            leftSection={<IconLock size={18} />}
            value={password}
            onChange={(event) => {
              setPassword(event.currentTarget.value);

              setError(null);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                handleLogin();
              }
            }}
          />

          {error && (
            <Text c="red" size="sm" ta="center">
              {error}
            </Text>
          )}

          <Button
            color="brass"
            fullWidth
            onClick={handleLogin}
            loading={submitting}
            disabled={!identifier.trim() || !password}
          >
            Sign In
          </Button>

          <Divider label="OR" labelPosition="center" w="100%" />

          <Button
            variant="default"
            fullWidth
            onClick={() => {
              // Google login will be added separately
            }}
          >
            Continue with Google
          </Button>

          <Text size="sm" c="dimmed">
            Don't have an account?{" "}
            <Anchor component="button" onClick={() => navigate("/register")}>
              Create Account
            </Anchor>
          </Text>
        </Stack>
      </Paper>
    </Center>
  );
}
