/**
 * Getting a photo from the camera (or the photo library) to the keepsake form.
 *
 * On the web a photo arrives as a full-size data: URL (megabytes of text) or a
 * blob: URL (gone after a reload). Passing it in the page's URL, or saving it
 * as-is in localStorage (about 5 MB for everything), crashed the website. So:
 *   - it's handed over in memory, not in the URL
 *   - on the web it's shrunk to at most 1280 px, as a JPEG data URL (a few
 *     hundred KB), which also survives a reload until it's uploaded
 */
import { Platform } from 'react-native';

let pending: string | null = null;

/** Keep the photo for the next screen (the keepsake form). */
export function stashPhoto(uri: string) {
  pending = uri;
}

/** The photo the camera just handed over (null after a reload). */
export function stashedPhoto() {
  return pending;
}

const MAX = 1280;

/** Web: shrink to at most 1280 px and re-encode as JPEG. Native: as is (a file). */
export async function preparePhoto(uri: string): Promise<string> {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return uri;
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = uri;
    });
    const scale = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return uri;
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL('image/jpeg', 0.8);
  } catch {
    return uri;
  }
}
