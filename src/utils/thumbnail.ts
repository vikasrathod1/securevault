/**
 * Thumbnails are always a *separate derived* JPEG, generated via canvas purely for fast UI
 * rendering. The original File/Blob passed in here is only ever read, never modified,
 * compressed, or replaced — see fileService, which stores the original bytes verbatim.
 */

const MAX_DIMENSION = 480;
const JPEG_QUALITY = 0.8;

function drawToThumbnailBlob(source: CanvasImageSource, sourceWidth: number, sourceHeight: number): Promise<Blob | null> {
  const scale = Math.min(1, MAX_DIMENSION / Math.max(sourceWidth, sourceHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(sourceWidth * scale));
  canvas.height = Math.max(1, Math.round(sourceHeight * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.resolve(null);
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/jpeg', JPEG_QUALITY));
}

export async function generateImageThumbnail(file: Blob): Promise<{ blob: Blob; width: number; height: number } | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const blob = await drawToThumbnailBlob(bitmap, bitmap.width, bitmap.height);
    const width = bitmap.width;
    const height = bitmap.height;
    bitmap.close();
    return blob ? { blob, width, height } : null;
  } catch {
    return null; // Unsupported format (e.g. some HEIC) — UI falls back to a generic file icon.
  }
}

export async function generateVideoThumbnail(
  file: Blob
): Promise<{ blob: Blob; width: number; height: number; durationSeconds: number } | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.src = url;

    const cleanup = () => URL.revokeObjectURL(url);

    video.onloadedmetadata = () => {
      // Seek a little into the clip so we don't capture a black first frame.
      video.currentTime = Math.min(1, video.duration * 0.1 || 0);
    };

    video.onseeked = async () => {
      const blob = await drawToThumbnailBlob(video, video.videoWidth, video.videoHeight);
      const result = blob
        ? { blob, width: video.videoWidth, height: video.videoHeight, durationSeconds: video.duration }
        : null;
      cleanup();
      resolve(result);
    };

    video.onerror = () => {
      cleanup();
      resolve(null);
    };
  });
}
