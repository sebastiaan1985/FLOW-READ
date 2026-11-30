import React, {useState} from 'react';
import {Pressable, View, useWindowDimensions} from 'react-native';
import {Button, Card, Icon, Pill, ProgressBar, Row, Screen, SectionHeading, T} from '../components/UI';
import {Illustration} from '../components/Illustration';
import {colors, ui, themed} from '../design';
import {useApp, dailyLesson} from '../state/AppProvider';
import {bookProgress, pagesFor, type BookMeta} from '../state/books';
import {bookModeFor} from '../state/rules';
import {useBookImport} from '../state/useBookImport';
import {READING_MODES} from './LibraryEditor';
import type {AppActions} from '../types';

const pages = (meta: BookMeta, words: number) => Math.max(1, Math.round(pagesFor(meta, words)));

/**
 * Mijn boeken: snellezen in je eigen e-books en PDF's. Een eigen plek in de app, omdat dit is waar
 * de technieken uit de lessen echt gaan tellen: in een boek dat je zelf wilt lezen.
 */
export function BooksScreen({actions}: {actions: AppActions}) {
  const {state} = useApp();
  const wide = useWindowDimensions().width >= 760;
  const [error, setError] = useState('');
  const books = useBookImport({onDone: id => actions.onBook(id), onError: setError});
  const sorted = [...state.books].sort((a, b) => (b.lastReadAt ?? b.addedAt).localeCompare(a.lastReadAt ?? a.addedAt));
  const current = sorted.find(b => b.position < b.paragraphs);
  const others = sorted.filter(b => b !== current);
  const finished = state.books.filter(b => b.position >= b.paragraphs).length;
  const pagesRead = Math.round(state.books.reduce((n, b) => n + pagesFor(b, b.readWords), 0));
  const lesson = dailyLesson(state).lesson;
  const mode = bookModeFor(lesson);
  const modeTitle = READING_MODES.find(m => m.id === mode)?.title ?? 'Woordgroepen';
  const add = () => {setError(''); books.pick();};
  // Heb je al een boek, dan is de kop op de telefoon korter: dan staat je boek meteen in beeld.
  const compact = !!current && !wide;

  return <Screen style={{maxWidth: 900}}>{books.element}
    <View style={[s.hero, {flexDirection: wide ? 'row' : 'column'}]}>
      <View style={{flex: 1, gap: 12}}>
        <Pill label="JOUW EIGEN BOEKEN" background={ui.welcomePill} color={ui.forestInk}/>
        <T variant="display" style={{fontSize: wide ? 44 : compact ? 26 : 32, lineHeight: wide ? 50 : compact ? 32 : 38}}>Lees je eigen boeken sneller.</T>
        {!compact && <T color={ui.muted} style={{maxWidth: 440}}>Zet een e-book of PDF in de app en pas de techniek van vandaag toe op een boek dat je echt wilt lezen. Een paar minuten per keer, met een bladwijzer die onthoudt waar je was.</T>}
        <Button title={state.books.length ? 'Nog een boek toevoegen' : 'Boek of PDF toevoegen'} icon="plus" secondary={compact} onPress={add} disabled={!!books.status} style={{alignSelf: wide ? 'flex-start' : 'stretch', marginTop: 6}}/>
      </View>
      {wide && <Illustration name="begrip" size={220} style={{alignSelf: 'center'}}/>}
    </View>
    {!!books.status && <View style={s.note} accessibilityLiveRegion="polite"><Row><Icon name="book" color={colors.accent} size={18}/><T variant="caption" style={{flex: 1}}>{books.status}</T></Row></View>}
    {!!error && <Card style={[s.note, {backgroundColor: colors.tintSun}]}><T variant="caption" accessibilityRole="alert">{error}</T></Card>}

    {current && <>
      <SectionHeading title="Verder lezen"/>
      <Card style={s.current} onPress={() => actions.onBook(current.id, mode)} accessibilityLabel={`Lees verder in ${current.title}`}>
        <Row style={{alignItems: 'flex-start'}}>
          <View style={s.cover}><Icon name="book" color="#143E35" size={26}/></View>
          <View style={{flex: 1, gap: 4}}>
            <T variant="heading" style={{fontSize: 22}} color={ui.onForest} numberOfLines={2}>{current.title}</T>
            {!!current.author && <T color={ui.onForestMuted} numberOfLines={1}>{current.author}</T>}
          </View>
        </Row>
        <ProgressBar value={bookProgress(current)}/>
        <T color={ui.onForestMuted} style={{fontSize: 14}}>{current.readWords > 0 ? `Bladzijde ${pages(current, current.readWords).toLocaleString('nl-NL')} van ${pages(current, current.words).toLocaleString('nl-NL')} · ${Math.round(bookProgress(current) * 100)}% gelezen` : `${pages(current, current.words).toLocaleString('nl-NL')} bladzijden · nog niet begonnen`}</T>
        <View style={s.cta}><T variant="label" color={colors.ink}>Lees verder met {modeTitle.toLocaleLowerCase('nl')}</T><Icon name="arrow" color={colors.ink} size={18}/></View>
        <T color={ui.onForestDim} style={{fontSize: 12, textAlign: 'center'}}>De leesvorm past bij je les van vandaag. Je kunt hem bij je boek ook zelf kiezen.</T>
      </Card>
    </>}

    {state.books.length > 0 && <Row style={{gap: 12}}>
      <Stat value={state.books.length} label={state.books.length === 1 ? 'boek' : 'boeken'}/>
      <Stat value={pagesRead} label="bladzijden gelezen"/>
      <Stat value={finished} label="uitgelezen"/>
    </Row>}

    {others.length > 0 && <>
      <SectionHeading title="Op je plank"/>
      {others.map(book => {const done = book.position >= book.paragraphs; return <Card key={book.id} onPress={() => actions.onBook(book.id)} accessibilityLabel={`Open ${book.title}`} style={{gap: 12}}>
        <Row><View style={s.smallCover}><Icon name={done ? 'check' : 'book'} color={colors.accent} size={20}/></View><View style={{flex: 1, gap: 3}}><T variant="label" numberOfLines={2}>{book.title}</T><T variant="caption">{[book.author, book.format === 'pdf' ? 'PDF' : 'E-book', `${pages(book, book.words).toLocaleString('nl-NL')} blz.`].filter(Boolean).join(' · ')}</T></View><T variant="label" color={colors.accent}>{done ? 'Uit' : `${Math.round(bookProgress(book) * 100)}%`}</T></Row>
        <ProgressBar value={bookProgress(book)}/>
      </Card>;})}
    </>}

    <SectionHeading title="Zo werkt het"/>
    <View style={{flexDirection: wide ? 'row' : 'column', gap: 14}}>
      <Step n={1} title="Voeg een boek toe" text="Een e-book (EPUB) of PDF. De tekst wordt op je eigen apparaat uitgelezen en gaat nergens naartoe."/>
      <Step n={2} title="Kies hoe je leest" text="Rustig ritme, woordgroepen, vooruit lezen en meer. Dezelfde technieken als in je lessen."/>
      <Step n={3} title="Lees een paar minuten" text="Je kiest zelf hoe lang. De bladwijzer schuift mee, ook als je eerder stopt."/>
    </View>
    <Card style={{gap: 8, backgroundColor: ui.cream, borderWidth: 0}}>
      <Row><Icon name="info" color={colors.accent} size={18}/><T variant="label" style={{flex: 1}}>Goed om te weten</T></Row>
      <T variant="caption">E-books met kopieerbeveiliging (DRM) en gescande PDF's (alleen afbeeldingen) kunnen niet worden gelezen. Gratis e-books zonder beveiliging vind je bijvoorbeeld bij de DBNL en Project Gutenberg. Bestanden tot 60 MB; in de app PDF's tot 30 MB.</T>
    </Card>
    <Pressable accessibilityRole="button" onPress={actions.onLibrary} style={{minHeight: 44, justifyContent: 'center', alignItems: 'center'}}><T variant="label" color={colors.accent} style={{fontSize: 14}}>Liever een artikel of eigen tekst? Naar je bibliotheek  →</T></Pressable>
  </Screen>;
}

function Stat({value, label}: {value: number; label: string}) {
  return <View style={s.stat}><T variant="stat" style={{fontSize: 26}}>{value.toLocaleString('nl-NL')}</T><T variant="caption" style={{fontSize: 12, textAlign: 'center'}}>{label}</T></View>;
}

function Step({n, title, text}: {n: number; title: string; text: string}) {
  return <Card style={{flex: 1, gap: 8}}><View style={s.stepNo}><T variant="label" color={colors.accent}>{n}</T></View><T variant="label">{title}</T><T variant="caption">{text}</T></Card>;
}

const s = themed(() => ({
  hero: {backgroundColor: ui.cream, borderRadius: 30, padding: 24, gap: 18, overflow: 'hidden'},
  note: {backgroundColor: ui.forestSoft, borderWidth: 0, padding: 14, borderRadius: 18},
  current: {backgroundColor: ui.forest, borderWidth: 0, gap: 14, padding: 24},
  cover: {width: 54, height: 72, borderRadius: 10, backgroundColor: '#FFE7A8', alignItems: 'center', justifyContent: 'center'},
  smallCover: {width: 42, height: 42, borderRadius: 21, backgroundColor: ui.forestSoft, alignItems: 'center', justifyContent: 'center'},
  cta: {backgroundColor: colors.bg, borderRadius: 999, minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 20},
  stat: {flex: 1, backgroundColor: colors.surface, borderRadius: 20, paddingVertical: 16, paddingHorizontal: 8, alignItems: 'center', gap: 4},
  stepNo: {width: 34, height: 34, borderRadius: 17, backgroundColor: ui.forestSoft, alignItems: 'center', justifyContent: 'center'},
}));
