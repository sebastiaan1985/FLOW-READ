import {useRef, useState} from 'react';
import {Platform} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import {File} from 'expo-file-system';
import {useApp, createId} from './AppProvider';
import {BookError, buildBook, MAX_BOOK_BYTES, parseEpub} from './books';
import {saveBookContent, saveBookCover} from './bookStore';
import {makeCover} from './cover';
import {parsePdf} from './pdfWeb';
import {MAX_NATIVE_PDF_BYTES, useNativePdf} from './pdfNative';

export type BookKind = 'epub' | 'pdf';

/** Herkent een e-book of PDF aan de bestandsnaam of het type. */
export function bookKindOf(asset: {name: string; mimeType?: string | null}): BookKind | null {
  if (/\.epub$/i.test(asset.name) || asset.mimeType === 'application/epub+zip') return 'epub';
  if (/\.pdf$/i.test(asset.name) || asset.mimeType === 'application/pdf') return 'pdf';
  return null;
}

/**
 * Een e-book of PDF importeren: tekst eruit halen (op het apparaat), als boek bewaren en daarna `onDone` met het nieuwe id.
 * Zet `element` in het scherm: in de app leest een onzichtbare webview de PDF uit.
 */
export function useBookImport({onDone, onError}: {onDone: (id: string) => void; onError: (message: string) => void}) {
  const {addBook} = useApp();
  const nativePdf = useNativePdf();
  const [status, setStatus] = useState('');
  const busy = useRef(false);

  const importAsset = async (asset: DocumentPicker.DocumentPickerAsset, kind: BookKind) => {
    if ((asset.size || 0) > MAX_BOOK_BYTES) { onError('Kies een bestand kleiner dan 60 MB.'); return; }
    try {
      setStatus(kind === 'pdf' ? 'PDF openen…' : 'E-book openen…');
      const progress = (page: number, pages: number) => setStatus(`Pagina ${page} van ${pages} lezen…`);
      let parsed;
      if (kind === 'pdf' && Platform.OS !== 'web') {
        if ((asset.size || 0) > MAX_NATIVE_PDF_BYTES) { setStatus(''); onError('In de app lezen we PDF’s tot 30 MB. Grotere bestanden kun je in de webversie openen.'); return; }
        parsed = await nativePdf.parse(await new File(asset.uri).base64(), asset.name, progress);
      } else {
        const bytes = Platform.OS === 'web' && asset.file ? new Uint8Array(await asset.file.arrayBuffer()) : await new File(asset.uri).bytes();
        // Even ademruimte geven, zodat de melding in beeld komt voor het zware werk begint.
        await new Promise(r => setTimeout(r, 30));
        parsed = kind === 'epub' ? parseEpub(bytes) : await parsePdf(bytes, asset.name, progress);
      }
      const {meta, content} = buildBook(parsed, kind, createId());
      setStatus('Bewaren…');
      await saveBookContent(meta.id, content);
      const cover = await makeCover(parsed.cover).catch(() => null);
      if (cover) await saveBookCover(meta.id, cover).catch(() => {});
      addBook(meta);
      setStatus('');
      onDone(meta.id);
    } catch (e) {
      setStatus('');
      onError(e instanceof BookError ? e.message : 'Dit bestand kon niet worden gelezen. Probeer een ander e-book of een andere PDF.');
    }
  };

  /** Bestandskiezer voor alleen e-books en PDF's. */
  const pick = async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const result = await DocumentPicker.getDocumentAsync({type: Platform.OS === 'web' ? ['application/pdf', 'application/epub+zip', '.epub', '.pdf'] : ['application/pdf', 'application/epub+zip'], copyToCacheDirectory: true});
      if (result.canceled) return;
      const asset = result.assets[0];
      const kind = bookKindOf(asset);
      if (!kind) { onError('Kies een e-book (EPUB) of een PDF.'); return; }
      await importAsset(asset, kind);
    } catch {
      onError('Het bestand kon niet worden geopend.');
    } finally { busy.current = false; }
  };

  return {element: nativePdf.element, status, importAsset, pick};
}
