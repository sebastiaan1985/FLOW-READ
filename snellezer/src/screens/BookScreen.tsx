import React, {useEffect, useMemo, useState} from 'react';
import {ActivityIndicator, Pressable, StyleSheet, View} from 'react-native';
import {BackHeader, Button, Card, Choice, Icon, Pill, ProgressBar, Row, Screen, SectionHeading, Slider, T} from '../components/UI';
import {colors, ui,themed} from '../design';
import {useApp} from '../state/AppProvider';
import {bookProgress, chapterAt, nextPortion, pagesFor, pagesLabel, wordsBefore, type BookContent} from '../state/books';
import {loadBookContent} from '../state/bookStore';
import {READING_MODES} from './LibraryEditor';
import {BookCover, forgetCover} from '../components/BookCover';
import {SettingToggle} from './LibraryScreens';
import type {AppActions} from '../types';

function timeLeft(words: number, wpm: number) {
  const minutes = words / Math.max(60, wpm);
  if (minutes < 60) return `${Math.max(1, Math.round(minutes))} min`;
  return `${(Math.round(minutes / 6) / 10).toLocaleString('nl-NL')} uur`;
}

/** Een boek of PDF lezen in porties, met een bladwijzer die na elke sessie opschuift. */
export function BookScreen({bookId, initialMode, actions, onBack}: {bookId: string; initialMode?: string; actions: AppActions; onBack: () => void}) {
  const {state, setBookPosition, deleteBook, updatePrefs} = useApp();
  const meta = state.books.find(b => b.id === bookId);
  const [content, setContent] = useState<BookContent | null | undefined>(undefined);
  const [mode, setMode] = useState<string>(initialMode ?? 'chunks');
  // De leestijd van de vorige keer staat weer klaar.
  const minutes = state.prefs.readMinutes;
  const setMinutes = (m: number) => updatePrefs({readMinutes: m});
  const [confirm, setConfirm] = useState(false);
  const [showChapters, setShowChapters] = useState(false);
  useEffect(() => { loadBookContent(bookId).then(setContent); }, [bookId]);
  const portion = useMemo(() => content && meta && meta.position < meta.paragraphs ? nextPortion(content, meta.position, state.targetWpm * minutes) : null, [content, meta?.position, minutes, state.targetWpm]);

  if (!meta) return <Screen style={{maxWidth: 760}}><BackHeader title="Jouw boek" onBack={onBack}/><T>Dit boek staat niet meer in je bibliotheek.</T></Screen>;
  const progress = bookProgress(meta);
  const chapter = chapterAt(meta, Math.min(meta.position, meta.paragraphs - 1));
  const left = Math.max(0, meta.words - meta.readWords);
  const finished = meta.position >= meta.paragraphs;
  const start = () => {
    if (!portion) return;
    const where = chapterAt(meta, portion.from);
    actions.onStart({
      exerciseId: mode,
      text: {id: `${meta.id}@${portion.from}`, title: where && where.title !== meta.title ? `${meta.title} · ${where.title}` : meta.title, text: portion.text, createdAt: new Date().toISOString()},
      book: {id: meta.id, from: portion.from, ends: portion.ends, startWords: meta.readWords},
    });
  };

  const portionWords = portion?.ends[portion.ends.length - 1] ?? 0;
  const duration = Math.max(1, Math.ceil(portionWords / Math.max(1, state.targetWpm)));
  const footer = content && !finished && portion ? <Button title={`Lees verder · ± ${duration} min`} icon="play" onPress={start}/> : undefined;
  return <Screen style={{maxWidth: 760}} footer={footer}>
    <BackHeader title="Jouw boek" onBack={onBack}/>
    <Row style={{alignItems: 'flex-end', gap: 18}}>
      <BookCover id={meta.id} title={meta.title} author={meta.author} width={96}/>
      <View style={{flex: 1, gap: 8}}>
        <Row style={{flexWrap: 'wrap'}}><Pill label={meta.format === 'pdf' ? 'PDF' : 'E-BOOK'} icon="book"/>{finished && <Pill label="UITGELEZEN" icon="check"/>}</Row>
        <T variant="title" style={{fontSize: 26, lineHeight: 32}} numberOfLines={4}>{meta.title}</T>
        {!!meta.author && <T color={ui.muted}>{meta.author}</T>}
      </View>
    </Row>
    <Card style={{gap: 12, backgroundColor: ui.forestSoft, borderWidth: 0}}>
      <Row style={{justifyContent: 'space-between'}}><T variant="label">{Math.round(progress * 100)}% gelezen</T><T variant="caption">{meta.words.toLocaleString('nl-NL')} woorden · {Math.max(1, Math.round(pagesFor(meta, meta.words))).toLocaleString('nl-NL')} blz.</T></Row>
      <ProgressBar value={progress}/>
      {!finished && meta.readWords > 0 && <T variant="caption">Je bent ongeveer op bladzijde {Math.max(1, Math.round(pagesFor(meta, meta.readWords))).toLocaleString('nl-NL')} van {Math.max(1, Math.round(pagesFor(meta, meta.words))).toLocaleString('nl-NL')}{meta.pages ? '' : ' (gerekend met een gewone boekbladzijde)'}.</T>}
      <T variant="caption">{finished ? 'Je hebt dit boek helemaal gelezen.' : `${chapter ? chapter.title + ' · ' : ''}nog ongeveer ${timeLeft(left, state.targetWpm)} op jouw oefentempo`}</T>
    </Card>

    {content === undefined ? <Card style={{alignItems: 'center', padding: 30}}><ActivityIndicator color={colors.accent}/></Card>
    : content === null ? <Card style={{gap: 10}}><T variant="label">De tekst van dit boek is niet meer op dit apparaat.</T><T variant="caption">Dat gebeurt als de browsergegevens zijn gewist. Importeer het bestand opnieuw via je bibliotheek.</T></Card>
    : finished ? <Card style={{gap: 12}}><T variant="heading" style={{fontSize: 22}}>Uitgelezen.</T><T color={ui.muted}>Mooi werk. Wil je het nog eens lezen, bijvoorbeeld in een andere leesvorm?</T><Button title="Opnieuw beginnen" secondary icon="refresh" onPress={() => setBookPosition(meta.id, 0, 0)}/></Card>
    : <Card style={{gap: 18}}>
      <SectionHeading title="Verder lezen"/>
      <Choice label="Leesvorm" value={mode} options={READING_MODES.map(m => ({value: m.id, label: m.title}))} onChange={setMode}/>
      <Slider label="Hoe lang wil je lezen?" value={minutes} min={1} max={100} step={1} unit={minutes === 1 ? 'minuut' : 'minuten'} onChange={setMinutes} hint={left < state.targetWpm * minutes ? 'Je leest in deze sessie tot het einde van je boek.' : 'We ronden af op een hele alinea.'}/>
      {portion && <View style={s.preview}><T variant="caption">Je begint bij</T><T numberOfLines={3} style={{fontSize: 15, lineHeight: 23}}>{content.paragraphs[portion.from]}</T><T variant="caption">{portion.ends[portion.ends.length - 1].toLocaleString('nl-NL')} woorden in deze sessie, {pagesLabel(pagesFor(meta, portion.ends[portion.ends.length - 1]))}</T></View>}
      <SettingToggle title="Af en toe checken of ik er nog bij ben" description={state.prefs.bookChecks?'Om de paar minuten een korte vraag. Zet uit als je gewoon lekker wilt doorlezen.':'Uit: je leest zonder onderbreking door.'} value={state.prefs.bookChecks} onChange={bookChecks => updatePrefs({bookChecks})}/>
      <T variant="caption">Na het afronden ga je verder bij de eerste ongelezen alinea. Bij automatisch lezen kun je ook kiezen voor ‘Eerder afronden’.</T>
    </Card>}

    {content && meta.chapters.length > 1 && <Card style={{gap: 8}}>
      <Pressable accessibilityRole="button" accessibilityState={{expanded: showChapters}} onPress={() => setShowChapters(!showChapters)} style={{flexDirection: 'row', alignItems: 'center', minHeight: 44}}>
        <T variant="heading" style={{fontSize: 21, flex: 1}}>Hoofdstukken · {meta.chapters.length}</T><Icon name={showChapters ? 'minus' : 'plus'} size={18} color={ui.dim}/>
      </Pressable>
      {showChapters && meta.chapters.map((c, i) => {
        const current = chapter?.para === c.para && !finished;
        return <Pressable key={i} accessibilityRole="button" accessibilityLabel={`Ga naar ${c.title}`} onPress={() => setBookPosition(meta.id, c.para, wordsBefore(content, c.para))} style={[s.chapter, current && {backgroundColor: ui.forestSoft}]}>
          <Icon name={c.para < meta.position && !current ? 'check' : current ? 'bookmark' : 'chevron'} size={16} color={colors.accent}/>
          <T style={{flex: 1, fontSize: 15}} numberOfLines={2}>{c.title}</T>
        </Pressable>;
      })}
    </Card>}

    <Card style={{gap: 12}}>
      {confirm ? <><T variant="label">Dit boek en je bladwijzer verwijderen?</T><Row><Button title="Bewaren" onPress={() => setConfirm(false)} style={{flex: 1}}/><Button title="Verwijderen" secondary onPress={() => { deleteBook(meta.id); forgetCover(meta.id); onBack(); }} style={{flex: 1}}/></Row></>
      : <Button title="Boek verwijderen" secondary icon="trash" onPress={() => setConfirm(true)}/>}
      <T variant="caption">Je boek staat alleen op dit apparaat en wordt nergens naartoe gestuurd.</T>
    </Card>
  </Screen>;
}

const s = themed(()=>({
  preview: {padding: 16, gap: 8, borderRadius: 18, backgroundColor: ui.subtle},
  chapter: {flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14, minHeight: 44},
}));
