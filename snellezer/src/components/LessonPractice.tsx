import React, {useState} from 'react';
import {Pressable, View} from 'react-native';
import {BackHeader, Button, Card, Icon, Pill, Row, Screen, T} from './UI';
import {colors, ui} from '../design';
import {PRACTICE} from '../data/lessonPractice';

type Props = {
  day: number;
  onClose: () => void;
  onContinue?: () => void;
  measurement?: {wpm: number; comprehension: number | null};
};

export function LessonPractice({day, onClose, onContinue, measurement}: Props) {
  const item = PRACTICE[day];
  const [recalling, setRecalling] = useState(false);
  const [choice, setChoice] = useState<number | null>(null);
  const answered = choice !== null;
  const correct = choice === item.correct;
  const hideText = item.recall && recalling && !answered;
  const showQuestion = !item.recall || recalling;
  const reset = () => { setChoice(null); setRecalling(false); };

  return <Screen key={answered ? 'review' : hideText ? 'recall' : 'example'} style={{maxWidth:620}}>
    <BackHeader title={`Dag ${day} · Kort oefenen`} onBack={onClose}/>
    <View style={{gap:12}}>
      <T variant="title" accessibilityRole="header" style={{fontSize:29,lineHeight:35}}>{item.title}</T>
      {!answered && <T color={ui.muted} style={{fontSize:16,lineHeight:24}}>{item.idea}</T>}
      {!answered && measurement && measurement.comprehension !== null &&
        <T variant="label" color={colors.accent}>{`Jouw meting · ${measurement.wpm} woorden/min · ${measurement.comprehension}% goed`}</T>}
    </View>
    {!hideText && <Card style={{backgroundColor:ui.forestSoft,borderWidth:0,gap:10}}>
      <T variant="eyebrow" color={ui.forestInk}>{item.recall && !answered ? 'LEES EN ONTHOUD' : 'VOORBEELD'}</T>
      {item.sample.includes('•') ? (
        <Row style={{gap:14}}>
          <T style={{flex:1,fontSize:19,textAlign:'right'}}>{item.sample.split('•')[0].trim()}</T>
          <T color={colors.accent} style={{fontSize:24}}>•</T>
          <T style={{flex:1,fontSize:19}}>{item.sample.split('•')[1].trim()}</T>
        </Row>
      ) : <T style={{fontSize:18,lineHeight:27}}>{item.sample}</T>}
    </Card>}
    {!showQuestion && <View style={{gap:12}}>
      <T variant="caption">Straks verdwijnt het voorbeeld. Wat kun je je dan nog herinneren?</T>
      <Button title="Ik heb het gelezen" icon="arrow" onPress={()=>setRecalling(true)}/>
    </View>}
    {showQuestion && <View style={{gap:12}}>
      <T variant="label" style={{fontSize:18,lineHeight:25}}>{item.prompt}</T>
      {answered ? <View accessibilityLiveRegion="polite" style={{gap:12}}>
        <Pill label={correct?'Goed gezien':'Kijk nog eens'} icon={correct?'checkcircle':'refresh'} background={correct?ui.forestSoft:colors.tintSun} color={ui.forestInk}/>
        <T variant="label">{item.options[item.correct]}</T>
        <T style={{fontSize:16,lineHeight:24}}>{item.explain}</T>
      </View> : item.options.map((text, i)=>
        <Card key={text} accessibilityLabel={`Keuze ${i+1}: ${text}`} onPress={()=>setChoice(i)}
          style={{padding:16,flexDirection:'row',alignItems:'center',gap:12}}>
          <T variant="label" color={colors.accent}>{i===0?'A':'B'}</T>
          <T style={{flex:1,fontSize:16,lineHeight:23}}>{text}</T>
          <Icon name="chevron" size={16} color={ui.muted}/>
        </Card>)}
    </View>}
    <View style={{gap:8}}>
      {answered && <Button title={onContinue?'Naar de oefening':'Terug naar de leerweg'} icon="arrow" onPress={onContinue??onClose}/>}
      {answered && !correct && <Button secondary title="Nog eens proberen" onPress={reset}/>}
      {hideText && <Button secondary title="Voorbeeld teruglezen" onPress={reset}/>}
      {!answered && onContinue && <Pressable accessibilityRole="button" onPress={onContinue} style={{minHeight:44,justifyContent:'center',alignItems:'center'}}>
        <T variant="caption">Voorbeeld overslaan</T>
      </Pressable>}
    </View>
  </Screen>;
}
