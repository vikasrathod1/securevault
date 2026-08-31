import { vaultRepository } from '../db/vaultRepository';
import { db, newId } from '../db/database';

import {
  deriveKey,
  generateSalt,
  bytesToBase64,
  base64ToBytes,
} from '../crypto/keyDerivation';

import {
  encryptString,
  decryptString,
} from '../crypto/encryption';

import type { VaultRecord } from '../types';


const VERIFICATION_PLAINTEXT =
  'securevault-verification-canary-v1';


export interface CreateVaultInput {
  userId: string;
  name: string;
  password: string;
  pin?: string;
}


export interface UnlockResult {
  vault: VaultRecord;
  key: CryptoKey;
}


/**
 * Thrown for any failed unlock.
 * Message is deliberately generic.
 * Never reveal why unlock failed.
 */
export class VaultUnlockError extends Error {
  constructor() {
    super('Unable to unlock vault.');
    this.name = 'VaultUnlockError';
  }
}


export const vaultService = {

  /**
   * Check whether any vault exists.
   */
  async hasVault(): Promise<boolean> {
    return vaultRepository.exists();
  },


  /**
   * Check whether a vault exists for a specific user.
   */
  async hasVaultForUser(
    userId: string
  ): Promise<boolean> {
    return vaultRepository.existsForUser(userId);
  },


  /**
   * Create a new vault for a user.
   */
  async createVault({
    userId,
    name,
    password,
    pin,
  }: CreateVaultInput): Promise<UnlockResult> {

    const passwordSaltBytes =
      generateSalt();

    const key =
      await deriveKey(
        password,
        passwordSaltBytes
      );

    const verification =
      await encryptString(
        key,
        VERIFICATION_PLAINTEXT
      );


    let pinSalt: string | undefined;


    if (pin) {

      const pinSaltBytes =
        generateSalt();

      pinSalt =
        bytesToBase64(
          pinSaltBytes
        );
    }


    const vault: VaultRecord = {

      id: newId(),

      userId,

      name,

      createdAt: Date.now(),

      updatedAt: Date.now(),

      passwordSalt:
        bytesToBase64(
          passwordSaltBytes
        ),

      pinSalt,

      verification,

      pinEnabled:
        Boolean(pin),

      autoLockMinutes: 5,

      lockOnBlur: false,

      trashRetentionDays: 30,

      theme: 'system',
    };


    await vaultRepository.create(
      vault
    );


    /**
     * If a PIN was supplied,
     * create a separate verification
     * value encrypted with the PIN-derived key.
     */
    if (pin && pinSalt) {

      const pinKey =
        await deriveKey(
          pin,
          base64ToBytes(pinSalt)
        );


      const pinVerification =
        await encryptString(
          pinKey,
          VERIFICATION_PLAINTEXT
        );


      await db.vaults.update(
        vault.id,
        {
          pinVerification,
        }
      );
    }


    return {
      vault,
      key,
    };
  },


  /**
   * Unlock vault using password.
   */
  async unlockWithPassword(
    userId: string,
    password: string
  ): Promise<UnlockResult> {

    const vault =
      await vaultRepository.getByUserId(
        userId
      );


    if (!vault) {
      throw new VaultUnlockError();
    }


    try {

      const key =
        await deriveKey(
          password,
          base64ToBytes(
            vault.passwordSalt
          )
        );


      const decrypted =
        await decryptString(
          key,
          vault.verification
        );


      if (
        decrypted !==
        VERIFICATION_PLAINTEXT
      ) {
        throw new VaultUnlockError();
      }


      return {
        vault,
        key,
      };

    } catch {

      throw new VaultUnlockError();

    }
  },


  /**
   * Unlock vault using PIN.
   */
  async unlockWithPin(
    userId: string,
    pin: string
  ): Promise<UnlockResult> {

    const vault =
      await vaultRepository.getByUserId(
        userId
      );


    if (
      !vault ||
      !vault.pinEnabled ||
      !vault.pinSalt
    ) {
      throw new VaultUnlockError();
    }


    const pinVerification =
      vault.pinVerification;


    if (!pinVerification) {
      throw new VaultUnlockError();
    }


    try {

      const key =
        await deriveKey(
          pin,
          base64ToBytes(
            vault.pinSalt
          )
        );


      const decrypted =
        await decryptString(
          key,
          pinVerification
        );


      if (
        decrypted !==
        VERIFICATION_PLAINTEXT
      ) {
        throw new VaultUnlockError();
      }


      return {
        vault,
        key,
      };

    } catch {

      throw new VaultUnlockError();

    }
  },


  /**
   * Change vault password.
   */
  async changePassword(
    userId: string,
    vaultId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<CryptoKey> {

    const {
      vault,
    } =
      await this.unlockWithPassword(
        userId,
        currentPassword
      );


    if (
      vault.id !== vaultId
    ) {
      throw new VaultUnlockError();
    }


    const newSaltBytes =
      generateSalt();


    const newKey =
      await deriveKey(
        newPassword,
        newSaltBytes
      );


    const verification =
      await encryptString(
        newKey,
        VERIFICATION_PLAINTEXT
      );


    await vaultRepository.update(
      vaultId,
      {
        passwordSalt:
          bytesToBase64(
            newSaltBytes
          ),

        verification,

        updatedAt:
          Date.now(),
      }
    );


    return newKey;
  },


  /**
   * Update vault settings.
   */
  async updateSettings(
    vaultId: string,
    changes: Partial<VaultRecord>
  ): Promise<void> {

    await vaultRepository.update(
      vaultId,
      {
        ...changes,
        updatedAt: Date.now(),
      }
    );
  },
};