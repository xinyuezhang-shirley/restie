/**
 * Web: the browser's own localStorage, wrapped so a full storage never crashes
 * the app. localStorage holds about 5 MB; if a save doesn't fit, it drops the
 * cached copies of photos that are already uploaded (they load from the cloud),
 * then, if it still doesn't fit, every cached photo, and tries again.
 */
const ls = globalThis.localStorage;

function withoutPhotos(value: string, keepPending: boolean): string {
  try {
    const data = JSON.parse(value);
    const st = data?.state;
    if (!st?.photoCache) return value;
    const cache: Record<string, string> = {};
    if (keepPending) for (const [id, uri] of Object.entries(st.photoCache as Record<string, string>)) if (!st.keepsakes?.[id]?.photoPath) cache[id] = uri;
    return JSON.stringify({ ...data, state: { ...st, photoCache: cache } });
  } catch {
    return value;
  }
}

export const storage = {
  getItem: (key: string): string | null => ls.getItem(key),
  removeItem: (key: string): void => ls.removeItem(key),
  setItem: (key: string, value: string): void => {
    for (const v of [value, withoutPhotos(value, true), withoutPhotos(value, false)]) {
      try {
        ls.setItem(key, v);
        return;
      } catch {
        // full: try again with less
      }
    }
    console.warn('[restie] could not save to this browser (storage is full)');
  },
};
