/**
 * Key derivation for SecureVault.
 *
 * The user's password/PIN never becomes the encryption key directly. It is
 * stretched through PBKDF2-SHA256 with a random per-vault salt into a
 * non-extractable AES-256-GCM CryptoKey that lives only in memory for the
 * unlocked session.
 */

const PBKDF2_ITERATIONS = 250_000;
const KEY_LENGTH_BITS = 256;

export function generateSalt(byteLength = 16): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(byteLength));
}

export function generateIv(): Uint8Array {
  // AES-GCM recommended IV length is 12 bytes.
  return crypto.getRandomValues(new Uint8Array(12));
}

async function importPasswordKey(secret: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  return crypto.subtle.importKey('raw', encoder.encode(secret), 'PBKDF2', false, ['deriveKey']);
}

/**
 * Derives a non-extractable AES-256-GCM key from a password/PIN and salt.
 * The returned CryptoKey cannot be exported back into raw bytes, which means
 * it is never at risk of being accidentally persisted.
 */
export async function deriveKey(secret: string, salt: Uint8Array): Promise<CryptoKey> {
  const baseKey = await importPasswordKey(secret);
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: KEY_LENGTH_BITS },
    false,
    ['encrypt', 'decrypt']
  );
}

export function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}
