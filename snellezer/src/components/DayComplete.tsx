import React from 'react';
import {Pressable,View} from 'react-native';
import {BookSunrise,LessonMarks} from './BookSunrise';
import {T, Button, Card, Icon, Row, Screen} from './UI';
import {colors, ui} from '../design';
import {feel,useReduceMotion} from '../state/feedback';
import {dateKey} from '../state/model';
import {lessonForDay, type Lesson} from '../data/lessons';
import {ReadingAward} from './ReadingAward';
import {PathReport} from './PathReport';
import {useApp} from '../state/AppProvider';
import {consistency} from '../state/progress';
import {effectiveWpm, median, MEASURED_EXERCISES, pathProgress} from '../state/rules';
import type {SessionResult} from '../types';



/** Het slot van een lesdag: wat je deed, wat het opleverde en wat morgen komt. */
/** Weekmijlpalen: elke week een iets grotere viering. De eindviering na dag 28 is het grootst. */
const WEEK: Record<number, {title: string; body: string}> = {
  1: {title: 'Week 1 voltooid', body: 'Je fundament staat: je weet hoe je leest en je hebt de eerste technieken geprobeerd.'},
  2: {title: 'Week 2 voltooid – je bent halverwege', body: 'Je blikveld is aan het groeien. Woordgroepen en perifeer zien worden steeds gewoner.'},
  3: {title: 'Week 3 voltooid – nog één week', body: 'Snelheid mét begrip: precies wat je deze week hebt geoefend. De laatste week breng je alles samen.'},
};

export function DayComplete({day, lesson, lessonDone, sessions, streak, onClose}: {day: number; lesson: Lesson | null; lessonDone: boolean; sessions: readonly SessionResult[]; streak: number; onClose: () => void}) {
  React.useEffect(()=>{feel.done();},[]);
  const {state, markCelebrated} = useApp();
  // Een mijlpaal viert maar één keer: bij de eerste keer dat de week rond is.
  const week = lesson && lessonDone && day % 7 === 0 ? day / 7 : 0;
  const key = week === 4 ? 'path-28' : week ? `week-${week}` : '';
  const reduced=useReduceMotion();
  const [replay,setReplay]=React.useState(0);
  const [firstTime] = React.useState(() => !!key && !state.celebrated.includes(key));
  React.useEffect(() => { if (key && firstTime) markCelebrated(key); }, []);
  if (week === 4) return <PathComplete onClose={onClose} celebrate={firstTime} streak={streak}/>;
  const weekSessions = sessions.filter(s => Date.now() - new Date(s.date).getTime() < 7 * 86400000);
  const weekEff = weekSessions.filter(s => MEASURED_EXERCISES.includes(s.exerciseId) && s.comprehension !== null).map(s => effectiveWpm(s.wpm, s.comprehension!));
  const weekComp = weekSessions.filter(s => s.comprehension !== null).map(s => s.comprehension!);
  const weekDays = new Set(weekSessions.map(s => dateKey(s.date))).size;
  const today = sessions.filter(s => dateKey(s.date) === dateKey());
  const minutes = Math.max(1, Math.round(today.reduce((n, s) => n + s.durationSeconds, 0) / 60));
  const measured = today.filter(s => MEASURED_EXERCISES.includes(s.exerciseId) && s.wpm > 0 && s.comprehension !== null).map(s => effectiveWpm(s.wpm, s.comprehension!));
  const best = measured.length ? Math.max(...measured) : null;
  const next = lesson && day < 28 ? lessonForDay(day + 1) : null;
  const days = pathProgress(sessions).completed;
  const practice = state.profile.goal==='study'?'Vat na je volgende studietekst de kern samen zonder terug te kijken.':state.profile.goal==='work'?'Lees morgen een werkmail en benoem daarna in één zin wat er van je wordt gevraagd.':'Sluit na een hoofdstuk je boek en vertel jezelf wat er veranderde.';
  return <Screen style={{maxWidth:620,gap:18,paddingTop:14}} footer={<Button title="Terug naar vandaag" icon="arrow" onPress={onClose}/>}>
    <View style={{backgroundColor:week?'#07352F':ui.forest,borderRadius:30,overflow:'hidden'}}>
      {week>0?<ReadingAward week={week} key={replay} play={firstTime||replay>0}/>:<View style={{paddingTop:15}}><BookSunrise height={146}/></View>}
      {week>0&&!reduced&&<Pressable accessibilityRole="button" accessibilityLabel="Speel de viering nog eens" onPress={()=>setReplay(n=>n+1)}
        style={{position:'absolute',top:6,right:6,width:44,height:44,alignItems:'center',justifyContent:'center'}}>
        <Icon name="refresh" color={ui.onForest} size={19}/>
      </Pressable>}
      <View style={{paddingHorizontal:22,paddingTop:12,paddingBottom:21,gap:12}}>
      <T variant="title" color={ui.onForest} style={{fontSize:29,lineHeight:34,textAlign:'center'}} accessibilityRole="header">{lesson && lessonDone ? day===1?'Je eerste les zit erop.':`Les ${day} gehaald.`:'Mooi gedaan vandaag.'}</T>
      {lesson && <><LessonMarks days={days} current={day}/>
        <Row style={{justifyContent:'space-between'}}><T variant="label" color={ui.onForest}>Week {lesson.week}</T><T variant="caption" color={ui.onForestMuted}>{days.length} van 28 lessen</T></Row></>}
      </View>
    </View>
    <Row style={{gap:12}}>
      <Stat value={`${minutes}`} label={minutes === 1 ? 'minuut geoefend' : 'minuten geoefend'}/>
      {best !== null && <Stat value={`${best}`} label="beste effectieve wpm"/>}
      <Stat value={`${streak}`} label={streak === 1 ? 'dag op rij' : 'dagen op rij'}/>
    </Row>
    {week > 0 && <Card style={{gap:12, backgroundColor:colors.tintSun, borderWidth:0}}>
      <Row><Icon name="trophy" size={20} color={colors.accent}/><T variant="label" style={{flex:1, fontSize:17}}>{WEEK[week].title}</T></Row>
      <T color={ui.muted}>{WEEK[week].body}</T>
      <Row style={{gap:10}}>
        <Stat value={weekEff.length ? `${median(weekEff)}` : '—'} label="effectief tempo deze week"/>
        <Stat value={weekComp.length ? `${Math.round(weekComp.reduce((a, b) => a + b, 0) / weekComp.length)}%` : '—'} label="begrip deze week"/>
        <Stat value={`${weekDays}/7`} label={consistency(weekEff) !== null ? `dagen · constantheid ${consistency(weekEff)}` : 'dagen geoefend'}/>
      </Row>
    </Card>}
    {lesson && <Card style={{gap:8, backgroundColor:ui.forestSoft, borderWidth:0}}>
      <T variant="eyebrow">WAT JE VANDAAG OEFENDE</T>
      <T variant="label" style={{fontSize:17}}>{lesson.title}</T>
      <T color={ui.muted}>{day===1&&state.baseline?`Je las ${state.baseline.wpm} woorden per minuut en had ${Math.round(state.baseline.comprehension/20)} van de 5 vragen goed. ${practice}`:lesson.why}</T>
    </Card>}
    {next ? <Card style={{gap:8}}>
      <Row><Icon name="calendar" size={18} color={colors.accent}/><T variant="eyebrow">MORGEN · DAG {day + 1}</T></Row>
      <T variant="label" style={{fontSize:17}}>{next.title}</T>
      <T color={ui.muted}>{next.what}</T>
    </Card> : lesson ? <Card style={{gap:8}}><T variant="label">Je hebt alle 28 lessen gedaan.</T><T color={ui.muted}>Bekijk bij Voortgang wat de vier weken je hebben opgeleverd. De lessen blijven beschikbaar om te herhalen.</T></Card>
      : <T color={ui.muted} style={{textAlign:'center'}}>Morgen staat er weer een nieuwe voor je klaar.</T>}
  </Screen>;
}

/** De eindviering na 28 dagen: groter dan de weekmijlpalen, met de vergelijking tussen dag 1 en dag 28. */
function PathComplete({onClose, celebrate, streak}: {onClose: () => void; celebrate: boolean; streak: number}) {
  const {state} = useApp();
  const reduced=useReduceMotion();
  const [again, setAgain] = React.useState(0);
  return <Screen style={{maxWidth:680}} footer={<><Button title="Verder trainen en records verbeteren" icon="arrow" onPress={onClose}/></>}>
    <View style={{borderRadius:30,overflow:'hidden',backgroundColor:'#07352F'}}>
      <ReadingAward key={again} week={4} play={celebrate||again>0}/>
      <View style={{alignItems:'center',paddingHorizontal:16,paddingTop:16,paddingBottom:24,gap:7}}>
        <T variant="eyebrow" color="#FFDA86">28 VAN 28 LESSEN</T>
        <T variant="title" color={ui.onForest} style={{textAlign:'center'}} accessibilityRole="header">De leerweg zit erop.</T>
      </View>
    </View>
    {!reduced&&<Button title="Speel de viering nog eens" secondary icon="sparkles" onPress={()=>setAgain(n=>n+1)}/>}
    <PathReport state={state}/>
    <Row style={{gap:12}}><Stat value={`${streak}`} label={streak === 1 ? 'dag op rij' : 'dagen op rij'}/><Stat value={`${state.sessions.length}`} label="oefeningen gedaan"/></Row>
    <Card style={{gap:8}}><T variant="label">Hoe nu verder?</T><T color={ui.muted}>De lessen blijven beschikbaar om te herhalen. Probeer je records te verbeteren, met behoud van begrip. Een hoger tempo telt pas als je de inhoud meeneemt.</T></Card>
  </Screen>;
}

function Stat({value, label}: {value: string; label: string}) {
  return <View style={{flex:1, alignItems:'center', gap:2, paddingVertical:16, borderRadius:20, backgroundColor:ui.subtle}}><T variant="stat" style={{fontSize:26, lineHeight:32}}>{value}</T><T variant="caption" style={{textAlign:'center', fontSize:12}}>{label}</T></View>;
}
