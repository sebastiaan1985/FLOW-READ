import React from 'react';
import {View,Share,useWindowDimensions} from 'react-native';
import {T,Card,Row,Icon,Pill,Button} from './UI';
import {colors,ui} from '../design';
import {pathReport,readingSummary} from '../state/progress';
import type {AppState} from '../types';

/**
 * Dag 1 tegenover dag 28: snelheid, begrip en constantheid naast elkaar, met de trainingsdagen, je langste reeks
 * en je records. Zo zie je of je sneller bent gaan lezen zonder dat je begrip achteruitging.
 */
export function PathReport({state,compact=false}:{state:Pick<AppState,'sessions'|'baseline'>;compact?:boolean}){
  const narrow=useWindowDimensions().width<380;
  const [expanded,setExpanded]=React.useState(false);
  const r=pathReport(state);
  const summary=readingSummary(r);
  if(!r.start)return <Card style={{gap:8}}><T variant="label">Nog geen nulmeting</T><T variant="caption">Doe de begintest op dag 1. Daarmee vergelijken we straks je eindmeting.</T></Card>;
  const end=r.end;
  const row=(label:string,a:string,b:string,note?:string)=>
    <View style={{paddingVertical:9,borderTopWidth:1,borderTopColor:ui.line,gap:6,flexDirection:narrow?'column':'row',alignItems:narrow?'stretch':'center'}}>
      <T color={ui.muted} style={{flexShrink:1,fontSize:14}}>{label}</T>
      <Row style={{gap:6,flexGrow:1,justifyContent:narrow?'space-between':'flex-end'}}>
        <T variant="label" style={{minWidth:40,textAlign:'right'}}>{a}</T>
        <Icon name="arrow" size={12} color={ui.dim}/>
        <T variant="label" style={{minWidth:40,textAlign:'right'}} color={colors.accent}>{b}</T>
        <T variant="caption" style={{width:50,textAlign:'right',fontSize:12}}>{note??''}</T>
      </Row>
    </View>;
  const pct=(n:number)=>`${n>=0?'+':''}${n}%`;
  const share=()=>Share.share({message:end?`Mijn leestempo ging van ${r.start!.wpm} naar ${end.wpm} woorden per minuut (${pct(r.wpmGainPct)}), met ${end.comprehension}% van de vragen goed. Getraind met Snellezer.`:`Ik train mijn leestempo met Snellezer.`}).catch(()=>{});
  return <Card style={{gap:6}}>
    <T variant="eyebrow">{state.sessions.some(s=>s.exerciseId==='retest'&&s.lessonDay===28)?'DAG 1 EN DAG 28':'JOUW METINGEN'}</T>
    {end&&summary?<>
      <T variant="heading" style={{fontSize:21,lineHeight:28}}>{summary.comparison}</T>
      <T>{r.start.wpm} → {end.wpm} woorden per minuut</T>
      <T>{r.start.comprehension}% → {end.comprehension}% van de vragen goed</T>
      {!!summary.context&&<T variant="caption" style={{marginTop:8}}>{summary.context}</T>}
      <T variant="label" style={{marginTop:10}}>Probeer morgen</T>
      <T>{summary.next}</T>
      <Button title={expanded?'Verberg de cijfers':'Bekijk mijn metingen'} secondary onPress={()=>setExpanded(v=>!v)} style={{marginTop:10,paddingHorizontal:8}}/>
      {expanded&&<>
      {row('Leestempo',`${r.start.wpm}`,`${end.wpm}`,`${r.wpmGain>=0?'+':''}${r.wpmGain}`)}
      {row('Begrip',`${r.start.comprehension}%`,`${end.comprehension}%`,`${r.comprehensionChange>=0?'+':''}${r.comprehensionChange} pt`)}
      {row('Effectief',`${r.start.effective}`,`${end.effective}`,pct(r.effectiveGainPct))}
      {!compact&&r.measurements>=6&&row('Duurzaam',`${r.sustainedStart}`,`${r.sustainedEnd}`,'mediaan')}
      {!compact&&r.measurements>=6&&r.consistencyEnd!==null&&row('Constantheid',r.consistencyStart===null?'—':`${r.consistencyStart}`,`${r.consistencyEnd}`,'/100')}
      </>}
    </>:<T variant="caption">Bij je nulmeting las je {r.start.wpm} woorden per minuut en had je {r.start.comprehension}% van de vragen goed. Op dag 7, 14, 21 en 28 meet je opnieuw.</T>}
    {!compact&&expanded&&<View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginTop:10}}>
      <Pill label={`${r.daysTrained} trainingsdagen`} icon="calendar" background={colors.surface} color={ui.muted}/>
      <Pill label={`langste reeks ${r.longestStreak} ${r.longestStreak===1?'dag':'dagen'}`} icon="flame" background={colors.surface} color={ui.muted}/>
      {r.averageComprehension!==null&&<Pill label={`gemiddeld ${r.averageComprehension}% begrip`} icon="book" background={colors.surface} color={ui.muted}/>}
      {r.records.effective&&<Pill label={`record ${r.records.effective.wpm} wpm bij ${r.records.effective.comprehension}% begrip`} icon="trophy" background={colors.tintSun} color={ui.forestInk}/>}
    </View>}
    {!compact&&expanded&&<T variant="caption" style={{marginTop:8}}>Effectief tempo is je leestempo vermenigvuldigd met het aandeel goede antwoorden. {r.measurements>=6?'Duurzaam vergelijkt de middelste effectieve score van je eerste en laatste drie metingen. Constantheid laat zien hoe dicht de scores bij elkaar liggen.':''}</T>}
    {!compact&&expanded&&end&&<Button title="Deel je resultaat" icon="external" secondary onPress={share} style={{marginTop:10}}/>}
  </Card>;
}
