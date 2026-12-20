import React from 'react';
import {View} from 'react-native';
import Svg,{G,Path,Circle,Rect,Defs,LinearGradient,Stop} from 'react-native-svg';
import {LogoTile,Wordmark} from '../components/Logo';
import {isDark,ui} from '../design';
import type {Method} from './policy';

export function MethodIcon({method,color}:{method:Method;color:string}){
 switch(method){
  case "x": return <Svg width={21} height={21} viewBox="0 0 24 24" fill={color}><Path d="M18.9 2h3.2l-7.35 8.4L23.4 22h-6.77l-5.31-6.96L5.23 22H2.01l7.8-8.92L1.51 2h6.94l4.8 6.35L18.9 2zm-1.12 17.96h1.77L7.49 3.93H5.6z"/></Svg>;
  case "facebook": return <Svg width={21} height={21} viewBox="0 0 24 24" fill={color}><Circle cx="12" cy="12" r="12" fill="#0866ff"/><Path fill="white" d="M13.9 23.85v-8.5h2.8l.53-3.42H13.9V9.71c0-.94.47-1.85 1.96-1.85h1.51V4.95s-1.37-.24-2.68-.24c-2.74 0-4.53 1.66-4.53 4.66v2.56H7.12v3.42h3.04v8.5q1.87.3 3.74 0"/></Svg>;
  case "google": return <Svg width={21} height={21} viewBox="0 0 48 48" fill={color}><Path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
      <Path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
      <Path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
      <Path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></Svg>;
  case "apple": return <Svg width={21} height={21} viewBox="0 0 24 24" fill={color}><Path d="M17.05 12.54c-.03-2.88 2.35-4.28 2.46-4.35-1.35-1.97-3.44-2.24-4.17-2.26-1.76-.18-3.46 1.05-4.36 1.05-.93 0-2.31-1.03-3.82-1-1.94.03-3.75 1.15-4.75 2.89-2.06 3.56-.53 8.79 1.45 11.67.99 1.41 2.14 2.99 3.65 2.93 1.47-.06 2.02-.94 3.79-.94 1.75 0 2.28.94 3.81.91 1.58-.03 2.57-1.42 3.52-2.84 1.14-1.62 1.6-3.22 1.62-3.3-.04-.01-3.17-1.21-3.2-4.76zM14.2 4.04C15 3.04 15.54 1.67 15.39.3c-1.16.05-2.6.8-3.42 1.76-.74.87-1.4 2.29-1.23 3.61 1.29.1 2.62-.65 3.46-1.63z" transform="translate(1 0)"/></Svg>;
  case "email": return <Svg width={21} height={21} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8}><Rect x="2" y="4.5" width="20" height="15" rx="3"/><Path d="M3 6l9 7 9-7"/></Svg>;
 }
}

function forest(y:number,m:number,h:number,fill:string){
 let seed=21;
 function rand(){seed=(seed*16807)%2147483647;return seed/2147483647;}
 let d='';
 for(let x=-6;x<410;x+=3+rand()*6){
  const k=h*(.15+rand()*.85)*Math.pow(Math.abs(x-200)/200,.75)/50;
  const ground=y+Math.sin(x*.058)*4+m*Math.sin(Math.PI*x/400);
  d+='M'+x+' '+ground+' '+[[-11,-6],[-4,-18],[-9,-17],[-3,-29],[-7,-28],[0,-50],[7,-28],[3,-29],[9,-17],[4,-18],[11,-6]].map(([a,b])=>(x+a*k)+' '+(ground+b*k)).join(' ')+'Z';
 }
 return <Path fill={fill} d={d}/>;
}
const trees=<G>{forest(116,40,36,'#519b8e')}{forest(144,26,70,'#22766c')}{forest(168,14,65,'#095953')}</G>;

export function LoginArt({height}:{height:number}){
 const dark=isDark(), glow=dark?'#FFF3C6':'#FFCB54';
 return <View style={{height,alignItems:'center'}} accessible={false}>
  <Svg width="100%" height="100%" viewBox="0 0 400 220" preserveAspectRatio="none">
   <Defs><LinearGradient id="sky" x1="0%" y1="0%" x2="0%" y2="70%">
    <Stop offset="0" stopColor={dark?'#123238':'#E2F4EE'}/>
    <Stop offset="1" stopColor={dark?'#326461':'#FFEFC6'}/>
   </LinearGradient></Defs>
   <Rect width="400" height="220" fill="url(#sky)"/>
   <Circle cx="200" cy="104" r="45" fill={glow} opacity={.13}/>
   <Circle cx="200" cy="104" r="36" fill={glow} opacity={.23}/>
   <Circle cx="200" cy="104" r="27" fill={glow}/>
<G fill="none" stroke={dark?'#eef3f1':'#094b49'} strokeWidth="1.45" strokeLinecap="round"><Path d="M238 82q6-1 9 4 2-6 7-7m1-9q4-1 6 2 2-4 5-5m3 14q3-1 5 2 1-3 4-4"/></G>
<Path fill="#9dcabc" d="M0 99 Q25 75 58 86 T130 103 Q153 101 184 118 L218 118 Q235 112 261 107 T347 76 Q378 65 400 81 V200H0Z"/>
<Path fill="#71b4a1" d="M0 89 Q28 83 63 102 T135 113 L187 129L208 134 Q242 112 289 111 T400 86 V195 H0Z"/>
<Path fill="#519b8e" d="M0 105Q75 122 131 129L194 143Q267 127 306 126T400 100V198H0Z"/>
<Path fill="#22766c" d="M0 133Q62 121 130 153T275 151T400 120V206H0Z"/>
{trees}
<Path fill="#095953" d="M0 146Q64 143 122 164T264 164Q330 150 400 139V220H0Z"/>
<Path fill={ui.page} d="M0 156 Q91 148 196 194 Q289 151 400 156 V222H0Z"/>
<G transform="translate(82 54) scale(.737 .89)">
<Path d="M24 96Q97 97 160 121Q223 95 296 96L278 152Q219 142 168 165Q160 171 152 165Q101 142 42 152Z" fill="#082F2B" stroke="#52B399" strokeWidth="3" strokeLinejoin="round"/>
      <Path d="M31 93Q109 83 160 119Q211 83 289 93L272 146Q218 136 160 161Q102 136 48 146Z" fill="#B7DCCC"/>
      <Path d="M40 89Q100 77 160 116Q220 77 280 89L267 140Q208 128 160 159Q112 128 53 140Z" fill="#E0ECE0"/>
      <Path d="M46 83Q106 69 160 115L160 158Q103 121 60 134Z" fill="#FFF9E8"/>
      <Path d="M160 115Q214 69 274 83L260 134Q217 121 160 158Z" fill="#F3E9CB"/>
      <Path d="M160 115Q204 87 243 89L240 126Q193 129 160 158Z" fill="#FFF8E4"/>
      <Path d="M160 115V157" stroke="#C1B58F" strokeWidth="1.5"/>

<G fill="none" stroke="#9eb7a2" strokeWidth="2.1" strokeLinecap="round">
<Path d="M74 98Q108 95 143 117M77 108Q108 105 143 127M80 118Q99 117 117 125M177 117Q206 98 239 98M177 127Q206 108 236 108M177 137Q195 125 213 122"/></G>
<Path d="M209 128L205 153L214 147L220 153L224 126Z" fill="#E58837"/><Path d="M209 128L213 93L228 90L224 126Z" fill="#FDC64B"/>
</G>
  </Svg>
  <View style={{position:'absolute',top:height*.075,flexDirection:'row',gap:8,alignItems:'center'}}>
   <LogoTile size={height>185?32:26}/><Wordmark size={height>185?25:21}/>
  </View>
 </View>;
}
