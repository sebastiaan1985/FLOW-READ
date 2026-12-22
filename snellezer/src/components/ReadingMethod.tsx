import React, {useState} from 'react';
import {Linking, Pressable, View} from 'react-native';
import {Card, Icon, Row, T} from './UI';
import {colors, ui} from '../design';

const principles = [
  {title:'1. Meet eerst, oefen daarna',text:'Een begintest meet jouw eigen leestempo én tekstbegrip. In 28 korte lessen oefen je verschillende leesstrategieën en vergelijk je op dag 7, 14, 21 en 28 je metingen.'},
  {title:'2. Tempo volgt begrip',text:'Sneller lezen kost soms begrip. Daarom past Snellezer het oefentempo stapsgewijs aan je antwoorden aan. Bij weinig begrip gaat het tempo omlaag; pas na herhaaldelijk goed begrip gaat het omhoog.'},
  {title:'3. Lees met een doel',text:'Verken de opbouw, stel vragen, lees gericht en vertel de kern na (zoals bij SQ3R). Gebruik skimmen voor overzicht en lees nauwkeuriger als details ertoe doen. Teruglezen mag als je iets niet begrijpt.'},
  {title:'4. Onthoud door actief te oefenen',text:'Met korte, gespreide lessen, begripsvragen en het terughalen van informatie oefen je niet alleen tempo, maar ook wat je onthoudt. Onderzoek ondersteunt actief ophalen en gespreid leren.'},
];
const sources = [
  {label:'Rayner e.a. (2016) · Leestempo en tekstbegrip',url:'https://doi.org/10.1177/1529100615623267'},
  {label:'Roediger & Karpicke (2006) · Actief ophalen uit geheugen',url:'https://doi.org/10.1111/j.1467-9280.2006.01693.x'},
  {label:'Dunlosky e.a. (2013) · Effectieve leertechnieken',url:'https://doi.org/10.1177/1529100612453266'},
];

/** Beknopte, openklapbare uitleg bij de leerweg en leesinstellingen. */
export function ReadingMethod(){
  const [expanded,setExpanded]=useState(false);
  return <Card style={{gap:12,backgroundColor:ui.forestSoft,borderWidth:0}}>
    <Pressable accessibilityRole="button" accessibilityLabel="Hoe werkt de Snellezer-methode?" accessibilityState={{expanded}} onPress={()=>setExpanded(v=>!v)} style={{gap:8,minHeight:44}}>
      <Row><Icon name="book" color={colors.accent} size={24}/><T variant="heading" style={{flex:1,fontSize:21}}>Hoe werkt de Snellezer-methode?</T><Icon name={expanded?'minus':'plus'} size={20} color={colors.accent}/></Row>
      <T variant="caption">Niet zo snel mogelijk, maar zo effectief mogelijk lezen. Ontdek de aanpak en de wetenschap erachter.</T>
    </Pressable>
    {expanded&&<View style={{gap:18,paddingTop:6}}>{principles.map(p=><View key={p.title} style={{gap:5}}><T variant="label">{p.title}</T><T color={ui.muted} style={{fontSize:14,lineHeight:22}}>{p.text}</T></View>)}
      <View style={{gap:6}}><T variant="label">Wat weten we wel en niet?</T><T color={ui.muted} style={{fontSize:14,lineHeight:22}}>De onderzoeksliteratuur onderbouwt delen van de aanpak, niet de werking van Snellezer als geheel. Oog- en tempo-oefeningen zijn oefenvormen; ze hebben geen bewezen garantie op een hogere leessnelheid. Resultaten verschillen per persoon en tekst. Je eigen metingen laten zien hoe het bij jou gaat.</T></View>
      <View style={{gap:8}}><T variant="label">Wetenschappelijke bronnen</T>{sources.map(s=><Pressable key={s.url} accessibilityRole="link" onPress={()=>void Linking.openURL(s.url).catch(()=>{})} style={{minHeight:44,justifyContent:'center'}}><Row><T variant="caption" color={colors.accent} style={{flex:1,fontSize:14}}>{s.label}</T><Icon name="external" size={16} color={colors.accent}/></Row></Pressable>)}</View>
    </View>}
  </Card>;
}
