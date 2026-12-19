import React,{useEffect,useRef,useState} from 'react';
import {Animated,Easing,Image,Platform,StyleSheet,View} from 'react-native';
import Svg,{Circle,Defs,Ellipse,LinearGradient,Path,RadialGradient,Stop} from 'react-native-svg';
import {Icon} from './UI';
import {useReduceMotion} from '../state/feedback';

const medal=require('../../assets/motion/medaille.png');
const cup=require('../../assets/motion/trofee.png');
const gold=['#FFD273','#FFF2B3','#DC9142','#74DEC1'];
const sparkle='M12 0Q13 10.7 24 12Q13 13.3 12 24Q11 13.3 0 12Q11 10.7 12 0';
const star='M12 1L15.4 8.2L23.5 9.5L17.6 15.1L19 23L12 19L5 23L6.4 15.1L.5 9.5L8.6 8.2Z';
const dark='#07352F';
const native=Platform.OS!=='web';
const trees=[[4,192,87],[19,194,61],[32,198,45],[57,205,49],[69,207,33],[82,208,23],[273,210,29],[298,206,49],[312,201,35],[324,198,67],[346,197,92],[360,200,70]];

function Forest(){
  return <Svg width="100%" height="100%" viewBox="0 0 360 236" preserveAspectRatio="none">
    <Defs>
      <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor="#062D2D"/><Stop offset=".54" stopColor="#0A675A"/><Stop offset="1" stopColor="#CCB471"/>
      </LinearGradient>
      <RadialGradient id="halo">
        <Stop stopColor="#FFE7A0" offset="0" stopOpacity=".84"/><Stop stopColor="#EDBA5B" offset="1" stopOpacity="0"/>
      </RadialGradient>
    </Defs>
    <Path d="M0 0H360V236H0Z" fill="url(#sky)"/>
    <Ellipse cx="180" cy="147" rx="157" ry="125" fill="url(#halo)"/>
    <Path d="M0 133L43 106Q48 103 52 106L104 135L130 126L185 153L223 130L246 140L301 108L334 122L360 102V236H0Z" fill="#6BA98B"/>
    <Path d="M0 128Q60 113 124 157L153 148L208 172L311 122L360 137V236H0Z" fill="#398577"/>
    <Path d="M0 129Q51 133 102 168L154 183L249 163Q317 129 360 126V236H0Z" fill="#175F53"/>
    <Path d="M0 162Q46 148 132 185Q265 186 360 153V236H0Z" fill="#104B40"/>
    {trees.map(([x,y,h])=><Path key={x} transform={'translate('+x+' '+y+') scale('+h/50+')'} fill={dark} d="M0-50L7-31L4-33L11-20L6-23L15-7L2-10L2 2H-2L-2-10L-15-7L-6-23L-11-20L-4-33L-7-31Z"/>)}
    <Path d="M0 179C65 179 110 210 184 197C238 184 304 193 360 171V236H0Z" fill={dark}/>
    <Path d="M188 196C222 199 154 201 165 205C177 209 235 207 224 216C219 222 173 226 179 236H140C140 223 214 219 211 215C206 210 156 211 158 205C160 200 215 200 188 196Z" fill="#DBAC54"/>
    {Array.from({length:39},(_,i)=><Circle key={i} cx={(i*137+6)%360} cy={(i*47+7)%113} r={i%3===0?1:.6} fill="#FFF2C8" opacity={.38+i%5*.11}/>)}
  </Svg>;
}

type Clock=Animated.Value;
function progress(clock:Clock,inputRange:number[],outputRange:number[]){
  return clock.interpolate({inputRange,outputRange,extrapolate:'clamp'});
}

// Een korte waaier rond de prijs. De vallende blaadjes blijven binnen de illustratie.
function Fleck({i,t,final}:{i:number;t:Clock;final:boolean}){
  const side=i%2?1:-1;
  const offset=(Math.sin(i*12.98)*.5+.5);
  const start=.19+(i%6)*.022;
  const end=.77+.2*offset;
  const x=side*(74+79*offset);
  const mid=start+(end-start)*(.27+.15*offset);
  const y=-10-((i*31+7)%96);
  const rotation=progress(t,[start,end],[0,1]).interpolate({inputRange:[0,1],outputRange:['0deg',side*(290+i%5*60)+'deg']});
  return <Animated.View style={{position:'absolute',top:116,left:'50%',
    opacity:progress(t,[start,start+.06,end-.14,end],[0,1,1,0]),
    transform:[
      {translateX:progress(t,[start,mid,end],[0,x*.83,x])},
      {translateY:progress(t,[start,start+.08,mid,mid+.08,end],[12,y*.6,y,y+6,137])},
      {rotate:rotation},{scaleX:progress(t,[start,mid,mid+.09,end],[1,.15,1,.4])}
    ]}}>
      <View style={{width:final?7:5,height:final?12:9,backgroundColor:gold[i%4],borderTopLeftRadius:7,borderBottomRightRadius:7}}/>
  </Animated.View>;
}
function Twinkle({t,x,y,delay,size}:{t:Clock;x:number;y:number;delay:number;size:number}){
  return <Animated.View style={{position:'absolute',left:'50%',top:y,marginLeft:x-size/2,
    transform:[{scale:progress(t,[delay,delay+.06,delay+.17],[0,1,0])}]}}>
    <Svg width={size} height={size} viewBox="0 0 24 24"><Path d={sparkle} fill="#FFF8CB"/></Svg>
  </Animated.View>;
}

export function ReadingAward({week,play=true}:{week:number;play?:boolean}){
  const final=week===4;
  const reduce=useReduceMotion();
  const [loaded,setLoaded]=useState(false);
  const [unavailable,fail]=useState(false);
  const t=useRef(new Animated.Value(play?0:1)).current;
  const size=final?156:136;
  useEffect(()=>{
    if(!play||reduce){t.setValue(1);return;}
    if(!loaded)return;
    const motion=Animated.timing(t,{toValue:1,duration:final?3150:2480,easing:Easing.linear,useNativeDriver:native});
    motion.start();
    return ()=>motion.stop();
  },[play,loaded,t,reduce,final]);
  const active=play&&!reduce;
  return <View style={s.scene} pointerEvents="none" accessible accessibilityLabel={final?'Gouden beker voor 28 lessen':'Gouden medaille voor week '+week}>
    <View style={StyleSheet.absoluteFill}><Forest/></View>
    <Animated.View style={{position:'absolute',top:114,width:0,height:0,
      opacity:progress(t,[0,.24,.63,1],[0,.60,.28,.19]),
      transform:[{rotate:t.interpolate({inputRange:[0,1],outputRange:['-17deg','8deg']})}]}}>
      <Svg style={{position:'absolute',left:-170,top:-170}} width={340} height={340} viewBox="0 0 340 340">
        <Defs><RadialGradient id="rays">
          <Stop offset="0" stopColor="#FFE18D" stopOpacity=".9"/>
          <Stop offset=".39" stopColor="#FFE18D" stopOpacity=".8"/>
          <Stop offset=".76" stopColor="#FFE18D" stopOpacity="0"/>
        </RadialGradient></Defs>
        <Circle cx="170" cy="170" r="152" fill="url(#rays)" opacity=".25"/>
        {Array.from({length:18},(_,i)=><Path key={i} d="M170 170L160 72L180 72Z" fill="#FFE397" opacity={i%2?.22:.34} transform={'rotate('+(i*20)+' 170 170)'}/>)}
      </Svg>
    </Animated.View>
    {active&&Array.from({length:final?32:10+week*4},(_,i)=><Fleck i={i} t={t} final={final} key={i}/>)}
    <Animated.View style={{position:'absolute',top:final?37:49,
      opacity:progress(t,[0,.1],[0,1]),
      transform:[{perspective:540},{translateY:progress(t,[0,.08,.19,.235,.30,.40,1],[79,28,-6,-8,2,0,0])},
        {rotateY:t.interpolate({inputRange:[0,.16,.28,.39,1],outputRange:['-69deg','9deg','-4deg','0deg','0deg']})},
        {scale:progress(t,[0,.11,.21,.32,.4],[.42,.84,1.055,.99,1])}]}}>
       {unavailable?<Icon name="trophy" size={size} color="#FFDB7C"/>:<Image source={final?cup:medal} onError={()=>fail(true)} onLoadEnd={()=>setLoaded(true)} fadeDuration={0} style={{width:size,height:size}}/>}
    </Animated.View>
    <View style={{position:'absolute',top:11,flexDirection:'row',gap:6}}>
      {Array.from({length:week},(_,i)=>{
        const d=.32+i*.08;
        return <Animated.View key={i} style={{transform:[{translateY:Math.abs(i-(week-1)/2)*4},{scale:progress(t,[d,d+.065,d+.12],[0,1.24,1])}]}}>
          <Svg width={20} height={20} viewBox="0 0 24 24"><Path d={star} fill="#FFD067" stroke="#FFECB0" strokeWidth="1.1"/></Svg>
        </Animated.View>;
      })}
    </View>
    {active&&<><Twinkle t={t} x={-43} y={52} delay={.27} size={29}/><Twinkle t={t} x={54} y={112} delay={.53} size={20}/><Twinkle t={t} x={-77} y={106} delay={.61} size={14}/><Twinkle t={t} x={37} y={51} delay={.72} size={21}/></>}
  </View>;
}
const s=StyleSheet.create({scene:{height:236,width:'100%',overflow:'hidden',alignItems:'center',backgroundColor:dark}});
