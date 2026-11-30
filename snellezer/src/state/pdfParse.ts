import {BookError, pdfPagesToParagraphs, type ParsedBook, type PdfLine} from './books';

/* Tekst uit een PDF halen met pdf.js. Gedeeld door de webversie (pdfWeb.ts) en de app (PdfExtractor.tsx). */

type TextItem = {str: string; hasEOL?: boolean; transform: number[]; height?: number};

/** Regels per pagina, op basis van de verticale positie van de tekststukjes, met de grootste lettergrootte per regel. */
function linesOf(items: TextItem[]): PdfLine[] {
  const lines: PdfLine[] = [];
  let current = '', size = 0, lastY: number | null = null;
  const push = () => { if (current.trim()) lines.push({text: current, size}); current = ''; size = 0; };
  for (const item of items) {
    const y = Math.round(item.transform?.[5] ?? 0);
    if (lastY !== null && Math.abs(y - lastY) > 2) push();
    current += item.str;
    if (item.str.trim()) size = Math.max(size, item.height || Math.abs(item.transform?.[3] ?? 0));
    lastY = y;
    if (item.hasEOL) { push(); lastY = null; }
  }
  push();
  return lines;
}

/** De eerste pagina als klein JPEG-plaatje, als omslag. Alleen waar een canvas is (browser en de webview in de app). */
async function renderCover(page: any): Promise<string | null> {
  try {
    if (typeof document === 'undefined') return null;
    const base = page.getViewport({scale: 1});
    const viewport = page.getViewport({scale: 360 / base.width});
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width); canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({canvas, canvasContext: ctx, viewport}).promise;
    const url = canvas.toDataURL('image/jpeg', 0.8);
    return url.length < 400000 ? url : null;
  } catch { return null; }
}

export async function readPdf(pdfjs: any, bytes: Uint8Array, fileName: string, onProgress?: (page: number, pages: number) => void, cMapUrl?: string): Promise<ParsedBook> {
  let pdf: any;
  try {
    pdf = await pdfjs.getDocument({data: bytes, enableXfa: false, disableFontFace: true, isEvalSupported: false, ...(cMapUrl ? {cMapUrl, cMapPacked: true} : {})}).promise;
  } catch (e: any) {
    if (e?.name === 'PasswordException') throw new BookError('Deze PDF is beveiligd met een wachtwoord.');
    throw new BookError('Deze PDF kon niet worden geopend.');
  }
  const pages: PdfLine[][] = [];
  let cover: string | null = null;
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const text = await page.getTextContent();
    pages.push(linesOf(text.items as TextItem[]));
    if (i === 1) cover = await renderCover(page);
    page.cleanup?.();
    onProgress?.(i, pdf.numPages);
  }
  const {paragraphs, pageStart, headings} = pdfPagesToParagraphs(pages);
  const words = paragraphs.join(' ').split(/\s+/).filter(Boolean).length;
  if (words < 50) throw new BookError('In deze PDF staat geen leesbare tekst. Waarschijnlijk bestaat hij uit gescande afbeeldingen; die kunnen we (nog) niet lezen.');
  // Hoofdstukken uit de inhoudsopgave van de PDF, anders één hoofdstuk per tien pagina's.
  const marks: {title: string; para: number}[] = [];
  try {
    const outline = await pdf.getOutline();
    for (const entry of outline ?? []) {
      let dest = entry.dest;
      if (typeof dest === 'string') dest = await pdf.getDestination(dest);
      if (!Array.isArray(dest) || !dest[0]) continue;
      const index = await pdf.getPageIndex(dest[0]);
      marks.push({title: String(entry.title || '').trim().slice(0, 120) || `Pagina ${index + 1}`, para: pageStart[index] ?? 0});
    }
  } catch {}
  // Geen inhoudsopgave? Dan de koppen in grote letters, en anders één hoofdstuk per tien pagina's.
  if (!marks.length && headings.length >= 2 && headings.length <= 400) marks.push(...headings);
  if (!marks.length) for (let p = 0; p < pageStart.length; p += 10) marks.push({title: `Pagina ${p + 1}–${Math.min(p + 10, pageStart.length)}`, para: pageStart[p]});
  marks.sort((a, b) => a.para - b.para);
  const unique = marks.filter((m, i) => i === 0 || m.para > marks[i - 1].para);
  if (unique[0]?.para !== 0) unique.unshift({title: 'Begin', para: 0});
  const chapters = unique.map((m, i) => ({title: m.title, paragraphs: paragraphs.slice(m.para, unique[i + 1]?.para ?? paragraphs.length)}));
  let title = fileName.replace(/\.pdf$/i, ''), author = '';
  try {
    const info = (await pdf.getMetadata())?.info ?? {};
    if (typeof info.Title === 'string' && info.Title.trim().length > 2) title = info.Title.trim();
    if (typeof info.Author === 'string') author = info.Author.trim();
  } catch {}
  await pdf.destroy?.();
  return {title, author, chapters, pages: pageStart.length, ...(cover ? {cover: {dataUrl: cover}} : {})};
}
