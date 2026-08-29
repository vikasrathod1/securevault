// import { db } from './database';
// import type { VaultRecord } from '../types';

// export const vaultRepository = {
//   async getFirst(): Promise<VaultRecord | undefined> {
//     // Single-vault-per-browser model for v1, matching the "unlock the vault" mental model.
//     return db.vaults.toCollection().first();
//   },

//   async getById(id: string): Promise<VaultRecord | undefined> {
//     return db.vaults.get(id);
//   },

//   async create(vault: VaultRecord): Promise<void> {
//     await db.vaults.add(vault);
//   },

//   async update(id: string, changes: Partial<VaultRecord>): Promise<void> {
//     await db.vaults.update(id, { ...changes, updatedAt: Date.now() });
//   },

//   async exists(): Promise<boolean> {
//     return (await db.vaults.count()) > 0;
//   },
// };


import { db } from './database';
import type { VaultRecord } from '../types';

export const vaultRepository = {
  /**
   * Get vault by its unique ID.
   *
   * Use this when the vault ID is already known.
   */
  async getById(
    id: string
  ): Promise<VaultRecord | undefined> {
    return db.vaults.get(id);
  },

  /**
   * Get the vault belonging to a specific user.
   *
   * IMPORTANT:
   * This is the method that should be used after login.
   *
   * NEVER use getFirst() to decide which user's vault
   * should be opened.
   */
  async getByUserId(
    userId: string
  ): Promise<VaultRecord | undefined> {
    return db.vaults
      .where('userId')
      .equals(userId)
      .first();
  },

  /**
   * Create a new vault.
   */
  async create(
    vault: VaultRecord
  ): Promise<void> {
    await db.vaults.add(vault);
  },

  /**
   * Update an existing vault.
   */
  async update(
    id: string,
    changes: Partial<VaultRecord>
  ): Promise<void> {
    await db.vaults.update(id, {
      ...changes,
      updatedAt: Date.now(),
    });
  },

  /**
   * Check whether at least one vault exists.
   *
   * This can still be used for initial setup,
   * but it should NOT be used for login.
   */
  async exists(): Promise<boolean> {
    return (await db.vaults.count()) > 0;
  },

  /**
   * Count vaults belonging to a specific user.
   */
  async existsForUser(
    userId: string
  ): Promise<boolean> {
    return (
      (await db.vaults
        .where('userId')
        .equals(userId)
        .count()) > 0
    );
  },
};