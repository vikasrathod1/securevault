import { db } from './database';
import type { FileRecord, FileBlobRecord, ThumbnailRecord } from '../types';

export const fileRepository = {
  async listActive(vaultId: string): Promise<FileRecord[]> {
    const all = await db.files.where('vaultId').equals(vaultId).toArray();
    return all.filter((f) => !f.deleted);
  },

  async listTrashed(vaultId: string): Promise<FileRecord[]> {
    const all = await db.files.where('vaultId').equals(vaultId).toArray();
    return all.filter((f) => f.deleted);
  },

  async getById(id: string): Promise<FileRecord | undefined> {
    return db.files.get(id);
  },

  async create(record: FileRecord, blob: FileBlobRecord, thumbnail?: ThumbnailRecord): Promise<void> {
    await db.transaction('rw', db.files, db.fileBlobs, db.thumbnails, async () => {
      await db.files.add(record);
      await db.fileBlobs.add(blob);
      if (thumbnail) await db.thumbnails.add(thumbnail);
    });
  },

  async getBlob(id: string): Promise<FileBlobRecord | undefined> {
    return db.fileBlobs.get(id);
  },

  async getThumbnail(fileId: string): Promise<ThumbnailRecord | undefined> {
    return db.thumbnails.where('fileId').equals(fileId).first();
  },

  async update(id: string, changes: Partial<FileRecord>): Promise<void> {
    await db.files.update(id, { ...changes, updatedAt: Date.now() });
  },

  async softDelete(id: string): Promise<void> {
    await db.files.update(id, { deleted: true, deletedAt: Date.now(), updatedAt: Date.now() });
  },

  async restore(id: string): Promise<void> {
    await db.files.update(id, { deleted: false, deletedAt: undefined, updatedAt: Date.now() });
  },

  async permanentlyDelete(id: string): Promise<void> {
    await db.transaction('rw', db.files, db.fileBlobs, db.thumbnails, async () => {
      const thumb = await db.thumbnails.where('fileId').equals(id).first();
      if (thumb) await db.thumbnails.delete(thumb.id);
      await db.fileBlobs.delete(id);
      await db.files.delete(id);
    });
  },

  async totalSize(vaultId: string): Promise<number> {
    const files = await this.listActive(vaultId);
    return files.reduce((sum, f) => sum + f.size, 0);
  },
};
