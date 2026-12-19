import React, {useEffect, useRef} from 'react';
import {Animated, Easing, Platform, Pressable, View} from 'react-native';
import Svg, {Circle, Ellipse, G, Path} from 'react-native-svg';
import {useReduceMotion} from '../state/feedback';
import {Button,Screen,T} from './UI';
import {IntroAnimation} from './IntroAnimation';
import {ReadingAward} from './ReadingAward';
import {ui,colors} from '../design';

function Pine({x,y,h,ink}:{x:number;y:number;h:number;ink:string}) {
  return <G transform={`translate(${x} ${y}) scale(${h/50})`}>
    <Path d="M-1 0V-12H-12L-6-23H-10L-4-34H-7L0-50L7-34H4L10-23H6L12-12H1V0Z" fill={ink}/>
  </G>;
}

// De zon komt eenmaal op tussen de bladzijden. De timer van een oefening loopt hier nooit.
export function BookSunrise({height=164}:{height?:number}) {
  const reduce=useReduceMotion();
  const rise=useRef(new Animated.Value(0)).current;
  useEffect(()=>{
    if(reduce){rise.setValue(1);return;}
    const motion=Animated.timing(rise,{toValue:1,duration:2350,easing:Easing.inOut(Easing.cubic),useNativeDriver:Platform.OS!=='web'});
    motion.start();
    return ()=>motion.stop();
  },[reduce,rise]);
  return <View style={{width:'100%',height,alignSelf:'center',overflow:'hidden'}} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    <Animated.View style={{position:'absolute',width:'100%',height:'100%',opacity:rise.interpolate({inputRange:[0,.55,1],outputRange:[0,1,1]}),transform:[{translateY:rise.interpolate({inputRange:[0,1],outputRange:[height*.34,0]})}]}}>
      <Svg width="100%" height="100%" viewBox="0 0 320 180">
        <Circle cx="160" cy="58" r="55" fill="#FDC64B" opacity={0.10}/>
        <Circle cx="160" cy="58" r="44" fill="#FDC64B" opacity={0.19}/>
        <Circle cx="160" cy="58" r="34" fill="#FFCA59"/>
        <Path d="M134 49Q143 29 164 32" fill="none" stroke="#FFE397" strokeWidth="4" strokeLinecap="round"/>
      </Svg>
    </Animated.View>
    <Svg width="100%" height="100%" viewBox="0 0 320 180">
      <Ellipse cx="160" cy="162" rx="112" ry="7" fill="#092E27" opacity={.32}/>
      <Path d="M33 95Q74 37 120 67L138 78Q168 92 197 61Q231 34 287 97L160 142Z" fill="#6BAE9C"/>
      <Path d="M42 96Q94 45 169 99Q213 72 271 80L257 115L160 146Z" fill="#399384"/>
      <Path d="M31 94Q59 56 105 93T195 93Q232 56 291 96L160 151Z" fill="#11594D"/>
      {[[51,99,51],[69,103,71],[87,104,41],[222,92,40],[241,94,58],[262,99,72],[280,95,34]].map(([x,y,h],i)=><Pine key={x} x={x} y={y} h={h} ink={i%2?'#0B493E':'#21816E'}/>)}

      <Path d="M24 96Q97 97 160 121Q223 95 296 96L278 152Q219 142 168 165Q160 171 152 165Q101 142 42 152Z" fill="#082F2B" stroke="#52B399" strokeWidth="3" strokeLinejoin="round"/>
      <Path d="M31 93Q109 83 160 119Q211 83 289 93L272 146Q218 136 160 161Q102 136 48 146Z" fill="#B7DCCC"/>
      <Path d="M40 89Q100 77 160 116Q220 77 280 89L267 140Q208 128 160 159Q112 128 53 140Z" fill="#E0ECE0"/>
      <Path d="M46 83Q106 69 160 115L160 158Q103 121 60 134Z" fill="#FFF9E8"/>
      <Path d="M160 115Q214 69 274 83L260 134Q217 121 160 158Z" fill="#F3E9CB"/>
      <Path d="M160 115Q204 87 243 89L240 126Q193 129 160 158Z" fill="#FFF8E4"/>
      <Path d="M160 115V157" stroke="#C1B58F" strokeWidth="1.5"/>
      {[0,1,2].map(n=><G key={n} transform={`translate(0 ${n*10})`} stroke="#A2BDA4" strokeWidth="2" fill="none" strokeLinecap="round">
        <Path d={n===2?'M74 98Q95 96 118 105':'M74 98Q108 95 143 117'}/>
        <Path d={n===2?'M177 117Q198 104 212 102':'M177 117Q206 98 239 98'}/>
      </G>)}
      <Path d="M209 128L205 153L214 147L220 153L224 126Z" fill="#E98C45"/>
      <Path d="M209 128L213 93L228 90L224 126Z" fill="#FDC64B"/>
      <Path d="M31 47v12m-6-6h12M289 53v8m-4-4h8" stroke="#FFCF6A" strokeWidth="2" strokeLinecap="round"/>
      <Circle cx="86" cy="54" r="2" fill="#FDC64B"/><Circle cx="248" cy="21" r="2" fill="#FDC64B"/>
    </Svg>
    <Animated.View style={{position:'absolute',width:'100%',height:'100%',opacity:rise,transform:[
      {translateY:rise.interpolate({inputRange:[0,1],outputRange:[14,0]})},
      {translateX:rise.interpolate({inputRange:[0,1],outputRange:[-18,0]})}]}}>
      <Svg width="100%" height="100%" viewBox="0 0 320 180">
        <Path d="M92 32q7-2 12 5q2-9 12-10M206 29q4-1 7 3q2-6 7-6M220 42q5-1 9 3q2-6 8-7" fill="none" stroke="#CEECDD" strokeWidth="2.4" strokeLinecap="round"/>
      </Svg>
    </Animated.View>
  </View>;
}

export function LessonMarks({days,current}:{days:number[];current:number}) {
  return <View style={{flexDirection:'row',gap:7}} accessible accessibilityLabel={`${days.length} van 28 lessen gehaald`}>
    {[0,1,2,3].map(week=><View key={week} style={{flexDirection:'row',flex:1,gap:3}}>
      {Array.from({length:7},(_,i)=>{
        const d=week*7+i+1;
        return <View key={d} style={{flex:1,height:14,borderRadius:3,backgroundColor:days.includes(d)?(current===d?ui.yellow:'#9FDBBD'):'#3B685B'}}/>;
      })}
    </View>)}
  </View>;
}

const labels=['Zonsopkomst','Week 1','Week 2','Week 3','Finale'];
export function SunriseScreen({onBack,initial=0}:{onBack:()=>void;initial?:number}) {
  const [play,replay]=React.useState(0);
  const [week,choose]=React.useState(initial);
  const [intro,show]=React.useState(false);
  const reduce=useReduceMotion();
  const close=React.useCallback(()=>show(false),[]);
  return <View style={{flex:1}}>
    <Screen style={{maxWidth:550,gap:16}}>
      <T variant="title" accessibilityRole="header">Animaties</T>
      <View style={{backgroundColor:week?'#07352F':ui.forest,borderRadius:28,overflow:'hidden'}}>
        {week?<ReadingAward key={week+'-'+play} week={week}/>:<BookSunrise key={play} height={236}/>}
        <View style={{paddingHorizontal:18,paddingTop:12,paddingBottom:22,gap:6}}>
          <T variant="title" color={ui.onForest} style={{textAlign:'center'}}>{week===4?'De gouden beker':week?'Medaille van week '+week:'De zonsopkomst'}</T>
          <T variant="caption" color={ui.onForestMuted} style={{textAlign:'center'}}>{week?'Na les '+week*7+' van de leerweg':'Bij je eerste bezoek en na een dagles'}</T>
        </View>
      </View>
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:6}}>
        {labels.map((label,i)=><Pressable key={label} accessibilityRole="button" accessibilityState={{selected:week===i}} onPress={()=>{choose(i);replay(n=>n+1);}}
          style={{flexGrow:1,alignItems:'center',justifyContent:'center',minHeight:44,borderRadius:22,paddingHorizontal:12,backgroundColor:week===i?ui.forest:ui.forestSoft}}>
          <T variant="label" style={{fontSize:14}} color={week===i?ui.onForest:colors.ink}>{label}</T>
        </Pressable>)}
      </View>
      {reduce?<T variant="caption" color={ui.muted}>Je apparaat staat op minder beweging. Daarom zie je de illustraties zonder animatie.</T>:<>
        <Button title="Speel opnieuw" icon="refresh" onPress={()=>replay(n=>n+1)}/>
        <Button title="Bekijk de boekopening" secondary icon="book" onPress={()=>show(true)}/>
      </>}
      <Button title="Terug naar Snellezer" secondary onPress={onBack}/>
    </Screen>
    {intro&&<IntroAnimation replay ready onFinish={close}/>}
  </View>;
}
