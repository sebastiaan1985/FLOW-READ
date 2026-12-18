import React, {useState} from 'react';
import {Pressable, View, useWindowDimensions} from 'react-native';
import {Button, Card, Icon, IconButton, ProgressBar, Row, Screen, SectionHeading, T} from '../components/UI';
import {BookCover, forgetCover} from '../components/BookCover';
import {Illustration} from '../components/Illustration';
import {colors, fonts, ui, themed} from '../design';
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
  const {state, deleteBook} = useApp();
  const wide = useWindowDimensions().width >= 760;
  const [error, setError] = useState('');
  const books = useBookImport({onDone: id => actions.onBook(id), onError: setError});
  const sorted = [...state.books].sort((a, b) => (b.lastReadAt ?? b.addedAt).localeCompare(a.lastReadAt ?? a.addedAt));
  const current = sorted.find(b => b.position < b.paragraphs);
  const finished = state.books.filter(b => b.position >= b.paragraphs).length;
  const pagesRead = Math.round(state.books.reduce((n, b) => n + pagesFor(b, b.readWords), 0));
  const lesson = dailyLesson(state).lesson;
  const mode = bookModeFor(lesson);
  const modeTitle = READING_MODES.find(m => m.id === mode)?.title ?? 'Woordgroepen';
  const add = () => {setError(''); books.pick();};

  const [gridWidth, setGridWidth] = useState(0);
  const [menu, setMenu] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const cols = gridWidth < 520 ? 2 : gridWidth < 760 ? 3 : 4;
  const gap = gridWidth < 520 ? 18 : 28;
  const itemWidth = gridWidth ? Math.floor((gridWidth - gap * (cols - 1)) / cols) : 0;
  const empty = state.books.length === 0;
  const remove = (id: string) => {deleteBook(id); forgetCover(id); setMenu(null); setConfirmDelete(null);};

  return <Screen style={{maxWidth: 1000}}>{books.element}
    <Row style={{alignItems: 'flex-end', justifyContent: 'space-between'}}>
      <View style={{flex: 1, gap: 4}}>
        <T variant="eyebrow">SNELLEZEN IN JE EIGEN BOEKEN</T>
        <T variant="display" style={{fontSize: wide ? 46 : 36, lineHeight: wide ? 52 : 42}}>Mijn boeken</T>
      </View>
      {!empty && <IconButton name="plus" label="Boek of PDF toevoegen" onPress={add} style={{backgroundColor: ui.forestSoft}}/>}
    </Row>
    {!!books.status && <View style={s.note} accessibilityLiveRegion="polite"><Row><Icon name="book" color={colors.accent} size={18}/><T variant="caption" style={{flex: 1}}>{books.status}</T></Row></View>}
    {!!error && <Card style={[s.note, {backgroundColor: colors.tintSun}]}><T variant="caption" accessibilityRole="alert">{error}</T></Card>}

    {empty && <View style={[s.hero, {flexDirection: wide ? 'row' : 'column'}]}>
      <View style={{flex: 1, gap: 12}}>
        <T variant="heading" style={{fontSize: wide ? 30 : 26, lineHeight: wide ? 36 : 32}}>Lees je eigen boeken sneller.</T>
        <T color={ui.muted} style={{maxWidth: 440}}>Zet een e-book of PDF in de app en pas de techniek van vandaag toe op een boek dat je echt wilt lezen. Een paar minuten per keer, met een bladwijzer die onthoudt waar je was.</T>
        <Button title="Boek of PDF toevoegen" icon="plus" onPress={add} disabled={!!books.status} style={{alignSelf: wide ? 'flex-start' : 'stretch', marginTop: 6}}/>
      </View>
      <Illustration name="begrip" size={wide ? 220 : 150} style={{alignSelf: 'center'}}/>
    </View>}

    {current && <Card style={s.current} onPress={() => actions.onBook(current.id, mode)} accessibilityLabel={`Lees verder in ${current.title}`}>
      <Row style={{alignItems: 'flex-start', gap: 18}}>
        <BookCover id={current.id} title={current.title} author={current.author} width={wide ? 110 : 84}/>
        <View style={{flex: 1, gap: 6}}>
          <T variant="eyebrow" color={ui.onForestPill}>{current.readWords > 0 ? 'VERDER LEZEN' : 'NIEUW OP JE PLANK'}</T>
          <T variant="heading" style={{fontSize: wide ? 26 : 21, lineHeight: wide ? 32 : 26}} color={ui.onForest} numberOfLines={3}>{current.title}</T>
          {!!current.author && <T color={ui.onForestMuted} numberOfLines={1}>{current.author}</T>}
          <T color={ui.onForestMuted} style={{fontSize: 14}}>{current.readWords > 0 ? `Bladzijde ${pages(current, current.readWords).toLocaleString('nl-NL')} van ${pages(current, current.words).toLocaleString('nl-NL')} · ${Math.round(bookProgress(current) * 100)}%` : `${pages(current, current.words).toLocaleString('nl-NL')} ${pages(current,current.words)===1?'bladzijde':'bladzijden'} · nog niet begonnen`}</T>
        </View>
      </Row>
      <ProgressBar value={bookProgress(current)}/>
      <View style={s.cta}><T variant="label" color={colors.ink}>{current.readWords > 0 ? 'Lees verder' : 'Begin met lezen'}</T><Icon name="arrow" color={colors.ink} size={18}/></View>
      <T color={ui.onForestDim} style={{fontSize: 12, textAlign: 'center'}}>Leesvorm: {modeTitle.toLocaleLowerCase('nl')}, passend bij je les van vandaag. Bij je boek kun je hem zelf kiezen.</T>
    </Card>}

    {!empty && <Row style={{gap: 12}}>
      <Stat value={state.books.length} label={state.books.length === 1 ? 'boek' : 'boeken'}/>
      <Stat value={pagesRead} label="blz. gelezen"/>
      <Stat value={finished} label="uitgelezen"/>
    </Row>}

    {!empty && <>
      <SectionHeading title="Bibliotheek"/>
      <View onLayout={e => setGridWidth(Math.floor(e.nativeEvent.layout.width))} style={{flexDirection: 'row', flexWrap: 'wrap', columnGap: gap, rowGap: gap + 12}}>
        {itemWidth > 0 && sorted.map(book => {
          const done = book.position >= book.paragraphs, fresh = book.readWords === 0 && book.position === 0;
          return <View key={book.id} style={{width: itemWidth, gap: 10}}>
            <Pressable onPress={() => actions.onBook(book.id)} accessibilityRole="button" accessibilityLabel={`${book.title}${book.author ? ', ' + book.author : ''}, ${done ? 'uitgelezen' : fresh ? 'nieuw' : Math.round(bookProgress(book) * 100) + ' procent gelezen'}`} style={({pressed}) => ({opacity: pressed ? 0.85 : 1, transform: [{scale: pressed ? 0.98 : 1}]})}>
              <BookCover id={book.id} title={book.title} author={book.author} width={itemWidth}/>
            </Pressable>
            <Row style={{justifyContent: 'space-between', minHeight: 32}}>
              {done ? <View style={[s.badge, {backgroundColor: ui.forestSoft}]}><T style={[s.badgeText, {color: colors.accent}]}>UITGELEZEN</T></View>
              : fresh ? <View style={[s.badge, {backgroundColor: colors.accent}]}><T style={[s.badgeText, {color: colors.bg}]}>NIEUW</T></View>
              : <T color={ui.muted} style={{fontSize: 16}}>{Math.max(1, Math.round(bookProgress(book) * 100))}%</T>}
              <Pressable onPress={() => {setMenu(menu === book.id ? null : book.id); setConfirmDelete(null);}} accessibilityRole="button" accessibilityLabel={`Meer bij ${book.title}`} hitSlop={8} style={{minWidth: 44, minHeight: 32, alignItems: 'flex-end', justifyContent: 'center'}}>
                <T color={ui.muted} style={{fontSize: 20, letterSpacing: 1, lineHeight: 20}}>•••</T>
              </Pressable>
            </Row>
            {menu === book.id && <Card style={{gap: 6, padding: 12}}>
              {confirmDelete === book.id ? <>
                <T variant="caption">Dit boek en je bladwijzer verwijderen?</T>
                <Button title="Verwijderen" secondary onPress={() => remove(book.id)}/>
                <Button title="Bewaren" onPress={() => setConfirmDelete(null)}/>
              </> : <>
                <MenuItem icon="play" label={done ? 'Opnieuw lezen' : fresh ? 'Begin met lezen' : 'Lees verder'} onPress={() => {setMenu(null); actions.onBook(book.id, done ? undefined : mode);}}/>
                <MenuItem icon="trash" label="Verwijderen" onPress={() => setConfirmDelete(book.id)}/>
              </>}
            </Card>}
          </View>;
        })}
      </View>
    </>}

    {empty && <>
      <SectionHeading title="Zo werkt het"/>
      <View style={{flexDirection: wide ? 'row' : 'column', gap: 14}}>
        <Step n={1} title="Voeg een boek toe" text="Een e-book (EPUB) of PDF. De tekst wordt op je eigen apparaat uitgelezen en gaat nergens naartoe."/>
        <Step n={2} title="Kies hoe je leest" text="Rustig ritme, woordgroepen, vooruit lezen en meer. Dezelfde technieken als in je lessen."/>
        <Step n={3} title="Lees een paar minuten" text="Je kiest zelf hoe lang. De bladwijzer schuift mee, ook als je eerder stopt."/>
      </View>
    </>}
    <Card style={{gap: 8, backgroundColor: ui.cream, borderWidth: 0}}>
      <Row><Icon name="info" color={colors.accent} size={18}/><T variant="label" style={{flex: 1}}>Goed om te weten</T></Row>
      <T variant="caption">E-books met kopieerbeveiliging (DRM) en gescande PDF's (alleen afbeeldingen) kunnen niet worden gelezen. Gratis e-books zonder beveiliging vind je bijvoorbeeld bij de DBNL en Project Gutenberg. Bestanden tot 60 MB; in de app PDF's tot 30 MB.</T>
    </Card>
    <Pressable accessibilityRole="button" onPress={actions.onLibrary} style={{minHeight: 44, justifyContent: 'center', alignItems: 'center'}}><T variant="label" color={colors.accent} style={{fontSize: 14}}>Liever een artikel of eigen tekst? Naar je bibliotheek  →</T></Pressable>
  </Screen>;
}

function MenuItem({icon, label, onPress}: {icon: string; label: string; onPress: () => void}) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({pressed}) => ({flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44, paddingHorizontal: 6, borderRadius: 10, opacity: pressed ? 0.6 : 1})}><Icon name={icon} size={18} color={colors.accent}/><T variant="label" style={{fontSize: 15}}>{label}</T></Pressable>;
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
  badge: {borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4},
  badgeText: {fontFamily: fonts.strong, fontSize: 12, letterSpacing: 0.6},
  cta: {backgroundColor: colors.bg, borderRadius: 999, minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 20},
  stat: {flex: 1, backgroundColor: colors.surface, borderRadius: 20, paddingVertical: 16, paddingHorizontal: 8, alignItems: 'center', gap: 4},
  stepNo: {width: 34, height: 34, borderRadius: 17, backgroundColor: ui.forestSoft, alignItems: 'center', justifyContent: 'center'},
}));
