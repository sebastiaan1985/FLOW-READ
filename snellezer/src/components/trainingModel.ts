/** The next unfinished exercise, regardless of completion order or duplicates. */
export function nextDailyStep(plan: readonly {id:string}[], sessions: readonly {exerciseId:string;dailyId?:string}[], day:string) {
  const completed=new Set(sessions.filter(s=>s.dailyId===day).map(s=>s.exerciseId));
  if(completed.has('recall'))completed.add('relax');
  const next=plan.findIndex(exercise=>!completed.has(exercise.id));
  return next<0?plan.length:next;
}

/** Keep the highlighted recognition letter close to the first third of a word. */
export function recognitionIndex(word:string) {
  const letters=Array.from(word);
  const first=letters.findIndex(letter=>/\p{L}|\p{N}/u.test(letter));
  if(first<0)return 0;
  const length=letters.filter(letter=>/\p{L}|\p{N}/u.test(letter)).length;
  return Math.min(letters.length-1,first+(length<=1?0:length<=5?1:length<=9?2:length<=13?3:4));
}

export function normalizeSearchWord(word:string) {
  return word.replace(/[^\p{L}\p{N}]/gu,'').toLocaleLowerCase('nl');
}

/** Two equal columns form one line; each beat lights exactly one fixation. */
export function fixationWindow(words:readonly string[],cursor:number,groupSize:number) {
  const rowStart=Math.floor(cursor/(groupSize*2))*groupSize*2;
  return {rowStart,active:Math.floor((cursor-rowStart)/groupSize),groups:[words.slice(rowStart,rowStart+groupSize),words.slice(rowStart+groupSize,rowStart+groupSize*2)]};
}

// Woorden die meestal een nieuw zinsdeel beginnen, en woorden die niet aan het eind van een groep horen.
const PHRASE_START = new Set(['in','op','aan','met','voor','naar','van','bij','uit','over','onder','door','tot','om','zonder','tegen','na','sinds','tijdens','achter','naast','tussen','langs','rond','vanaf','volgens','en','maar','of','want','dus','omdat','dat','die','als','wanneer','terwijl','hoewel','zodat','toen','waar','wie','wat','doordat','zodra','nadat','voordat','totdat']);
const NEEDS_HEAD = new Set(['de','het','een','deze','dit','die','dat','zijn','haar','hun','mijn','je','jouw','ons','onze','uw','elk','elke','ieder','iedere','geen','veel','weinig','zo','te','heel','erg','zeer','in','op','aan','met','voor','naar','van','bij','uit','over','onder','door','tot','om','en','of','maar']);
const CONJUNCTION = new Set(['en','maar','of','want','dus','omdat','terwijl','hoewel','zodat','doordat','zodra','nadat','voordat','totdat']);
const bare = (w: string) => w.toLowerCase().replace(/[^\p{L}]/gu, '');

/**
 * Hoeveel woorden de woordgroep telt die bij `cursor` begint. We knippen bij zinsdelen in plaats van per vast aantal:
 * na een leesteken, en vóór een voorzetsel of voegwoord. Een groep eindigt niet op een lidwoord of voorzetsel,
 * zodat "de oude man | liep langzaam | naar de haven" bij elkaar blijft. `target` is het gewenste aantal woorden;
 * een groep is hooguit twee woorden langer, en alleen om een zinsdeel af te maken.
 */
export function phraseLength(words: readonly string[], cursor: number, target: number) {
  const max = Math.max(1, target) + 1, left = words.length - cursor;
  if (left <= 0) return 0;
  let n = 1;
  while (n < Math.min(max + 1, left)) {
    const prev = words[cursor + n - 1], next = bare(words[cursor + n]);
    if (/[.,;:!?)]$/.test(prev)) break;
    // Een lidwoord of voorzetsel, of een bijvoeglijk naamwoord na een lidwoord (een oude ...), wacht op zijn zelfstandig naamwoord.
    const dangling = NEEDS_HEAD.has(bare(prev)) || (n >= 2 && /e$/.test(bare(prev)) && NEEDS_HEAD.has(bare(words[cursor + n - 2])));
    if (n >= max && !dangling) break;
    if (!dangling && (n >= 2 || CONJUNCTION.has(next)) && PHRASE_START.has(next)) break;
    if (n >= target && !dangling) break;
    n++;
  }
  return n;
}

/** Woordnummers waar een nieuwe alinea begint, uit tekst met lege regels tussen alinea's. */
export function paragraphBreaks(text: string): number[] {
  const breaks: number[] = [];
  let at = 0;
  for (const p of text.split(/\n\s*\n/)) {
    const n = p.trim().split(/\s+/).filter(Boolean).length;
    if (!n) continue;
    if (at > 0) breaks.push(at);
    at += n;
  }
  return breaks;
}

/** Een korte regel zonder slotteken is een kop (hoofdstuktitel), geen zin. */
export function looksLikeHeading(words: readonly string[]): boolean {
  return words.length > 0 && words.length <= 12 && !/[.!?:;,"”’»)…]$/.test(words[words.length - 1]);
}

export type FlowPage = {from: number; to: number; paragraphs: {from: number; to: number; heading: boolean}[]};

/**
 * Deelt een tekst op in bladzijden voor Rustig ritme. We schatten per woord hoeveel tekens er op een regel passen
 * en rekenen de ruimte tussen alinea's mee, zodat een bladzijde het scherm vult maar niet overloopt.
 * Een kop blijft bij de alinea erna: hij komt nooit als laatste regel onderaan een bladzijde.
 */
export function flowPages(words: readonly string[], breaks: readonly number[], fit: {charsPerLine: number; lines: number; gapLines: number}): FlowPage[] {
  const starts = [0, ...breaks.filter(b => b > 0 && b < words.length)].filter((b, i, a) => i === 0 || b > a[i - 1]);
  const paras = starts.map((from, i) => {const to = starts[i + 1] ?? words.length; return {from, to, heading: looksLikeHeading(words.slice(from, to))};}).filter(p => p.to > p.from);
  const pages: FlowPage[] = [];
  let page: FlowPage = {from: 0, to: 0, paragraphs: []};
  let used = 0;
  const flush = () => {if (page.paragraphs.length) {pages.push(page);} page = {from: page.to, to: page.to, paragraphs: []}; used = 0;};
  for (let pi = 0; pi < paras.length; pi++) {
    const para = paras[pi];
    // Een kop onderaan zonder ruimte voor ten minste twee regels erna: dan liever naar de volgende bladzijde.
    if (para.heading && page.paragraphs.length && used + 1 + fit.gapLines + 2 > fit.lines) flush();
    let from = para.from, lineChars = 0, lines = 1;
    for (let i = para.from; i < para.to; i++) {
      const len = Math.min(words[i].length, fit.charsPerLine);
      if (lineChars > 0 && lineChars + 1 + len > fit.charsPerLine) {lines++; lineChars = len;} else lineChars += (lineChars ? 1 : 0) + len;
      if (used + lines > fit.lines) {
        // De bladzijde is vol: het stuk tot hier gaat mee, de rest van de alinea begint op de volgende.
        if (i > from) {page.paragraphs.push({from, to: i, heading: para.heading}); page.to = i;}
        flush();
        page.from = page.to = i; from = i; lines = 1; lineChars = len;
      }
    }
    page.paragraphs.push({from, to: para.to, heading: para.heading});
    page.to = para.to;
    used += lines + fit.gapLines;
  }
  if (page.paragraphs.length) pages.push(page);
  return pages.length ? pages : [{from: 0, to: words.length, paragraphs: [{from: 0, to: words.length, heading: false}]}];
}
