import { vaultRepository } from '../db/vaultRepository';
import { db, newId } from '../db/database';
import { deriveKey, generateSalt, bytesToBase64, base64ToBytes } from '../crypto/keyDerivation';
import { encryptString, decryptString } from '../crypto/encryption';
import type { VaultRecord } from '../types';

const VERIFICATION_PLAINTEXT = 'securevault-verification-canary-v1';

export interface CreateVaultInput {
  name: string;
  password: string;
  pin?: string;
}

export interface UnlockResult {
  vault: VaultRecord;
  key: CryptoKey;
}

/** Thrown for any failed unlock. Message is deliberately generic — never reveal *why* unlock failed. */
export class VaultUnlockError extends Error {
  constructor() {
    super('Unable to unlock vault.');
    this.name = 'VaultUnlockError';
  }
}

export const vaultService = {
  async hasVault(): Promise<boolean> {
    return vaultRepository.exists();
  },

  async createVault({ name, password, pin }: CreateVaultInput): Promise<UnlockResult> {
    const passwordSaltBytes = generateSalt();
    const key = await deriveKey(password, passwordSaltBytes);
    const verification = await encryptString(key, VERIFICATION_PLAINTEXT);

    let pinSalt: string | undefined;
    if (pin) {
      // The PIN independently derives the *same* key material path (its own salt),
      // and is validated the same way the password is: by decrypting the canary.
      const pinSaltBytes = generateSalt();
      pinSalt = bytesToBase64(pinSaltBytes);
    }

    const vault: VaultRecord = {
      id: newId(),
      name,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      passwordSalt: bytesToBase64(passwordSaltBytes),
      pinSalt,
      verification,
      pinEnabled: Boolean(pin),
      autoLockMinutes: 5,
      lockOnBlur: false,
      trashRetentionDays: 30,
      theme: 'system',
    };

    await vaultRepository.create(vault);

    // If a PIN was supplied, derive+store a second verification canary keyed by the PIN
    // so unlockWithPin can validate independently of the password.
    if (pin && pinSalt) {
      const pinKey = await deriveKey(pin, base64ToBytes(pinSalt));
      const pinVerification = await encryptString(pinKey, VERIFICATION_PLAINTEXT);
      await db.vaults.update(vault.id, { pinVerification });
    }

    return { vault, key };
  },

  async unlockWithPassword(password: string): Promise<UnlockResult> {
    const vault = await vaultRepository.getFirst();
    if (!vault) throw new VaultUnlockError();

    try {
      const key = await deriveKey(password, base64ToBytes(vault.passwordSalt));
      const decrypted = await decryptString(key, vault.verification);
      if (decrypted !== VERIFICATION_PLAINTEXT) throw new VaultUnlockError();
      return { vault, key };
    } catch {
      throw new VaultUnlockError();
    }
  },

  async unlockWithPin(pin: string): Promise<UnlockResult> {
    const vault = await vaultRepository.getFirst();
    if (!vault || !vault.pinEnabled || !vault.pinSalt) throw new VaultUnlockError();
    const pinVerification = vault.pinVerification;
    if (!pinVerification) throw new VaultUnlockError();

    try {
      const key = await deriveKey(pin, base64ToBytes(vault.pinSalt));
      const decrypted = await decryptString(key, pinVerification);
      if (decrypted !== VERIFICATION_PLAINTEXT) throw new VaultUnlockError();
      return { vault, key };
    } catch {
      throw new VaultUnlockError();
    }
  },

  async changePassword(vaultId: string, currentPassword: string, newPassword: string): Promise<CryptoKey> {
    const { vault } = await this.unlockWithPassword(currentPassword);
    if (vault.id !== vaultId) throw new VaultUnlockError();

    const newSaltBytes = generateSalt();
    const newKey = await deriveKey(newPassword, newSaltBytes);
    const verification = await encryptString(newKey, VERIFICATION_PLAINTEXT);

    await vaultRepository.update(vaultId, {
      passwordSalt: bytesToBase64(newSaltBytes),
      verification,
    });

    return newKey;
  },

  async updateSettings(vaultId: string, changes: Partial<VaultRecord>): Promise<void> {
    await vaultRepository.update(vaultId, changes);
  },
};
