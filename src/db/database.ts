// import Dexie, { type EntityTable } from 'dexie';
// import type {
//   VaultRecord,
//   FileRecord,
//   FileBlobRecord,
//   AlbumRecord,
//   ThumbnailRecord,
//   ShareLinkRecord,
//   ScannerDocumentRecord,
//   BackupMetadataRecord,
// } from '../types';

// /**
//  * SecureVaultDB — the single IndexedDB database backing the entire app.
//  *
//  * File metadata (`files`) is kept in its own table separate from the raw
//  * encrypted binary (`fileBlobs`) so that listing/searching/sorting files
//  * never has to touch large blobs — only `fileBlobs` rows are ever large.
//  */
// export class SecureVaultDB extends Dexie {
//   vaults!: EntityTable<VaultRecord, 'id'>;
//   files!: EntityTable<FileRecord, 'id'>;
//   fileBlobs!: EntityTable<FileBlobRecord, 'id'>;
//   albums!: EntityTable<AlbumRecord, 'id'>;
//   thumbnails!: EntityTable<ThumbnailRecord, 'id'>;
//   shareLinks!: EntityTable<ShareLinkRecord, 'id'>;
//   scannerDocuments!: EntityTable<ScannerDocumentRecord, 'id'>;
//   backupMetadata!: EntityTable<BackupMetadataRecord, 'id'>;

//   constructor() {
//     super('SecureVaultDB');
//     this.version(1).stores({
//       vaults: 'id, name',
//       // Note: 'favorite'/'deleted' are booleans, which IndexedDB cannot use as index keys,
//       // so they are intentionally left un-indexed and filtered in memory after the vaultId lookup.
//       files: 'id, vaultId, albumId, kind, createdAt, originalName',
//       fileBlobs: 'id, vaultId',
//       albums: 'id, vaultId, name',
//       thumbnails: 'id, fileId, vaultId',
//       shareLinks: 'id, vaultId, fileId, token',
//       scannerDocuments: 'id, vaultId, createdAt',
//       backupMetadata: 'id, vaultId, createdAt',
//     });
//   }
// }

// export const db = new SecureVaultDB();

// export function newId(): string {
//   return crypto.randomUUID();
// }


import Dexie, { type EntityTable } from 'dexie';

import type {
  UserRecord,
  VaultRecord,
  FileRecord,
  FileBlobRecord,
  AlbumRecord,
  ThumbnailRecord,
  ShareLinkRecord,
  ScannerDocumentRecord,
  BackupMetadataRecord,
} from '../types';

/**
 * SecureVaultDB
 *
 * Local IndexedDB database for the SecureVault application.
 *
 * IMPORTANT:
 * - No plaintext passwords are stored.
 * - No derived encryption keys are stored.
 * - Original photo/video binary is stored only in encrypted form.
 * - Every user has a unique userId.
 * - Every user has a unique vaultId.
 */
export class SecureVaultDB extends Dexie {
  /**
   * User accounts
   */
  users!: EntityTable<UserRecord, 'id'>;

  /**
   * One vault belongs to one user.
   */
  vaults!: EntityTable<VaultRecord, 'id'>;

  /**
   * File metadata
   */
  files!: EntityTable<FileRecord, 'id'>;

  /**
   * Encrypted original file binaries
   */
  fileBlobs!: EntityTable<FileBlobRecord, 'id'>;

  /**
   * Albums
   */
  albums!: EntityTable<AlbumRecord, 'id'>;

  /**
   * Encrypted thumbnails
   */
  thumbnails!: EntityTable<ThumbnailRecord, 'id'>;

  /**
   * Share links
   */
  shareLinks!: EntityTable<ShareLinkRecord, 'id'>;

  /**
   * Scanned documents
   */
  scannerDocuments!: EntityTable<ScannerDocumentRecord, 'id'>;

  /**
   * Backup metadata
   */
  backupMetadata!: EntityTable<BackupMetadataRecord, 'id'>;

  constructor() {
    super('SecureVaultDB');

    /**
     * VERSION 1
     *
     * This is your old schema.
     */
    this.version(1).stores({
      vaults: 'id, name',

      files:
        'id, vaultId, albumId, kind, createdAt, originalName',

      fileBlobs:
        'id, vaultId',

      albums:
        'id, vaultId, name',

      thumbnails:
        'id, fileId, vaultId',

      shareLinks:
        'id, vaultId, fileId, token',

      scannerDocuments:
        'id, vaultId, createdAt',

      backupMetadata:
        'id, vaultId, createdAt',
    });

    /**
     * VERSION 2
     *
     * Multi-user schema.
     */
    this.version(2).stores({
      /**
       * User accounts
       *
       * id       = primary key
       * email    = login lookup
       * phone    = login lookup
       * vaultId  = user's vault
       */
      users:
        'id, email, phone, vaultId',

      /**
       * Vaults
       *
       * userId connects the vault to its owner.
       */
      vaults:
        'id, userId, name',

      /**
       * File metadata
       *
       * userId provides an additional ownership boundary.
       */
      files:
        'id, userId, vaultId, albumId, kind, createdAt, originalName',

      /**
       * Encrypted original file blobs
       */
      fileBlobs:
        'id, userId, vaultId',

      /**
       * Albums
       */
      albums:
        'id, userId, vaultId, name',

      /**
       * Encrypted thumbnails
       */
      thumbnails:
        'id, userId, fileId, vaultId',

      /**
       * Share links
       */
      shareLinks:
        'id, userId, vaultId, fileId, token',

      /**
       * Scanner documents
       */
      scannerDocuments:
        'id, userId, vaultId, createdAt',

      /**
       * Backup metadata
       */
      backupMetadata:
        'id, userId, vaultId, createdAt',
    });
  }
}

export const db = new SecureVaultDB();

/**
 * Generate a cryptographically random ID.
 */
export function newId(): string {
  return crypto.randomUUID();
}