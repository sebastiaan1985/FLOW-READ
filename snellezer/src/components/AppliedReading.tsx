import React, {useRef,useState} from 'react';
import {View,TextInput,Pressable} from 'react-native';
import {BackHeader,Button,Card,Icon,Row,Screen,T} from './UI';
import {colors,fonts,ui} from '../design';
import {ARTICLES} from '../data/appliedReading';
import {useApp} from '../state/AppProvider';
import {READING_MOMENTS} from '../state/model';

function Note({label,value,onChange}:{label:string;value:string;onChange:(s:string)=>void}){
  return <TextInput accessibilityLabel={label} multiline value={value} onChangeText={onChange}
    placeholder={label} placeholderTextColor={ui.muted} maxLength={300} textAlignVertical="top"
    style={{minHeight:92,fontFamily:fonts.body,fontSize:17,lineHeight:24,padding:15,borderRadius:16,backgroundColor:ui.subtle,color:colors.ink,borderWidth:1,borderColor:ui.line}}/>;
}

export function ReadingQuestion({title,value,onChange}:{title:string;value:string;onChange:(s:string)=>void}){
  return <Card style={{gap:12}}>
    <T variant="eyebrow">JOUW LEESVRAAG</T>
    <T variant="heading">{title}</T>
    <T>Wat wil je na het lezen weten? Kies een vraag of schrijf er zelf een.</T>
    {['Wat is de belangrijkste gedachte?','Welk voorbeeld helpt mij dit te begrijpen?'].map(q=>
      <Pressable key={q} accessibilityRole="button" accessibilityState={{selected:q===value}} onPress={()=>onChange(q)}
        style={{padding:14,minHeight:48,borderRadius:14,backgroundColor:q===value?ui.forestSoft:ui.subtle}}>
        <T variant="label" color={colors.accent}>{q}</T>
      </Pressable>)}
    <Note label="Mijn eigen vraag" value={value} onChange={onChange}/>
    <T variant="caption">Je vraag en antwoord blijven alleen tijdens deze oefening in beeld.</T>
  </Card>;
}

export function ReadingAnswer({question,onClose,onContinue}:{question:string;onClose:()=>void;onContinue:()=>void}){
  const [note,setNote]=useState('');
  const [rating,setRating]=useState('');
  return <Screen style={{maxWidth:620}}>
    <BackHeader title="Even terugdenken" onBack={onClose}/>
    <T variant="title" accessibilityRole="header">{question}</T>
    <T>Geef het antwoord in één zin uit je hoofd. Je mag het ook hardop zeggen.</T>
    <Note label="Mijn antwoord in eigen woorden" value={note} onChange={setNote}/>
    <T variant="label">Heeft de tekst je vraag beantwoord?</T>
    <Row style={{gap:8,flexWrap:'wrap'}}>{['Ja','Deels','Nee'].map(label=>
      <Button key={label} title={label} secondary={rating!==label} onPress={()=>setRating(label)}/>)}</Row>
    {rating!==''&&<Card style={{gap:10,backgroundColor:ui.forestSoft,borderWidth:0}}>
      <T accessibilityLiveRegion="polite">{rating==='Ja'?'Aan welke zin in de tekst kon je dat zien?':rating==='Deels'?'Welk deel van je vraag staat nog open?':'Welke informatie zou je nog moeten opzoeken?'}</T>
    </Card>}
    <Button title="Verder naar de vragen" disabled={!rating} icon="arrow" onPress={onContinue}/>
  </Screen>;
}

/** Een vrijwillige terugblik. Alleen het soort oefening en de duur gaan naar de sessiegeschiedenis. */
export function ClosingChoice({title,onRest,onStore,onClose}:{title?:string;onRest:()=>void;onStore:(seconds:number)=>void;onClose:()=>void}){
  const [stage,setStage]=useState<'choose'|'write'|'check'>('choose');
  const [note,setNote]=useState('');
  const started=useRef(0);
  return <Screen style={{maxWidth:620}}>
    <BackHeader title="Jouw dagtraining" onBack={stage==='choose'?onClose:()=>setStage(stage==='check'?'write':'choose')}/>
    {stage==='choose'?<>
      <T variant="title" accessibilityRole="header">Wat past nu bij je?</T>
      <T color={ui.muted}>Beide keuzes tellen als één oefening. Je leestempo blijft gelijk.</T>
      <Card style={{gap:12,backgroundColor:ui.forestSoft,borderWidth:0}} onPress={()=>{started.current=Date.now();setStage('write');}} accessibilityLabel="Vertel de kern na">
        <Row><Icon name="book" color={colors.accent}/><T variant="heading" style={{flex:1}}>Vertel de kern na</T></Row>
        <T>Haal in één zin terug wat je vandaag las.</T>
      </Card>
      <Card style={{gap:12}} onPress={onRest} accessibilityLabel="Ontspan mijn ogen">
        <Row><Icon name="eye" color={colors.accent}/><T variant="heading" style={{flex:1}}>Ontspan mijn ogen</T></Row>
        <T>Neem een minuut rust met de vertrouwde oefening.</T>
      </Card>
    </>:<>
      <T variant="eyebrow">UIT JE GEHEUGEN</T>
      <T variant="title" accessibilityRole="header">{title||'Wat heb je vandaag geoefend?'}</T>
      {stage==='write'?<>
        <T>{title?'Wat zou je iemand vertellen die dit stuk nog niet heeft gelezen?':'Bedenk waar je deze techniek morgen kunt gebruiken.'}</T>
        <Note label="De kern in één zin" value={note} onChange={setNote}/>
        <T variant="caption">Je zin wordt niet opgeslagen. Je kunt hem ook hardop zeggen.</T>
        <Button title={note.trim()?'Bekijk mijn zin':'Ik heb het hardop gezegd'} onPress={()=>setStage('check')}/>
      </>:<>
        {!!note.trim()&&<Card><T>{note.trim()}</T></Card>}
        <T>Is dit de hoofdgedachte of één los detail? Kun je uitleggen waarom het ertoe doet?</T>
        <Button title="Terugblik afronden" icon="check" onPress={()=>onStore(Math.max(0,(Date.now()-started.current)/1000))}/>
        <Button title="Nog eens formuleren" secondary onPress={()=>setStage('write')}/>
      </>}
    </>}
  </Screen>;
}

export function ArticleFeedback({article}:{article:typeof ARTICLES[number]}){
  const [open,setOpen]=useState(false);
  const [picked,setPicked]=useState('');
  const [question,right,other]=article.detail;
  const [options]=useState(()=>Math.random()<.5?[right,other]:[other,right]);
  return <Card style={{gap:12,backgroundColor:ui.forestSoft,borderWidth:0}}>
    <T variant="eyebrow">DE KERN</T>
    <T variant="heading">{article.passage.questions[0].options[0]}</T>
    <T>{article.why}</T>
    {!open?<Button title="Extra detailvraag" secondary onPress={()=>setOpen(true)}/>:<>
      <T variant="caption">Deze extra vraag telt niet mee voor je score.</T>
      <T variant="label">{question}</T>
      {picked?<T accessibilityLiveRegion="polite">{picked===right?'Goed onthouden.':'Het juiste antwoord is '+right+'.'}</T>
       :options.map(option=><Button secondary key={option} title={option} onPress={()=>setPicked(option)}/>)}
    </>}
  </Card>;
}

export function ReadingMoment(){
  const {state,updatePrefs}=useApp();
  const choice=state.prefs.readingMoment;
  return <Card style={{gap:12}}>
    <T variant="heading">Wanneer lees je morgen?</T>
    <T>Koppel één alinea aan iets wat je al doet. Je keuze blijft op dit apparaat. Er wordt geen melding ingesteld.</T>
    {READING_MOMENTS.map(m=><Pressable key={m} accessibilityRole="button" accessibilityState={{selected:choice===m}}
      style={{minHeight:48,borderRadius:14,padding:14,backgroundColor:choice===m?ui.forestSoft:ui.subtle}}
      onPress={()=>updatePrefs({readingMoment:choice===m?undefined:m})}>
      <Row><T variant="label" style={{flex:1}}>{m}</T>{choice===m&&<Icon name="checkcircle" color={colors.accent}/>}</Row>
    </Pressable>)}
    {!!choice&&<T accessibilityLiveRegion="polite">{choice} lees ik één alinea.</T>}
  </Card>;
}
