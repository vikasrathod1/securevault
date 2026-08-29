import { generateIv, bytesToBase64, base64ToBytes } from './keyDerivation';
import type { EncryptedPayloadRecord } from '../types';

/**
 * All file/string encryption in SecureVault goes through these two
 * functions so there is exactly one place that touches the Web Crypto
 * AES-GCM API. Never reuse an IV with the same key — a fresh random IV is
 * generated for every encryption call.
 */

export async function encryptBytes(
  key: CryptoKey,
  data: ArrayBuffer
): Promise<{ ciphertext: ArrayBuffer; iv: Uint8Array }> {
  const iv = generateIv();
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, data);
  return { ciphertext, iv };
}

export async function decryptBytes(key: CryptoKey, ciphertext: ArrayBuffer, iv: Uint8Array): Promise<ArrayBuffer> {
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, ciphertext);
}

/** Encrypts a Blob (e.g. an original, unmodified photo/video File) without touching its bytes. */
export async function encryptBlob(key: CryptoKey, blob: Blob): Promise<{ blob: Blob; iv: string }> {
  const buffer = await blob.arrayBuffer();
  const { ciphertext, iv } = await encryptBytes(key, buffer);
  return { blob: new Blob([ciphertext]), iv: bytesToBase64(iv) };
}

/** Decrypts back to the exact original bytes/type. Caller supplies the original mimeType. */
export async function decryptBlob(key: CryptoKey, encryptedBlob: Blob, ivBase64: string, mimeType: string): Promise<Blob> {
  const buffer = await encryptedBlob.arrayBuffer();
  const iv = base64ToBytes(ivBase64);
  const plaintext = await decryptBytes(key, buffer, iv);
  return new Blob([plaintext], { type: mimeType });
}

export async function encryptString(key: CryptoKey, plaintext: string): Promise<EncryptedPayloadRecord> {
  const encoder = new TextEncoder();
  const { ciphertext, iv } = await encryptBytes(key, encoder.encode(plaintext).buffer as ArrayBuffer);
  return { ciphertext: bytesToBase64(new Uint8Array(ciphertext)), iv: bytesToBase64(iv) };
}

export async function decryptString(key: CryptoKey, payload: EncryptedPayloadRecord): Promise<string> {
  const ciphertext = base64ToBytes(payload.ciphertext);
  const iv = base64ToBytes(payload.iv);
  const plaintext = await decryptBytes(key, ciphertext.buffer as ArrayBuffer, iv);
  return new TextDecoder().decode(plaintext);
}
