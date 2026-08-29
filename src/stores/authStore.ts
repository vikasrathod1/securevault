import { create } from 'zustand';

import type { VaultRecord } from '../types';


interface AuthUser {
  id: string;
  email?: string;
  phone?: string;
}


interface AuthState {

  /*
   * Logged-in user
   */
  user: AuthUser | null;


  /*
   * The derived AES-256-GCM key
   *
   * This should live only in memory.
   */
  sessionKey: CryptoKey | null;


  /*
   * Current user's vault
   */
  vault: VaultRecord | null;


  /*
   * Vault unlocked status
   */
  isUnlocked: boolean;


  /*
   * Last user activity
   */
  lastActivityAt: number;


  /*
   * Login user
   */
  setUser: (
    user: AuthUser
  ) => void;


  /*
   * Unlock vault
   */
  unlock: (
    vault: VaultRecord,
    key: CryptoKey
  ) => void;


  /*
   * Set vault
   */
  setVault: (
    vault: VaultRecord
  ) => void;


  /*
   * Set encryption key
   */
  setSessionKey: (
    key: CryptoKey
  ) => void;


  /*
   * Lock vault
   */
  lock: () => void;


  /*
   * Logout user
   */
  logout: () => void;


  /*
   * Update activity time
   */
  touchActivity: () => void;

}



export const useAuthStore = create<AuthState>(
  (set) => ({

    user: null,


    sessionKey: null,


    vault: null,


    isUnlocked: false,


    lastActivityAt: Date.now(),



    /*
     * Set logged-in user
     */

    setUser: (
      user
    ) =>

      set({

        user,

        lastActivityAt:
          Date.now(),

      }),



    /*
     * Unlock vault
     */

    unlock: (
      vault,
      key
    ) =>

      set({

        vault,

        sessionKey: key,

        isUnlocked: true,

        lastActivityAt:
          Date.now(),

      }),



    /*
     * Set vault
     */

    setVault: (
      vault
    ) =>

      set({

        vault,

      }),



    /*
     * Set session key
     */

    setSessionKey: (
      key
    ) =>

      set({

        sessionKey: key,

        isUnlocked: true,

        lastActivityAt:
          Date.now(),

      }),



    /*
     * Lock vault
     */

    lock: () =>

      set({

        sessionKey: null,

        isUnlocked: false,

      }),



    /*
     * Complete logout
     */

    logout: () =>

      set({

        user: null,

        sessionKey: null,

        vault: null,

        isUnlocked: false,

        lastActivityAt:
          Date.now(),

      }),



    /*
     * Update last activity
     */

    touchActivity: () =>

      set({

        lastActivityAt:
          Date.now(),

      }),

  })
);



/*
 * Convenience getter
 *
 * Can be used outside React components.
 */

export function getSessionKey():
  CryptoKey | null {

  return useAuthStore
    .getState()
    .sessionKey;

}



/*
 * Get current user
 */

export function getCurrentUser():
  AuthUser | null {

  return useAuthStore
    .getState()
    .user;

}