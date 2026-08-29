# SecureVault

A private, client-side encrypted photo & video vault. 100% frontend — no backend, no server, no account.

> **Build status:** Foundation + Upload/Storage stages complete (see below). This is being built incrementally in stages; photo/video viewers, albums, trash, search, sharing, QR/barcode/document scanning, and backup/restore are not implemented yet.

## What's working right now

- ✅ Vite + React 19 + TypeScript project, structured for scale
- ✅ Mantine UI with a custom "steel & brass vault" design system (`src/theme.ts`)
- ✅ IndexedDB schema via Dexie (`src/db/database.ts`) — `vaults`, `files`, `fileBlobs`, `albums`, `thumbnails`, `shareLinks`, `scannerDocuments`, `backupMetadata`
- ✅ Web Crypto AES-256-GCM encryption helpers (`src/crypto/encryption.ts`) for blobs and strings
- ✅ PBKDF2 key derivation (250,000 iterations, SHA-256) from password/PIN + random salt, producing a **non-extractable** `CryptoKey` (`src/crypto/keyDerivation.ts`)
- ✅ SHA-256 hashing helper for future file-integrity verification (`src/crypto/hashing.ts`)
- ✅ Vault creation flow: name, password (with live strength/requirement checks), optional PIN, no-recovery acknowledgment
- ✅ Vault unlock flow: password or PIN, generic "Unable to unlock vault" error (never reveals which factor was wrong or whether a vault exists)
- ✅ Session key held **only in memory** via Zustand (`src/stores/authStore.ts`) — never written to localStorage/IndexedDB
- ✅ Auto-lock on inactivity (configurable minutes, default 5) and optional lock-on-blur (`src/hooks/useAutoLock.ts`)
- ✅ Route guards: `RequireVault` (redirects to vault creation if none exists) and `VaultUnlockedRoute` (redirects to `/lock` if the session key isn't present)
- ✅ Landing page, Create Vault page, Unlock/Lock screen, Dashboard with live IndexedDB stats (`useLiveQuery`)
- ✅ `npm run build` and `tsc --noEmit` both pass clean

### Stage 2 — Upload & original-quality storage

- ✅ `fileRepository` — metadata (`files`) kept separate from encrypted binaries (`fileBlobs`) and thumbnails, so listing/sorting never touches large blobs
- ✅ `fileService.uploadFile` — reads the original `File` bytes verbatim (`file.arrayBuffer()`), computes a SHA-256 hash **before** encryption, encrypts with a fresh AES-GCM IV, and stores the encrypted binary unmodified. No canvas re-encoding, no resize, no transcode of the original.
- ✅ Thumbnails (`utils/thumbnail.ts`) are generated as a **separate derived JPEG only** — for images via `createImageBitmap` + canvas downscale, for videos by seeking a `<video>` element to ~10% and capturing a frame. If generation fails (e.g. unsupported HEIC in that browser), the UI falls back to a generic icon; the original is never touched.
- ✅ `fileService.downloadOriginal` decrypts and downloads with the original filename, with an optional SHA-256 integrity check against the hash captured at upload time
- ✅ Upload page: drag-and-drop + click-to-browse (`@mantine/dropzone`), per-file progress (hashing → encrypting → thumbnailing → saving), error handling per file
- ✅ My Vault page: live grid (`useLiveQuery`) of encrypted files, on-demand thumbnail decryption with proper `URL.revokeObjectURL` cleanup, favorite toggle, move-to-trash (soft delete), download original, open-in-new-tab preview
- ✅ Navigation wired into the app shell (Dashboard / My Vault / Upload)

## Tech stack

React 19 · Vite · TypeScript · React Router · Mantine UI · Zustand · Dexie.js (IndexedDB) · Web Crypto API

## Getting started

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build to dist/
npm run preview   # preview the production build
```

## Architecture

```
src/
  components/   Reusable UI (VaultDial signature component, etc.)
  pages/        Route-level screens
  layouts/      AuthLayout (public/auth) and AppLayout (unlocked vault shell)
  routes/       Route guards (RequireVault, VaultUnlockedRoute)
  services/     Business logic (vaultService today; file/album/share/backup services land in later stages)
  db/           Dexie database + repositories
  crypto/       Key derivation, AES-GCM encryption, SHA-256 hashing
  hooks/        useAutoLock, more to come
  stores/       Zustand stores (authStore holds the in-memory session key; uiStore holds theme)
  utils/        Validation helpers
  types/        Shared domain types
```

## Security model (current scope)

- Files/text are encrypted with **AES-256-GCM**. Every encryption call generates a fresh random 12-byte IV — IVs are never reused with the same key.
- The password/PIN is never used directly as a key. It is stretched via **PBKDF2-SHA256 (250,000 iterations)** with a random per-vault salt into a non-extractable `CryptoKey`.
- No plaintext password or PIN, and no derived key, is ever written to disk. The key exists only in memory for the unlocked session and is discarded on lock, tab close, or reload.
- Unlock failures return a single generic message so the app never reveals whether a vault exists or which factor (password vs. PIN) was incorrect.
- Auto-lock clears the in-memory key after a configurable period of inactivity (default 5 minutes; options for 1/5/15/30 minutes or Never).

## Known limitation (by design)

This is a frontend-only application. IndexedDB is scoped to this browser profile on this device — clearing site data removes the vault. There is intentionally no password recovery and no server-side backup. Users are warned about this during vault creation. Export/import backup and private sharing (with an explicit "large files need cloud/server transfer" limitation notice) are planned for a later stage, exactly as scoped.

## Roadmap (next stages)

1. ~~Upload system + original-quality encrypted file storage~~ ✅ done
2. Dedicated photo viewer (zoom/rotate/next-prev) / video player (native `<video>`, unsupported-format fallback)
3. Albums, favorites page, recently-deleted/trash with restore + permanent delete
4. Search/filter/sort (metadata-only, no bulk decryption)
5. QR generator/scanner, barcode scanner, document scanner
6. Private sharing (URL-based small payloads + encrypted export/import, explicit large-file limitation notice)
7. Backup & restore, storage management
8. Security/appearance/vault settings, change password/PIN
9. Responsive polish, accessibility pass, tests (including hash-match upload/download verification)
