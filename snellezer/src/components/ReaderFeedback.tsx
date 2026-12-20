import React, {useState} from 'react';
import {Linking, Modal, Platform, Pressable, ScrollView, View} from 'react-native';
import {PRIVACY_CONTACT} from '../data/privacy';
import {colors, ui} from '../design';
import {useApp} from '../state/AppProvider';
import type {AppActions} from '../types';
import {Button, Card, Icon, IconButton, Row, T} from './UI';

const topics = [
  {title:'Ik heb een idee', hint:'Wat zou je graag kunnen doen?', icon:'Lightbulb'},
  {title:'Er gaat iets mis', hint:'Waar liep je vast en wat verwachtte je?', icon:'flag'},
  {title:'Dit helpt me', hint:'Wat moeten we zeker houden?', icon:'heart'},
] as const;

// Only list changes readers can already try. Attribute a suggestion once confirmed.
const changes = [
  {tab:'path', title:'Meteen oefenen', detail:'Bij elk van de 28 lessen krijg je een kort voorbeeld. Probeer het zelf en ontdek waarom een antwoord klopt.', action:'Naar de leerweg', icon:'path'},
  {tab:'progress', title:'Tempo én begrip', detail:'Na je begintest zie je hoeveel woorden je per minuut las en hoeveel vragen je goed had. Vergelijk je resultaten na elke week.', action:'Bekijk je voortgang', icon:'chart'},
] as const;

export function ReaderFeedback({onTab}: Pick<AppActions, 'onTab'>){
  const {state} = useApp();
  const [panel, setPanel] = useState<'feedback' | 'changes' | null>(null);
  const updates = panel === 'changes';
  const [failed, setFailed] = useState(false);
  if (state.kidsMode || state.profile.ageGroup === 'child') return null;

  const close = () => { setPanel(null); setFailed(false); };
  async function compose(topic: typeof topics[number]){
    // Only the chosen topic goes into the draft. Never attach reading or profile data.
    const url = 'mailto:' + PRIVACY_CONTACT + '?subject=' + encodeURIComponent('Snellezer – ' + topic.title);
    setFailed(false);
    try {
      if (Platform.OS === 'web') window.location.assign(url);
      else await Linking.openURL(url);
    } catch {
      setFailed(true);
    }
  }

  return <>
    <View style={{gap:4}}>
      <Card onPress={()=>setPanel('feedback')} accessibilityLabel="Geef feedback"
        style={{flexDirection:'row', alignItems:'center', padding:16, gap:12, backgroundColor:ui.forestSoft, borderWidth:0}}>
        <Icon name="MessagesSquare" color={colors.accent} size={25}/>
        <View style={{flex:1, gap:2}}>
          <T variant="label" color={colors.accent}>Geef feedback</T>
          <T variant="caption">Maak Snellezer samen met andere lezers beter.</T>
        </View>
        <Icon name="chevron" color={colors.accent} size={18}/>
      </Card>
      <Pressable onPress={()=>setPanel('changes')} accessibilityRole="button" accessibilityLabel="Samen verbeterd"
        style={({pressed})=>({flexDirection:'row', gap:8, alignItems:'center', justifyContent:'center', minHeight:48, opacity:pressed?.65:1})}>
        <Icon name="sparkles" size={17} color={colors.accent}/>
        <T variant="label" color={colors.accent} style={{flexShrink:1}}>Samen verbeterd</T>
        <Icon name="chevron" size={16} color={colors.accent}/>
      </Pressable>
    </View>
    {panel && <Modal transparent visible onRequestClose={close}>
      <View accessibilityViewIsModal style={{flex:1, backgroundColor:ui.forest+'99', alignItems:'center', justifyContent:'center', paddingHorizontal:16, paddingVertical:48}}>
        <ScrollView key={panel} style={{width:'100%', maxWidth:460, flexGrow:0, backgroundColor:colors.bg, borderRadius:26}}
          contentContainerStyle={{padding:18, gap:14}}>
          <Row>
            <T accessibilityRole="header" variant="heading" style={{flex:1, fontSize:22}}>{updates?'Samen verbeterd':'Wat wil je delen?'}</T>
            <IconButton name="close" label={updates?"Verbeteringen sluiten":"Feedback sluiten"} onPress={close}/>
          </Row>
          {updates ? <>
            <T variant="body">Deze vernieuwingen kun je nu proberen. Hier laten we ook zien wat we met jullie tips doen.</T>
            {changes.map(change=><Card key={change.tab} accessibilityLabel={change.action}
              onPress={()=>{close(); onTab(change.tab);}}
              style={{backgroundColor:colors.surface, gap:8, padding:16, borderWidth:0}}>
              <Row>
                <Icon name={change.icon} color={colors.accent} size={20}/>
                <T variant="label" style={{flex:1}}>{change.title}</T>
              </Row>
              <T variant="caption">{change.detail}</T>
              <Row>
                <T variant="label" color={colors.accent} style={{flexShrink:1}}>{change.action}</T>
                <Icon name="arrow" color={colors.accent} size={17}/>
              </Row>
            </Card>)}
            <T variant="body">Wat zou jouw volgende les beter maken?</T>
            <Button title="Deel je tip" icon="MessagesSquare" onPress={()=>setPanel('feedback')}/>
          </> : <>
            <T variant="body">Kies een onderwerp. Je schrijft en verstuurt het bericht zelf in je mailapp.</T>
            {topics.map(topic=><Pressable key={topic.title} accessibilityRole="button"
              accessibilityLabel={topic.title} accessibilityHint={topic.hint+' Opent je mailapp.'}
              onPress={()=>compose(topic)}
              style={({pressed})=>({flexDirection:'row', alignItems:'center', gap:10, padding:14, borderRadius:18, backgroundColor:pressed?ui.forestSoft:colors.surface})}>
              <Icon name={topic.icon} color={colors.accent}/>
              <View style={{flex:1, gap:3}}>
                <T variant="label">{topic.title}</T>
                <T variant="caption">{topic.hint}</T>
              </View>
              <Icon name="Mail" size={17} color={ui.muted}/>
            </Pressable>)}
            <T variant="caption">We ontvangen je e-mailadres en je bericht. Snellezer voegt geen leesgegevens toe. Laat persoonlijke details en documenten weg.</T>
            <View style={{borderTopWidth:1, borderTopColor:ui.line, paddingTop:12, gap:3}}>
              {failed ? <T accessibilityRole="alert" variant="caption" color={ui.error}>Je mailapp kon niet openen. Mail zelf naar</T>
                : <T variant="caption">Geen mailapp? Mail naar</T>}
              <T selectable variant="label" color={colors.accent}>{PRIVACY_CONTACT}</T>
            </View>
          </>}
        </ScrollView>
      </View>
    </Modal>}
  </>;
}
