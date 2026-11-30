import type {RawCover} from './books';

export const COVER_WIDTH = 320;

/** In de browser: de afbeelding op een canvas verkleinen tot een klein JPEG-plaatje. */
export async function makeCover(raw: RawCover | undefined): Promise<string | null> {
  if (!raw) return null;
  if ('dataUrl' in raw) return raw.dataUrl.startsWith('data:image/') ? raw.dataUrl : null;
  const url = URL.createObjectURL(new Blob([raw.bytes as BlobPart], {type: raw.type || 'image/jpeg'}));
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => { img.onload = () => resolve(); img.onerror = () => reject(new Error('omslag')); img.src = url; });
    if (!img.naturalWidth || !img.naturalHeight) return null;
    const scale = Math.min(1, COVER_WIDTH / img.naturalWidth);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * scale); canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.8);
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
