import {test} from 'node:test';
import assert from 'node:assert/strict';
import {strToU8, zipSync} from 'fflate';
import {BookError, buildBook, chapterAt, htmlToParagraphs, nextPortion, parseEpub, pdfPagesToParagraphs, reachedParagraph, bookProgress, wordsBefore, pagesFor, pagesLabel, WORDS_PER_PAGE, findCoverHref} from '../src/state/books.ts';

const lorem = (n:number,w='woord')=>Array.from({length:n},(_,i)=>`${w}${i}`).join(' ')+'.';
function epub(extra:Record<string,string>={}){
  const opf=`<?xml version="1.0"?><package xmlns="http://www.idpf.org/2007/opf"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>Het Testboek</dc:title><dc:creator>A. Schrijver</dc:creator></metadata>
  <manifest><item id="cover" href="cover.xhtml" media-type="application/xhtml+xml"/><item href="Text/h%201.xhtml" id="h1" media-type="application/xhtml+xml"/><item id="h2" href="Text/h2.xhtml" media-type="application/xhtml+xml"/><item id="img" href="img/a.jpg" media-type="image/jpeg"/></manifest>
  <spine><itemref idref="cover"/><itemref idref="h1"/><itemref idref="h2"/></spine></package>`;
  return zipSync({'mimetype':strToU8('application/epub+zip'),'META-INF/container.xml':strToU8('<container><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'),
    'OEBPS/content.opf':strToU8(opf),'OEBPS/cover.xhtml':strToU8('<html><body><img src="a.jpg"/><p>Omslag</p></body></html>'),
    'OEBPS/Text/h 1.xhtml':strToU8(`<html><head><title>x</title><style>p{}</style></head><body><h1>Een begin</h1><p>${lorem(40)}</p><p>Caf&eacute; &amp; zo&hellip; <i>schuin</i><br/>regel</p></body></html>`),
    'OEBPS/Text/h2.xhtml':strToU8(`<html><body><h2>Het vervolg</h2><p>${lorem(30,'vervolg')}</p></body></html>`),...Object.fromEntries(Object.entries(extra).map(([k,v])=>[k,strToU8(v)]))});
}
test('EPUB: spine order, metadata, chapter titles, entities, cover skipped',()=>{
  const b=parseEpub(epub());
  assert.equal(b.title,'Het Testboek');assert.equal(b.author,'A. Schrijver');
  assert.deepEqual(b.chapters.map(c=>c.title),['Een begin','Het vervolg']);
  assert.equal(b.chapters[0].paragraphs[0],'Een begin');
  assert.equal(b.chapters[0].paragraphs[2],'Café & zo… schuin regel');
});
test('EPUB with DRM or garbage is refused with a clear message',()=>{
  assert.throws(()=>parseEpub(epub({'META-INF/encryption.xml':'<encryption><EncryptedData><CipherData><CipherReference URI="OEBPS/Text/h2.xhtml"/></CipherData></EncryptedData></encryption>'})),/DRM/);
  assert.doesNotThrow(()=>parseEpub(epub({'META-INF/encryption.xml':'<encryption><EncryptedData><CipherReference URI="fonts/a.otf"/></EncryptedData></encryption>'})));
  assert.throws(()=>parseEpub(new Uint8Array([1,2,3])),BookError);
});
test('HTML to paragraphs strips scripts and keeps block structure',()=>{
  assert.deepEqual(htmlToParagraphs('<script>x()</script><div>Een</div><div>Twee <b>drie</b></div>'),['Een','Twee drie']);
});
test('PDF: headers, page numbers and hyphenation are handled',()=>{
  const body=(n:number)=>[`Boektitel`,`Dit is de eerste regel van pagina ${n} en hij loopt door tot het einde van de regel`,`en hier gaat de zin verder met een afge-`,`broken woord dat weer heel moet worden gemaakt.`,`Nieuwe alinea met een korte regel.`,`${n}`];
  const {paragraphs,pageStart}=pdfPagesToParagraphs([1,2,3,4,5].map(body));
  assert.ok(!paragraphs.some(p=>/Boektitel/.test(p)),'header removed');
  assert.ok(paragraphs[0].includes('afgebroken woord'),paragraphs[0]);
  assert.ok(!paragraphs.some(p=>/^\d+$/.test(p)));
  assert.equal(pageStart.length,5);
});
test('portions follow paragraphs and progress is tracked',()=>{
  const {meta,content}=buildBook(parseEpub(epub()),'epub','b1');
  assert.equal(meta.chapters.length,2);assert.equal(meta.paragraphs,content.paragraphs.length);
  const p=nextPortion(content,0,20);
  assert.equal(p.from,0);assert.ok(p.to>=2);
  assert.deepEqual(reachedParagraph(p,1000,true).para,p.to);
  assert.equal(reachedParagraph(p,1,false).para,0);assert.equal(reachedParagraph(p,2,false).para,1); // the 2-word title paragraph is fully read
  assert.equal(chapterAt(meta,meta.chapters[1].para+1)?.title,'Het vervolg');
  assert.equal(bookProgress({...meta,position:meta.paragraphs}),1);
  assert.equal(wordsBefore(content,1),2);
});
test('PDF: large-font lines become headings and chapter markers',()=>{
  const body='Dit is gewone tekst die over de hele breedte van de pagina loopt en netjes doorgaat';
  const {paragraphs,headings}=pdfPagesToParagraphs([[{text:'Hoofdstuk een',size:20},{text:'met een lange titel',size:20},{text:body,size:10},{text:'en hier eindigt de alinea.',size:10}],[{text:'Tweede hoofdstuk',size:20},{text:body,size:10},{text:'nog meer tekst.',size:10}]]);
  assert.deepEqual(headings.map(h=>h.title),['Hoofdstuk een met een lange titel','Tweede hoofdstuk']);
  assert.equal(paragraphs[headings[1].para],'Tweede hoofdstuk');
  assert.ok(paragraphs[1].startsWith('Dit is gewone tekst'));
});

test('EPUB: a zip bomb is refused with a clear message instead of freezing the app',()=>{
  const huge=new Uint8Array(21*1024*1024); // comprimeert tot een paar kB, maar is uitgepakt te groot
  const bomb=zipSync({'mimetype':strToU8('application/epub+zip'),'META-INF/container.xml':strToU8('<container><rootfiles><rootfile full-path="OEBPS/content.opf"/></rootfiles></container>'),'OEBPS/Text/bom.xhtml':huge});
  assert.ok(bomb.length<200_000);
  assert.throws(()=>parseEpub(bomb),/uitgepakt te groot/);
});

test('bladzijden: e-book met een gewone boekbladzijde, PDF met de eigen pagina\'s', () => {
  assert.equal(pagesFor({words: 55000}, WORDS_PER_PAGE * 4), 4);
  assert.equal(pagesFor(undefined, 550), 2);
  // Een PDF van 100 pagina's met 40.000 woorden: 400 woorden per pagina.
  assert.equal(pagesFor({words: 40000, pages: 100}, 1200), 3);
  assert.equal(pagesLabel(0.3), 'minder dan een bladzijde');
  assert.equal(pagesLabel(1.2), 'ongeveer 1 bladzijde');
  assert.equal(pagesLabel(4.4), 'ongeveer 4 bladzijden');
  assert.equal(pagesLabel(1234.4), 'ongeveer 1.234 bladzijden');
});

test('bladzijden: het aantal PDF-pagina\'s komt in de boekgegevens', () => {
  const {meta} = buildBook({title: 'T', author: '', pages: 12, chapters: [{title: 'Een', paragraphs: ['Een twee drie vier vijf.']}]}, 'pdf', 'x');
  assert.equal(meta.pages, 12);
  const epub = buildBook({title: 'T', author: '', chapters: [{title: 'Een', paragraphs: ['Een twee drie vier vijf.']}]}, 'epub', 'y');
  assert.equal(epub.meta.pages, undefined);
});

test('omslag: de juiste afbeelding uit de OPF', () => {
  const item = (id: string, href: string, type = 'image/jpeg', props = '') => `<item id="${id}" href="${href}" media-type="${type}"${props ? ` properties="${props}"` : ''}/>`;
  // EPUB 3: properties="cover-image" wint.
  assert.deepEqual(findCoverHref(`<manifest>${item('a', 'img/a.jpg')}${item('c', 'img/omslag.png', 'image/png', 'cover-image')}</manifest>`), {href: 'img/omslag.png', type: 'image/png'});
  // EPUB 2: <meta name="cover" content="id">.
  assert.deepEqual(findCoverHref(`<metadata><meta content="pic7" name="cover"/></metadata><manifest>${item('a', 'img/a.jpg')}${item('pic7', 'img/7.jpg')}</manifest>`), {href: 'img/7.jpg', type: 'image/jpeg'});
  // Anders op naam; een xhtml-omslagpagina telt niet.
  assert.deepEqual(findCoverHref(`<manifest>${item('cover', 'cover.xhtml', 'application/xhtml+xml')}${item('x', 'images/Cover.jpeg')}</manifest>`), {href: 'images/Cover.jpeg', type: 'image/jpeg'});
  assert.equal(findCoverHref(`<manifest>${item('a', 'img/a.jpg')}</manifest>`), null);
});

test('omslag: alleen het omslagplaatje wordt uitgepakt, met een grens', () => {
  const opf = `<package><metadata><dc:title>Met omslag</dc:title><meta name="cover" content="c"/></metadata><manifest><item id="h" href="h.xhtml" media-type="application/xhtml+xml"/><item id="c" href="img/c.jpg" media-type="image/jpeg"/><item id="o" href="img/ander.jpg" media-type="image/jpeg"/></manifest><spine><itemref idref="h"/></spine></package>`;
  const file = zipSync({'mimetype': strToU8('application/epub+zip'), 'META-INF/container.xml': strToU8('<container><rootfiles><rootfile full-path="OEBPS/content.opf"/></rootfiles></container>'),
    'OEBPS/content.opf': strToU8(opf), 'OEBPS/h.xhtml': strToU8(`<html><body><p>${'woord '.repeat(60)}</p></body></html>`), 'OEBPS/img/c.jpg': new Uint8Array([1, 2, 3]), 'OEBPS/img/ander.jpg': new Uint8Array([9])});
  const b = parseEpub(file);
  assert.ok(b.cover && 'bytes' in b.cover);
  assert.deepEqual([...(b.cover as {bytes: Uint8Array}).bytes], [1, 2, 3]);
  assert.equal(parseEpub(epub()).cover, undefined, 'een niet-bestaande omslag geeft geen fout');
});
