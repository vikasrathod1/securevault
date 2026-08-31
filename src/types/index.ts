// // /** Core domain types for SecureVault. Kept dependency-free so any layer can import them. */

// // export type FileKind = 'image' | 'video' | 'document' | 'other';

// // /** Non-secret vault record. Never contains plaintext password/PIN or the derived key. */
// // export interface VaultRecord {
// //   id: string;
// //   name: string;
// //   createdAt: number;
// //   updatedAt: number;
// //   /** PBKDF2 salt for the password, base64. */
// //   passwordSalt: string;
// //   /** PBKDF2 salt for the PIN, base64. Present only if PIN unlock is enabled. */
// //   pinSalt?: string;
// //   /** AES-GCM encrypted canary value used to verify a derived key without decrypting real files. */
// //   verification: EncryptedPayloadRecord;
// //   /** Same canary, encrypted with the PIN-derived key. Present only if PIN unlock is enabled. */
// //   pinVerification?: EncryptedPayloadRecord;
// //   pinEnabled: boolean;
// //   autoLockMinutes: number; // 0 = never
// //   lockOnBlur: boolean;
// //   trashRetentionDays: number; // 0 = never auto-purge
// //   theme: 'light' | 'dark' | 'system';
// // }

// // /** Generic shape for anything encrypted with AES-256-GCM. */
// // export interface EncryptedPayloadRecord {
// //   /** Base64 ciphertext (includes GCM auth tag). */
// //   ciphertext: string;
// //   /** Base64 initialization vector (12 bytes). */
// //   iv: string;
// // }

// // export interface FileRecord {
// //   id: string;
// //   vaultId: string;
// //   originalName: string;
// //   mimeType: string;
// //   kind: FileKind;
// //   size: number;
// //   createdAt: number;
// //   updatedAt: number;
// //   albumId?: string;
// //   favorite: boolean;
// //   deleted: boolean;
// //   deletedAt?: number;
// //   /** Base64 IV used to encrypt the file blob (AES-256-GCM). */
// //   iv: string;
// //   thumbnailId?: string;
// //   /** SHA-256 hex digest of the original plaintext file, for integrity verification. */
// //   hash?: string;
// //   width?: number;
// //   height?: number;
// //   durationSeconds?: number;
// // }

// // /** The encrypted binary is stored separately from metadata so metadata queries never touch large blobs. */
// // export interface FileBlobRecord {
// //   id: string; // same id as FileRecord
// //   vaultId: string;
// //   encryptedBlob: Blob;
// // }

// // export interface ThumbnailRecord {
// //   id: string;
// //   fileId: string;
// //   vaultId: string;
// //   encryptedBlob: Blob;
// //   iv: string;
// //   mimeType: string;
// // }

// // export interface AlbumRecord {
// //   id: string;
// //   vaultId: string;
// //   name: string;
// //   createdAt: number;
// //   updatedAt: number;
// // }

// // export interface ShareLinkRecord {
// //   id: string;
// //   vaultId: string;
// //   fileId: string;
// //   token: string;
// //   createdAt: number;
// //   expiresAt?: number;
// //   passwordProtected: boolean;
// //   revoked: boolean;
// // }

// // export interface ScannerDocumentRecord {
// //   id: string;
// //   vaultId: string;
// //   createdAt: number;
// //   pages: number;
// //   encryptedBlob: Blob;
// //   iv: string;
// //   format: 'pdf' | 'jpg' | 'png';
// // }

// // export interface BackupMetadataRecord {
// //   id: string;
// //   vaultId: string;
// //   createdAt: number;
// //   fileCount: number;
// //   sizeBytes: number;
// // }

// // export type SortOrder = 'newest' | 'oldest' | 'name' | 'size' | 'type';
// // export type ViewMode = 'grid' | 'list';


// /** Core domain types for SecureVault. Kept dependency-free so any layer can import them. */

// export type FileKind = 'image' | 'video' | 'document' | 'other';

// /**
//  * Local user account.
//  *
//  * IMPORTANT:
//  * - Never store plaintext password.
//  * - passwordSalt is unique for every user.
//  * - passwordVerifier is only used to verify the password.
//  * - The actual vault encryption key must NEVER be stored here.
//  */
// export interface UserRecord {
//   id: string;

//   /** User's display name */
//   name: string;

//   /** Login using email */
//   email?: string;

//   /** Login using phone */
//   phone?: string;

//   /** Vault belonging to this user */
//   vaultId: string;

//   /**
//    * Random PBKDF2 salt used only for password authentication.
//    * Base64 encoded.
//    */
//   passwordSalt: string;

//   /**
//    * Derived password verifier.
//    * Never store the plaintext password.
//    */
//   passwordVerifier: string;

//   createdAt: number;
//   updatedAt: number;
// }

// /**
//  * Non-secret vault record.
//  *
//  * IMPORTANT:
//  * Never contains:
//  * - plaintext password
//  * - plaintext PIN
//  * - derived encryption key
//  */
// export interface VaultRecord {
//   id: string;

//   /**
//    * IMPORTANT FOR MULTI-USER:
//    * Every vault belongs to exactly one user.
//    */
//   userId: string;

//   name: string;

//   createdAt: number;
//   updatedAt: number;

//   /** PBKDF2 salt for the password, base64. */
//   passwordSalt: string;

//   /** PBKDF2 salt for the PIN, base64. Present only if PIN unlock is enabled. */
//   pinSalt?: string;

//   /** AES-GCM encrypted canary value used to verify a derived key without decrypting real files. */
//   verification: EncryptedPayloadRecord;

//   /** Same canary, encrypted with the PIN-derived key. Present only if PIN unlock is enabled. */
//   pinVerification?: EncryptedPayloadRecord;

//   pinEnabled: boolean;

//   autoLockMinutes: number; // 0 = never

//   lockOnBlur: boolean;

//   trashRetentionDays: number; // 0 = never auto-purge

//   theme: 'light' | 'dark' | 'system';
// }

// /** Generic shape for anything encrypted with AES-256-GCM. */
// export interface EncryptedPayloadRecord {
//   /** Base64 ciphertext (includes GCM auth tag). */
//   ciphertext: string;

//   /** Base64 initialization vector (12 bytes). */
//   iv: string;
// }

// export interface FileRecord {
//   id: string;

//   /**
//    * User who owns this file.
//    * Adding this makes multi-user queries safer and easier.
//    */
//   userId: string;

//   vaultId: string;

//   originalName: string;

//   mimeType: string;

//   kind: FileKind;

//   size: number;

//   createdAt: number;

//   updatedAt: number;

//   albumId?: string;

//   favorite: boolean;

//   deleted: boolean;

//   deletedAt?: number;

//   /** Base64 IV used to encrypt the file blob (AES-256-GCM). */
//   iv: string;

//   thumbnailId?: string;

//   /** SHA-256 hex digest of the original plaintext file, for integrity verification. */
//   hash?: string;

//   width?: number;

//   height?: number;

//   durationSeconds?: number;
// }

// /** The encrypted binary is stored separately from metadata so metadata queries never touch large blobs. */
// export interface FileBlobRecord {
//   id: string;

//   /** User who owns this file */
//   userId: string;

//   vaultId: string;

//   encryptedBlob: Blob;
// }

// export interface ThumbnailRecord {
//   id: string;

//   fileId: string;

//   /** User who owns this thumbnail */
//   userId: string;

//   vaultId: string;

//   encryptedBlob: Blob;

//   iv: string;

//   mimeType: string;

  
// }

// export interface AlbumRecord {
//   id: string;

//   /** User who owns this album */
//   userId: string;

//   vaultId: string;

//   name: string;

//   createdAt: number;

//   updatedAt: number;
// }

// export interface ShareLinkRecord {
//   id: string;

//   /** User who created the share */
//   userId: string;

//   vaultId: string;

//   fileId: string;

//   token: string;

//   createdAt: number;

//   expiresAt?: number;

//   passwordProtected: boolean;

//   revoked: boolean;
// }

// export interface ScannerDocumentRecord {
//   id: string;

//   /** User who owns this document */
//   userId: string;

//   vaultId: string;

//   createdAt: number;

//   pages: number;

//   encryptedBlob: Blob;

//   iv: string;

//   format: 'pdf' | 'jpg' | 'png';
// }

// export interface BackupMetadataRecord {
//   id: string;

//   userId: string;

//   vaultId: string;

//   createdAt: number;

//   fileCount: number;

//   sizeBytes: number;
// }

// export type SortOrder =
//   | 'newest'
//   | 'oldest'
//   | 'name'
//   | 'size'
//   | 'type';

// export type ViewMode =
//   | 'grid'
//   | 'list';



export type FileKind =
  | 'image'
  | 'video'
  | 'document'
  | 'other';


/**
 * Local user account.
 *
 * IMPORTANT:
 * - Never store plaintext password.
 * - passwordSalt is unique for every user.
 * - passwordVerifier is only used to verify the password.
 * - The actual vault encryption key must NEVER be stored here.
 */
export interface UserRecord {
  id: string;

  /** User's display name */
  name: string;

  /** Login using email */
  email?: string;

  /** Login using phone */
  phone?: string;

  /** Vault belonging to this user */
  vaultId: string;

  /**
   * Random PBKDF2 salt used only for password authentication.
   * Base64 encoded.
   */
  passwordSalt: string;

  /**
   * Derived password verifier.
   * Never store the plaintext password.
   */
  passwordVerifier: string;

  /** Account creation timestamp */
  createdAt: number;

  /** Last account update timestamp */
  updatedAt: number;
}


/**
 * Non-secret vault record.
 *
 * IMPORTANT:
 * Never contains:
 * - plaintext password
 * - plaintext PIN
 * - derived encryption key
 */
export interface VaultRecord {
  id: string;

  /**
   * Every vault belongs to exactly one user.
   */
  userId: string;

  name: string;

  /** Vault creation timestamp */
  createdAt: number;

  /** Last vault update timestamp */
  updatedAt: number;

  /** PBKDF2 salt for the password, base64. */
  passwordSalt: string;

  /** PBKDF2 salt for the PIN, base64. */
  pinSalt?: string;

  /**
   * AES-GCM encrypted canary value used to verify
   * a derived password key.
   */
  verification: EncryptedPayloadRecord;

  /**
   * Same canary encrypted with the PIN-derived key.
   * Present only when PIN unlock is enabled.
   */
  pinVerification?: EncryptedPayloadRecord;

  /** Whether PIN unlock is enabled */
  pinEnabled: boolean;

  /** Auto-lock timeout in minutes. 0 = never. */
  autoLockMinutes: number;

  /** Lock vault when browser/window loses focus */
  lockOnBlur: boolean;

  /** Trash retention in days. 0 = never auto-purge. */
  trashRetentionDays: number;

  /** Vault appearance theme */
  theme: 'light' | 'dark' | 'system';
}


/**
 * Generic shape for anything encrypted with AES-256-GCM.
 */
export interface EncryptedPayloadRecord {
  /** Base64 ciphertext including GCM authentication tag. */
  ciphertext: string;

  /** Base64 initialization vector. */
  iv: string;
}


/**
 * File metadata record.
 *
 * The encrypted binary is stored separately
 * in FileBlobRecord.
 */
export interface FileRecord {
  id: string;

  /**
   * User who owns this file.
   */
  userId: string;

  /** Vault containing this file */
  vaultId: string;

  /** Original filename */
  originalName: string;

  /** MIME type */
  mimeType: string;

  /** File category */
  kind: FileKind;

  /** Original file size in bytes */
  size: number;

  /** File creation timestamp */
  createdAt: number;

  /** Last file update timestamp */
  updatedAt: number;

  /** Optional album */
  albumId?: string;

  /** Whether file is marked as favorite */
  favorite: boolean;

  /** Whether file has been moved to trash */
  deleted: boolean;

  /** Timestamp when file was deleted */
  deletedAt?: number;

  /**
   * Base64 IV used to encrypt
   * the file blob with AES-256-GCM.
   */
  iv: string;

  /** ID of encrypted thumbnail */
  thumbnailId?: string;

  /**
   * SHA-256 hex digest of the original
   * plaintext file.
   */
  hash?: string;

  /** Image/video width */
  width?: number;

  /** Image/video height */
  height?: number;

  /** Video duration in seconds */
  durationSeconds?: number;
}


/**
 * Encrypted binary file record.
 *
 * Stored separately from FileRecord so
 * metadata queries do not load large blobs.
 */
export interface FileBlobRecord {
  id: string;

  /** User who owns this file */
  userId: string;

  /** Vault containing this file */
  vaultId: string;

  /** AES-GCM encrypted file data */
  encryptedBlob: Blob;
}


/**
 * Encrypted thumbnail record.
 */
export interface ThumbnailRecord {
  id: string;

  /** File to which this thumbnail belongs */
  fileId: string;

  /** User who owns this thumbnail */
  userId: string;

  /** Vault containing this thumbnail */
  vaultId: string;

  /** Encrypted thumbnail data */
  encryptedBlob: Blob;

  /** AES-GCM initialization vector */
  iv: string;

  /** Thumbnail MIME type */
  mimeType: string;
}


/**
 * Album record.
 */
export interface AlbumRecord {
  id: string;

  /** User who owns this album */
  userId: string;

  /** Vault containing this album */
  vaultId: string;

  /** Album name */
  name: string;

  /** Album creation timestamp */
  createdAt: number;

  /** Last album update timestamp */
  updatedAt: number;
}


/**
 * Share link record.
 */
export interface ShareLinkRecord {
  id: string;

  /** User who created the share */
  userId: string;

  /** Vault containing the shared file */
  vaultId: string;

  /** File being shared */
  fileId: string;

  /** Public/share token */
  token: string;

  /** Creation timestamp */
  createdAt: number;

  /** Optional expiration timestamp */
  expiresAt?: number;

  /** Whether the share requires a password */
  passwordProtected: boolean;

  /** Whether the share has been revoked */
  revoked: boolean;
}


/**
 * Scanner document record.
 */
export interface ScannerDocumentRecord {
  id: string;

  /** User who owns this document */
  userId: string;

  /** Vault containing this document */
  vaultId: string;

  /** Document creation timestamp */
  createdAt: number;

  /** Number of scanned pages */
  pages: number;

  /** Encrypted scanner document */
  encryptedBlob: Blob;

  /** AES-GCM initialization vector */
  iv: string;

  /** Scanner output format */
  format: 'pdf' | 'jpg' | 'png';
}


/**
 * Backup metadata record.
 */
export interface BackupMetadataRecord {
  id: string;

  /** User who owns this backup */
  userId: string;

  /** Vault included in this backup */
  vaultId: string;

  /** Backup creation timestamp */
  createdAt: number;

  /** Number of files in backup */
  fileCount: number;

  /** Total backup size in bytes */
  sizeBytes: number;
}


/**
 * File sorting options.
 */
export type SortOrder =
  | 'newest'
  | 'oldest'
  | 'name'
  | 'size'
  | 'type';


/**
 * Vault file display modes.
 */
export type ViewMode =
  | 'grid'
  | 'list';