/**
 * Lapisan Akses Gambar (Media Layer)
 * ---------------------------------------------------------------------------
 * Mendukung 4 sumber gambar secara otomatis tanpa mengubah komponen tampilan:
 * 1. Link Google Drive (hasil upload Google Form / share link Google Drive)
 *    -> otomatis dikonversi ke direct image URL (lh3.googleusercontent.com)
 * 2. URL penuh (https://... atau ImageKit URL langsung dari Google Sheets)
 * 3. ImageKit CDN (jika NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT diisi)
 * 4. File lokal di folder `public/images/` (saat lokal tanpa credential)
 */

export type MediaMode = "local" | "imagekit";

export interface ImageTransformOptions {
  width?: number;
  quality?: number;
}

export function getMediaMode(): MediaMode {
  const endpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT?.trim();
  return endpoint ? "imagekit" : "local";
}

function extractGoogleDriveId(url: string): string | null {
  // Format 1: https://drive.google.com/file/d/<ID>/view...
  const fileMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch?.[1]) return fileMatch[1];

  // Format 2: https://drive.google.com/open?id=<ID> atau uc?id=<ID>
  const idMatch = url.match(/drive\.google\.com\/(?:open|uc)\?[^#]*\bid=([a-zA-Z0-9_-]+)/);
  if (idMatch?.[1]) return idMatch[1];

  return null;
}

export function resolveImageUrl(
  imagePath?: string | null,
  options?: ImageTransformOptions
): string {
  if (!imagePath || !imagePath.trim()) {
    return "";
  }

  const trimmed = imagePath.trim();

  // 1. Jika berupa link Google Drive (misal dari Google Form), konversi ke direct image URL
  const driveId = extractGoogleDriveId(trimmed);
  if (driveId) {
    const width = options?.width ?? 1200;
    return `https://lh3.googleusercontent.com/d/${driveId}=w${width}`;
  }

  // 2. Jika sudah berupa URL lengkap (http/https) atau data URI, gunakan apa adanya.
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }

  const cleanFileName = trimmed.replace(/^\/+/, "").replace(/^images\//, "");
  const endpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT?.trim();

  // 3. Jika ImageKit endpoint aktif, arahkan ke ImageKit CDN
  if (endpoint) {
    const cleanEndpoint = endpoint.replace(/\/+$/, "");
    const transforms: string[] = [];
    if (options?.width) transforms.push(`w-${options.width}`);
    if (options?.quality) transforms.push(`q-${options.quality}`);
    const query = transforms.length > 0 ? `?tr=${transforms.join(",")}` : "";
    return `${cleanEndpoint}/${cleanFileName}${query}`;
  }

  // 4. Mode lokal: baca dari public/images/
  return `/images/${cleanFileName}`;
}

/**
 * Lapisan Akses Audio / Lagu Custom
 * Mendukung:
 * 1. Link Google Drive (otomatis dikonversi ke direct download stream)
 * 2. URL audio langsung (https://...mp3 / .m4a / .wav / ImageKit)
 * 3. File lokal di `public/audio/` (contoh: "contoh-instrumental.wav")
 */
export function resolveAudioUrl(audioPath?: string | null): string {
  if (!audioPath || !audioPath.trim()) {
    return "";
  }

  const trimmed = audioPath.trim();

  const driveId = extractGoogleDriveId(trimmed);
  if (driveId) {
    return `https://drive.google.com/uc?export=download&id=${driveId}`;
  }

  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }

  const cleanFileName = trimmed.replace(/^\/+/, "").replace(/^audio\//, "");
  return `/audio/${cleanFileName}`;
}
