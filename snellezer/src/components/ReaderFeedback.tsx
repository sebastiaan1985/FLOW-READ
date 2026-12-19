import React, {useState} from 'react';
import {Linking, Modal, Platform, Pressable, ScrollView, View} from 'react-native';
import {PRIVACY_CONTACT} from '../data/privacy';
import {colors, ui} from '../design';
import {useApp} from '../state/AppProvider';
import {Card, Icon, IconButton, Row, T} from './UI';

const topics = [
  {title:'Ik heb een idee', hint:'Wat zou je graag kunnen doen?', icon:'Lightbulb'},
  {title:'Er gaat iets mis', hint:'Waar liep je vast en wat verwachtte je?', icon:'flag'},
  {title:'Dit helpt me', hint:'Wat moeten we zeker houden?', icon:'heart'},
] as const;

export function ReaderFeedback(){
  const {state} = useApp();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  if (state.kidsMode || state.profile.ageGroup === 'child') return null;

  const close = () => { setOpen(false); setFailed(false); };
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
    <Card onPress={()=>setOpen(true)} accessibilityLabel="Geef feedback"
      style={{flexDirection:'row', alignItems:'center', padding:16, gap:12, backgroundColor:ui.forestSoft, borderWidth:0}}>
      <Icon name="MessagesSquare" color={colors.accent} size={25}/>
      <View style={{flex:1, gap:2}}>
        <T variant="label" color={colors.accent}>Geef feedback</T>
        <T variant="caption">Maak Snellezer samen met andere lezers beter.</T>
      </View>
      <Icon name="chevron" color={colors.accent} size={18}/>
    </Card>
    {open && <Modal transparent visible onRequestClose={close}>
      <View accessibilityViewIsModal style={{flex:1, backgroundColor:ui.forest+'99', alignItems:'center', justifyContent:'center', paddingHorizontal:16, paddingVertical:48}}>
        <ScrollView style={{width:'100%', maxWidth:460, flexGrow:0, backgroundColor:colors.bg, borderRadius:26}}
          contentContainerStyle={{padding:18, gap:14}}>
          <Row>
            <T accessibilityRole="header" variant="heading" style={{flex:1, fontSize:22}}>Wat wil je delen?</T>
            <IconButton name="close" label="Feedback sluiten" onPress={close}/>
          </Row>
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
        </ScrollView>
      </View>
    </Modal>}
  </>;
}
