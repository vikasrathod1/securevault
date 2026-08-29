import { newId } from '../db/database';
// import { fileRepository } from '../db/fileRepository';
import { encryptBlob, decryptBlob } from '../crypto/encryption';
import { sha256HexOfBlob } from '../crypto/hashing';
// import { detectFileKind } from '../utils/fileKind';
// import { generateImageThumbnail, generateVideoThumbnail } from '../utils/thumbnail';
import type { FileRecord, FileBlobRecord, ThumbnailRecord } from '../types';
import { detectFileKind } from '../utils/fileKind';
import { fileRepository } from '../db/fileRepository';
import { generateImageThumbnail, generateVideoThumbnail } from '../utils/thumbnail';

export interface UploadProgressEvent {
  fileName: string;
  status: 'hashing' | 'encrypting' | 'thumbnailing' | 'saving' | 'done' | 'error';
  error?: string;
}

export interface UploadOptions {
  vaultId: string;
  key: CryptoKey;
  albumId?: string;
  onProgress?: (event: UploadProgressEvent) => void;
}

/** Max individual file size we'll accept — large enough for full-resolution photos/video, guards against accidental huge uploads. */
export const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024 * 1024; // 4 GB

export const fileService = {
  /**
   * Encrypts and stores a File exactly as uploaded — no resizing, compression, or
   * transcoding of the original bytes. A separate, smaller thumbnail is generated
   * only for UI display and never substitutes for the original.
   */
  async uploadFile(file: File, options: UploadOptions): Promise<FileRecord> {
    const { vaultId, key, albumId, onProgress } = options;

    if (file.size > MAX_FILE_SIZE_BYTES) {
      onProgress?.({ fileName: file.name, status: 'error', error: 'File exceeds the 4 GB size limit.' });
      throw new Error('File too large');
    }

    const kind = detectFileKind(file.type);
    const id = newId();

    try {
      onProgress?.({ fileName: file.name, status: 'hashing' });
      const hash = await sha256HexOfBlob(file);

      onProgress?.({ fileName: file.name, status: 'encrypting' });
      // file.arrayBuffer() / encryptBlob reads the original bytes verbatim — nothing is re-encoded.
      const { blob: encryptedBlob, iv } = await encryptBlob(key, file);

      let dimensions: { width?: number; height?: number; durationSeconds?: number } = {};
      let thumbnailRecord: ThumbnailRecord | undefined;

      onProgress?.({ fileName: file.name, status: 'thumbnailing' });
      if (kind === 'image') {
        const thumb = await generateImageThumbnail(file);
        if (thumb) {
          dimensions = { width: thumb.width, height: thumb.height };
          const encryptedThumb = await encryptBlob(key, thumb.blob);
          thumbnailRecord = {
            id: newId(),
            fileId: id,
            vaultId,
            encryptedBlob: encryptedThumb.blob,
            iv: encryptedThumb.iv,
            mimeType: 'image/jpeg',
          };
        }
      } else if (kind === 'video') {
        const thumb = await generateVideoThumbnail(file);
        if (thumb) {
          dimensions = { width: thumb.width, height: thumb.height, durationSeconds: thumb.durationSeconds };
          const encryptedThumb = await encryptBlob(key, thumb.blob);
          thumbnailRecord = {
            id: newId(),
            fileId: id,
            vaultId,
            encryptedBlob: encryptedThumb.blob,
            iv: encryptedThumb.iv,
            mimeType: 'image/jpeg',
          };
        }
      }

      onProgress?.({ fileName: file.name, status: 'saving' });
      const now = Date.now();
      const record: FileRecord = {
        id,
        vaultId,
        originalName: file.name,
        mimeType: file.type || 'application/octet-stream',
        kind,
        size: file.size,
        createdAt: now,
        updatedAt: now,
        albumId,
        favorite: false,
        deleted: false,
        iv,
        thumbnailId: thumbnailRecord?.id,
        hash,
        ...dimensions,
      };
      const blobRecord: FileBlobRecord = { id, vaultId, encryptedBlob };

      await fileRepository.create(record, blobRecord, thumbnailRecord);
      onProgress?.({ fileName: file.name, status: 'done' });
      return record;
    } catch (err) {
      onProgress?.({ fileName: file.name, status: 'error', error: err instanceof Error ? err.message : 'Upload failed' });
      throw err;
    }
  },

  async uploadMany(files: File[], options: UploadOptions): Promise<FileRecord[]> {
    const results: FileRecord[] = [];
    for (const file of files) {
      try {
        results.push(await this.uploadFile(file, options));
      } catch {
        // Individual failures are reported via onProgress; continue with the rest of the batch.
      }
    }
    return results;
  },

  /** Decrypts a stored file back to a Blob with its exact original mimeType and bytes. */
  async decryptFile(fileRecord: FileRecord, key: CryptoKey): Promise<Blob> {
    const blobRecord = await fileRepository.getBlob(fileRecord.id);
    if (!blobRecord) throw new Error('File data not found.');
    return decryptBlob(key, blobRecord.encryptedBlob, fileRecord.iv, fileRecord.mimeType);
  },

  async decryptThumbnail(fileRecord: FileRecord, key: CryptoKey): Promise<Blob | null> {
    if (!fileRecord.thumbnailId) return null;
    const thumb = await fileRepository.getThumbnail(fileRecord.id);
    if (!thumb) return null;
    return decryptBlob(key, thumb.encryptedBlob, thumb.iv, thumb.mimeType);
  },

  /**
   * Decrypts and triggers a browser download of the exact original file — same bytes,
   * same filename, same size as what was uploaded. Optionally verifies SHA-256 integrity.
   */
  async downloadOriginal(fileRecord: FileRecord, key: CryptoKey, verifyIntegrity = false): Promise<void> {
    const blob = await this.decryptFile(fileRecord, key);

    if (verifyIntegrity && fileRecord.hash) {
      const hash = await sha256HexOfBlob(blob);
      if (hash !== fileRecord.hash) {
        throw new Error('Integrity check failed: decrypted file does not match the original hash.');
      }
    }

    const url = URL.createObjectURL(blob);
    try {
      const a = document.createElement('a');
      a.href = url;
      a.download = fileRecord.originalName;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } finally {
      URL.revokeObjectURL(url);
    }
  },

  async toggleFavorite(id: string, favorite: boolean): Promise<void> {
    await fileRepository.update(id, { favorite });
  },

  async moveToAlbum(id: string, albumId: string | undefined): Promise<void> {
    await fileRepository.update(id, { albumId });
  },

  async softDelete(id: string): Promise<void> {
    await fileRepository.softDelete(id);
  },

  async restore(id: string): Promise<void> {
    await fileRepository.restore(id);
  },

  async permanentlyDelete(id: string): Promise<void> {
    await fileRepository.permanentlyDelete(id);
  },

  async rename(id: string, newName: string): Promise<void> {
    await fileRepository.update(id, { originalName: newName });
  },
};
