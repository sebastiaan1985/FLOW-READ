import {File, Paths} from 'expo-file-system';
import {manipulateAsync, SaveFormat} from 'expo-image-manipulator';
import type {RawCover} from './books';

/** Breedte van een bewaarde omslag: scherp genoeg voor de boekenkast, klein genoeg om snel te laden (ongeveer 20–40 kB). */
export const COVER_WIDTH = 320;

/** Maakt van de omslag uit het bestand een klein JPEG-plaatje als data-adres. In de app via expo-image-manipulator. */
export async function makeCover(raw: RawCover | undefined): Promise<string | null> {
  if (!raw) return null;
  if ('dataUrl' in raw) return raw.dataUrl.startsWith('data:image/') ? raw.dataUrl : null;
  const ext = /png/i.test(raw.type) ? 'png' : /gif/i.test(raw.type) ? 'gif' : /webp/i.test(raw.type) ? 'webp' : 'jpg';
  const tmp = new File(Paths.cache, `omslag-${Date.now()}.${ext}`);
  try {
    tmp.create();
    tmp.write(raw.bytes);
    const out = await manipulateAsync(tmp.uri, [{resize: {width: COVER_WIDTH}}], {compress: 0.8, format: SaveFormat.JPEG, base64: true});
    return out.base64 ? `data:image/jpeg;base64,${out.base64}` : null;
  } catch {
    return null;
  } finally {
    try { if (tmp.exists) tmp.delete(); } catch {}
  }
}
