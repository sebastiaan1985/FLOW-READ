import React,{useMemo,useState} from 'react';
import {View,Text,useWindowDimensions} from 'react-native';
import {T} from './UI';
import {ReadingText} from './ReadingText';
import {colors,fonts,ui,themed,readingIsDark,readingInk,readingAccent,readingFont,readingEmphasis} from '../design';
import type {ReadingSettings,ExerciseMode} from '../types';
import {fixationWindow,recognitionIndex,phraseLength,flowPages} from './trainingModel';

/**
 * Het leesvlak van de tempo-oefeningen. Het tekent alleen opnieuw als de woorden of de plek veranderen,
 * niet bij elke tik van de klok, zodat woordgroepen zonder haperen wisselen.
 */
export const PacedReadingStage=React.memo(function PacedReadingStage({mode,words,cursor,chunk,settings,wide,groupTarget,breaks}:{mode:ExerciseMode;words:string[];cursor:number;chunk:number;settings:ReadingSettings;wide:boolean;groupTarget?:number;/** Woordnummers waar een nieuwe alinea begint (alleen voor Rustig ritme). */breaks?:number[]}) {
  const [area,setArea]=useState<{w:number;h:number}|null>(null);
  // Rustig ritme vult eerst ruim en meet dan; loopt de tekst over de rand, dan passen er wat minder tekens op een regel.
  const [shrink,setShrink]=useState(1);
  const dark=readingIsDark(settings);
  const ink=readingInk(settings);
  const accent=readingAccent(settings);
  const font=readingFont(settings);
  const emphasis=readingEmphasis(settings);
  const size=settings.enabled?settings.fontSize+8:wide?42:30;
  const current=words.slice(cursor,cursor+chunk);
  // Een woordgroep lees je in één blik, dus hij past altijd op één regel: bij een lange groep wordt de letter kleiner.
  const {width:screen,height:screenHeight}=useWindowDimensions();
  const room=Math.min(screen,940)-(wide?60:44)-24;
  // Eén vaste lettergrootte voor de hele tekst: berekend op de langste woordgroep, zodat de letters niet per groep verspringen.
  const longest=useMemo(()=>{if(mode!=='chunks')return 0;let max=0;for(let i=0;i<words.length;){const n=Math.max(1,phraseLength(words,i,groupTarget??chunk));max=Math.max(max,words.slice(i,i+n).join(' ').length);i+=n;}return max;},[words,mode,groupTarget]);
  const fit=Math.max(18,Math.min(size,room/(Math.max(1,mode==='chunks'?longest:current.join(' ').length)*(font===fonts.body?.56:.62))));
  if(mode==='fixation') {
    const row=fixationWindow(words,cursor,chunk);
    return <View style={{width:'100%',gap:26}}>
      <T variant="caption" style={{textAlign:'center'}}>Twee blikken per regel · volg het gemarkeerde punt</T>
      <View style={{flexDirection:'row',gap:12}}>{row.groups.map((group,i)=><View key={i} style={{flex:1,gap:18,alignItems:'center',paddingVertical:28,paddingHorizontal:4,borderRadius:20,backgroundColor:i===row.active?ui.forestSoft:'transparent',borderWidth:1,borderColor:i===row.active?colors.accent:'transparent'}}>
        <View style={{width:8,height:8,borderRadius:4,backgroundColor:i===row.active?colors.accent:ui.track}}/>
        <ReadingText text={group.join(' ')||' '} settings={settings} style={{fontSize:Math.min(size,wide?31:23),lineHeight:wide?48:36,textAlign:'center',color:i===row.active?colors.accent:ink}}/>
      </View>)}</View>
      <T variant="caption" style={{textAlign:'center'}}>Regel {Math.floor(row.rowStart/(chunk*2))+1} van {Math.ceil(words.length/(chunk*2))}</T>
    </View>;
  }
  if(mode==='flow') {
    // Een gewone bladzijde met alinea's en koppen. De markering is zacht en gewoon van gewicht; wat je las blijft staan, iets lichter.
    // De bladzijde wordt gevuld op basis van de gemeten ruimte, zodat hij het scherm vult zonder dat er tekst wegvalt.
    const body=settings.enabled?settings.fontSize:wide?23:20;
    const line=body*(settings.enabled?settings.lineHeight:1.8),gap=Math.round(body*.7);
    // Gemiddelde letterbreedte: Figtree is smal, OpenDyslexic breed. Liever een regel te weinig dan tekst die wegvalt.
    const charWidth=font===fonts.body?.44:font===fonts.dyslexic?.58:.54;
    const pages=area?flowPages(words,breaks??[],{charsPerLine:Math.max(12,Math.floor(area.w/(body*charWidth)*shrink)),lines:Math.max(4,Math.floor(area.h/line)),gapLines:gap/line}):null;
    const page=pages?.find(p=>cursor>=p.from&&cursor<p.to)??pages?.[pages.length-1];
    return <View style={{width:'100%',flex:1,minHeight:200}} onLayout={e=>{const {width:w,height:h}=e.nativeEvent.layout;if(!area||Math.abs(area.w-w)>2||Math.abs(area.h-h)>2){setArea({w,h});setShrink(1);}}}>
      <View onLayout={e=>{if(area&&e.nativeEvent.layout.height>area.h+1&&shrink>.6)setShrink(v=>v*.94);}}>{page&&page.paragraphs.map(par=><Text key={par.from} style={{fontFamily:font,...(par.heading?emphasis:{}),fontSize:par.heading?body+2:body,lineHeight:line,color:ink,marginBottom:gap}}>{words.slice(par.from,par.to).map((word,i)=>{
        const index=par.from+i,active=index>=cursor&&index<cursor+chunk;
        return <Text key={index} style={{opacity:index<cursor?.5:1,backgroundColor:active?(dark?'#1F3A33':'#E3EFE8'):'transparent',borderRadius:4}}>{word}{index<par.to-1?' ':''}</Text>;
      })}</Text>)}</View>
    </View>;
  }
  if(mode==='forward') {
    const pageSize=chunk*8,pageStart=Math.floor(cursor/pageSize)*pageSize;
    const page=words.slice(pageStart,pageStart+pageSize);
    return <View style={{width:'100%',gap:20}}><T variant="caption" style={{textAlign:'center'}}>Blijf bij de markering. Gelezen woorden verdwijnen.</T><Text style={{fontFamily:font,fontSize:wide?27:22,lineHeight:wide?52:42,color:ink}}>{page.map((word,i)=>{
      const index=pageStart+i,active=index>=cursor&&index<cursor+chunk;
      return <Text key={index} style={{color:index<cursor?'transparent':active?accent:ink,backgroundColor:active?(dark?'#253C30':'#E7F0EB'):'transparent',fontFamily:font,...(active?emphasis:{})}}>{word} </Text>;
    })}</Text></View>;
  }
  if(mode==='chunks')return <View style={{width:'100%',alignItems:'center',gap:28}}><T variant="caption">Neem de hele woordgroep in één blik op.</T><Text numberOfLines={1} style={{fontFamily:font,fontSize:fit,lineHeight:fit*1.6,textAlign:'center',color:ink}}>{current.map((word,i)=><Text key={i} style={i===Math.floor(current.length/2)?{color:accent,...emphasis}:undefined}>{i?' ':''}{word}</Text>)}</Text><View style={styles.marker}/></View>;
  // A fixed center column keeps the recognition letter still as words change.
  const word=current[0]||'',letters=Array.from(word),pivot=recognitionIndex(word);
  return <View style={{width:'100%',gap:22,alignItems:'center'}}><View style={styles.marker}/>{chunk===1?<View style={{flexDirection:'row',width:'100%',alignItems:'center',minHeight:80}}>
    <Text numberOfLines={1} adjustsFontSizeToFit style={{flex:1,textAlign:'right',fontFamily:font,fontSize:size,color:ink}}>{letters.slice(0,pivot).join('')}</Text>
    <Text style={{...emphasis,fontSize:size,color:accent}}>{letters[pivot]||''}</Text>
    <Text numberOfLines={1} adjustsFontSizeToFit style={{flex:1,textAlign:'left',fontFamily:font,fontSize:size,color:ink}}>{letters.slice(pivot+1).join('')}</Text>
  </View>:<ReadingText text={current.join(' ')} settings={settings} style={{fontSize:fit,lineHeight:fit*1.6,textAlign:'center',color:accent}}/>}<View style={styles.marker}/><T variant="caption">{chunk===1?'Houd je blik bij de gekleurde letter.':'Houd je blik in het midden van de woordgroep.'}</T></View>;
});

const styles=themed(()=>({marker:{width:2,height:16,borderRadius:2,backgroundColor:'#9AAA9F'}}));
