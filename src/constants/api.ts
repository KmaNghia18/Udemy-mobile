export const SERVER_URL = 'http://192.168.1.11:3000';
export const API_URL = `${SERVER_URL}/api/v1`; // Android emulator → localhost
export const SOCKET_URL = SERVER_URL; // Socket.IO runs on same server
// Đổi thành IP thật khi test trên thiết bị: e.g. http://192.168.1.x:3000

/**
 * Convert relative asset path (e.g. `/assets/courses/.../thumbnail.webp`)
 * to full URL (e.g. `http://192.168.1.11:3000/assets/courses/.../thumbnail.webp`).
 * Returns null/undefined unchanged. Already-absolute URLs pass through.
 */
// Files that always reuse the same name and need auto cache-busting
const CACHE_BUST_PATTERNS = ['avatar.webp', 'thumbnail.webp', 'icon.webp'];
// Round to 30-second window to bust cache quickly after updates
const getCacheBuster = () => Math.floor(Date.now() / (30 * 1000));

export function getAssetUrl(path: string | null | undefined, updatedAt?: string): string | null {
  if (!path) return null;

  let url: string;
  if (path.startsWith('http://') || path.startsWith('https://')) {
    url = path;
  } else {
    url = `${SERVER_URL}${path.startsWith('/') ? '' : '/'}${path}`;
  }

  // Explicit updatedAt always wins
  if (updatedAt) return `${url}?t=${new Date(updatedAt).getTime()}`;

  // Auto cache-bust for known same-name files
  if (CACHE_BUST_PATTERNS.some(p => path.endsWith(p))) {
    return `${url}?t=${getCacheBuster()}`;
  }

  return url;
}
