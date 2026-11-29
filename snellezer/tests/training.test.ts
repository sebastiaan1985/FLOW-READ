import test from 'node:test';
import assert from 'node:assert/strict';
import {fixationWindow,flowPages,nextDailyStep,normalizeSearchWord,paragraphBreaks,phraseLength,recognitionIndex} from '../src/components/trainingModel.ts';

test('daily resume skips completed IDs and ignores duplicates or unrelated sessions',()=>{
  const plan=[{id:'chunks'},{id:'reading'},{id:'eye'}];
  const sessions=[{exerciseId:'reading',dailyId:'today'},{exerciseId:'reading',dailyId:'today'},{exerciseId:'other',dailyId:'today'},{exerciseId:'chunks',dailyId:'yesterday'}];
  assert.equal(nextDailyStep(plan,sessions,'today'),0);
  sessions.push({exerciseId:'chunks',dailyId:'today'});
  assert.equal(nextDailyStep(plan,sessions,'today'),2);
  sessions.push({exerciseId:'eye',dailyId:'today'});
  assert.equal(nextDailyStep(plan,sessions,'today'),3);
});
test('fixation moves between two columns before advancing to the next row',()=>{
  const words='een twee drie vier vijf zes zeven acht negen'.split(' ');
  assert.deepEqual(fixationWindow(words,0,3),{rowStart:0,active:0,groups:[['een','twee','drie'],['vier','vijf','zes']]});
  assert.equal(fixationWindow(words,3,3).active,1);
  assert.deepEqual(fixationWindow(words,6,3),{rowStart:6,active:0,groups:[['zeven','acht','negen'],[]]});
});
test('search recognizes case and punctuation, recognition anchor skips opening quotes',()=>{
  assert.equal(normalizeSearchWord('“Regen!”'),'regen');
  assert.equal(recognitionIndex('“regen”'),2);
  assert.equal(recognitionIndex('snellezen'),2);
  assert.equal(recognitionIndex('a'),0);
});
test('word groups follow phrases instead of a fixed count',()=>{
  const split=(text:string,target:number)=>{const w=text.split(' ');const out:string[]=[];for(let c=0;c<w.length;){const n=phraseLength(w,c,target);out.push(w.slice(c,c+n).join(' '));c+=n;}return out;};
  assert.deepEqual(split('De oude man liep langzaam naar de haven.',3),['De oude man','liep langzaam','naar de haven.']);
  assert.deepEqual(split('Het regent, dus we blijven binnen.',3),['Het regent,','dus we blijven','binnen.']);
  for(const g of split('Ze keek naar de zee en dacht aan de reis van haar leven, lang geleden.',3)){assert.ok(!/\b(de|het|een|naar|aan|van)$/i.test(g),g);assert.ok(g.split(' ').length<=5,g);}
  assert.deepEqual(split('Op het plein staat een oude telefooncel.',3),['Op het plein','staat een oude telefooncel.']);
  assert.deepEqual(split('Iedereen mag een boek meenemen en er een terugzetten.',3),['Iedereen mag een boek','meenemen','en er een terugzetten.']);
  const w='een twee drie vier vijf zes'.split(' ');let total=0;for(let c=0;c<w.length;c+=phraseLength(w,c,2))total++;assert.ok(total>=2);
});

test('Rustig ritme: alinea-grenzen en koppen blijven bewaard', () => {
  const text = 'Hoofdstuk een\n\nDit is de eerste zin. En nog een zin.\n\nTweede alinea hier.';
  const words = text.trim().split(/\s+/);
  const breaks = paragraphBreaks(text);
  assert.deepEqual(breaks, [2, 11]);
  const pages = flowPages(words, breaks, {charsPerLine: 40, lines: 20, gapLines: 0.4});
  assert.equal(pages.length, 1);
  assert.deepEqual(pages[0].paragraphs.map(p => [p.from, p.to, p.heading]), [[0, 2, true], [2, 11, false], [11, 14, false]]);
});

test('Rustig ritme: bladzijden lopen naadloos door en vullen de ruimte', () => {
  const para = Array.from({length: 60}, (_, i) => `woord${i % 7}`).join(' ');
  const text = Array.from({length: 6}, () => para).join('\n\n');
  const words = text.trim().split(/\s+/);
  const fit = {charsPerLine: 30, lines: 12, gapLines: 0.4};
  const pages = flowPages(words, paragraphBreaks(text), fit);
  assert.ok(pages.length > 1);
  assert.equal(pages[0].from, 0);
  assert.equal(pages[pages.length - 1].to, words.length);
  for (let i = 1; i < pages.length; i++) assert.equal(pages[i].from, pages[i - 1].to);
  // Een volle bladzijde gebruikt bijna alle regels: ongeveer 4 woorden van 6 tekens per regel.
  assert.ok(pages[0].to - pages[0].from >= 4 * 10, `te weinig woorden op een bladzijde: ${pages[0].to - pages[0].from}`);
});

test('Rustig ritme: een kop komt niet los onderaan een bladzijde', () => {
  const body = Array.from({length: 38}, () => 'woordje').join(' ');
  const text = `${body}\n\nHoofdstuk twee\n\n${body}`;
  const words = text.trim().split(/\s+/);
  const pages = flowPages(words, paragraphBreaks(text), {charsPerLine: 32, lines: 11, gapLines: 0.4});
  const headingPage = pages.find(p => p.paragraphs.some(x => x.heading))!;
  assert.equal(headingPage.paragraphs[0].heading, true);
});
