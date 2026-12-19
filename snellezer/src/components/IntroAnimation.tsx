import React, {useEffect, useRef, useState} from 'react';
import {AccessibilityInfo, Animated, Easing, Image, Platform, Pressable, View} from 'react-native';
import Svg,{Defs,LinearGradient,Path,Stop,Ellipse,RadialGradient} from 'react-native-svg';
import {brand, fonts, ui, themed,isDark} from '../design';

const native = Platform.OS !== 'web';
const SIZE = 112; // even groot als het beeldmerk op het opstartscherm (app.json: imageWidth)
const MARK_TILE = require('../../assets/brand/tegel-leeg.png');
const MARK = require('../../assets/brand/s.png');
const PAGE_W=110, PAGE_H=164, PAGES=8;
const binding=require('../../assets/motion/omslag.jpg');
const lines=[.54,.79,.69,.76,.48,.78,.70,.80,.52];
function PageInk({id}:{id:string}){
  return <Svg width="100%" height="100%" viewBox="0 0 110 164">
    <Defs>
      <LinearGradient id={id} x1="0" x2="1" y1="0" y2="0">
        <Stop offset="0" stopColor="#977344" stopOpacity=".4"/>
        <Stop offset=".32" stopColor="#C6A46A" stopOpacity="0"/>
        <Stop offset=".88" stopColor="#FFEDD0" stopOpacity=".13"/>
        <Stop offset="1" stopColor="#AC7C49" stopOpacity=".16"/>
      </LinearGradient>
    </Defs>
    <Path d="M0 0H110V164H0Z" fill={'url(#'+id+')'}/>
    <Path d="M37 24H50L55 19L60 24H73M50 24L55 29L60 24" fill="none" stroke="#C1944E" strokeWidth="1.5"/>
    {lines.map((l,i)=><Path key={i} d={'M17 '+(44+i*9+(i>4?9:0))+'h'+(96*l)} stroke="#7D978B" strokeOpacity=".64" strokeWidth={i===0?3:2} strokeLinecap="round"/>)}
    <Path d="M50 146H60" stroke="#CCA451" strokeWidth="2"/>
  </Svg>;
}
/** Elke bladzijde slaat sneller om dan de vorige: rustig, sneller, vliegensvlug. */
const flipTime = (i: number) => Math.max(42, Math.round(360 * Math.pow(.74, i)));

/** Speelt één keer per keer dat de app opstart. */
let played = false;

/**
 * De opening vertelt in een paar seconden waar Snellezer over gaat: een boek slaat open, de bladzijden slaan om,
 * eerst rustig, dan sneller en tot slot vliegensvlug. Daarna verschijnt het logo. Tikken slaat over; met
 * "beweging verminderen" blijft er alleen een korte overgang over. De app laadt er gewoon onder door.
 */
export function IntroAnimation({ready,onFinish,replay=false}: {ready:boolean;onFinish:()=>void;replay?:boolean}) {
  const [visible, setVisible] = useState(replay||!played);
  useEffect(()=>{if(!visible)onFinish();},[visible,onFinish]);
  const [printed,print]=useState(false);
  const [failed,fail]=useState(false);
  const skipping=useRef(false);
  const gleam=useRef(new Animated.Value(0)).current;
  const cover = useRef(new Animated.Value(0)).current;
  const pages = useRef(Array.from({length: PAGES}, () => new Animated.Value(0))).current;
  const book = useRef(new Animated.Value(1)).current;
  const logo = useRef(new Animated.Value(0)).current;
  const word = useRef(new Animated.Value(0)).current;
  const dot = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const running = useRef<Animated.CompositeAnimation | null>(null);

  const finish = () => { played = true; setVisible(false); };
  const skip = () => { if(skipping.current)return; skipping.current=true; running.current?.stop(); Animated.timing(fade, {toValue: 0, duration: 160, useNativeDriver: native}).start(finish); };

  useEffect(() => {
    if (!visible || !ready) return;
    if(!printed){const timeout=setTimeout(()=>print(true),700);return ()=>clearTimeout(timeout);}
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then(reduce => {
      if (cancelled||skipping.current) return;
      const t = (v: Animated.Value, duration: number, easing = Easing.out(Easing.cubic), toValue = 1) => Animated.timing(v, {toValue, duration, easing, useNativeDriver: native});
      if (reduce) {
        book.setValue(0); [logo, word, dot].forEach(v => v.setValue(1));
        running.current = Animated.sequence([Animated.delay(450), t(fade, 250, Easing.linear, 0)]);
      } else {
        // Elke volgende bladzijde begint als de vorige halverwege is; zo versnelt het omslaan vloeiend.
        let at = 0;
        const flips = pages.map((p, i) => { const d = flipTime(i); const start = at; at += d * .55; return Animated.sequence([Animated.delay(start), t(p, d, Easing.inOut(Easing.quad))]); });
        running.current = Animated.sequence([
          t(gleam, 570, Easing.inOut(Easing.quad)),
          t(cover, 580, Easing.inOut(Easing.cubic)),
          Animated.parallel(flips),
          Animated.delay(65),
          Animated.parallel([t(book, 285, Easing.in(Easing.quad), 0), Animated.sequence([Animated.delay(125), t(logo, 360, Easing.out(Easing.back(1.4)))])]),
          t(word, 225),
          t(dot, 220, Easing.out(Easing.back(2.5))),
          Animated.delay(210),
          t(fade, 260, Easing.in(Easing.quad), 0),
        ]);
      }
      running.current.start(({finished}) => { if (finished) finish(); });
    });
    return () => { cancelled = true; running.current?.stop(); };
  }, [ready, visible, printed]);

  if (!visible) return null;
  // Draaien rond de rug van het boek (de linkerrand van de bladzijde) in plaats van rond het midden.
  const hinge = (v: Animated.Value,width=PAGE_W) => [{perspective: 660}, {translateX: -width / 2}, {rotateY: v.interpolate({inputRange: [0, 1], outputRange: ['0deg', '-180deg']})}, {translateX: width / 2}];
  const shade = (v: Animated.Value) => v.interpolate({inputRange: [0, .5, 1], outputRange: [1, .78, .95]});
  return (
    <Animated.View style={[st.overlay, {opacity: fade}]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Pressable onPress={skip} accessibilityLabel="Sla de opening over" style={st.fill}>
        <Animated.View style={{position:'absolute',top:'50%',marginTop:68,opacity:book,transform:[{scaleX:cover.interpolate({inputRange:[0,1],outputRange:[.56,1]})}]}}>
          <Svg width={290} height={54}>
            <Defs><RadialGradient id="shadow"><Stop offset="0" stopColor="#062D27" stopOpacity=".36"/><Stop offset="1" stopColor="#062D27" stopOpacity="0"/></RadialGradient></Defs>
            <Ellipse cx="145" cy="27" rx="145" ry="25" fill="url(#shadow)"/>
          </Svg>
        </Animated.View>
        <Animated.View style={{width:PAGE_W*2,height:PAGE_H,opacity:book,transform:[
          {translateX:cover.interpolate({inputRange:[0,.34,1],outputRange:[-PAGE_W/2,-PAGE_W*.36,0]})},
          {scale:book.interpolate({inputRange:[0,1],outputRange:[.68,1]})}
        ]}}>
          <Animated.View style={[st.cover,{opacity:cover.interpolate({inputRange:[0,.5,.501,1],outputRange:[0,0,1,1]}),transform:hinge(cover,PAGE_W+3)}]}>
            <View style={st.endpaper}>
              <Svg width={70} height={72} viewBox="0 0 70 72">
                <Ellipse cx="35" cy="31" rx="14" ry="14" fill="#D6A74B"/>
                <Path d="M5 42L19 32L29 37L43 26L65 42V47H5Z" fill="#498675"/>
                <Path d="M6 48Q24 38 34 43T64 42L64 49H6Z" fill="#17554D"/>
                <Path d="M24 55H46" stroke="#C1944E" strokeWidth="1.5"/>
              </Svg>
            </View>
          </Animated.View>
          <View style={st.rightStack}><PageInk id="paper"/></View>
          <View style={{position:'absolute',left:PAGE_W+71,top:159}}>
            <Svg width={16} height={27}><Path d="M1 0H15V26L8 20L1 26Z" fill="#CB782D"/><Path d="M3 0H12V22L8 18L3 22Z" fill="#FFBB43"/></Svg>
          </View>
          {pages.map((p,i)=><Animated.View key={i} style={[st.page,{zIndex:20-i,opacity:shade(p),transform:hinge(p)}]}><PageInk id={'paper'+i}/></Animated.View>)}
          <Animated.View style={[st.cover,{zIndex:40,opacity:cover.interpolate({inputRange:[0,.5,.501,1],outputRange:[1,1,0,0]}),transform:hinge(cover,PAGE_W+3)}]}>
            {failed?<View style={{alignSelf:'center',marginTop:53}}><Image source={MARK} style={{width:60,height:60}}/></View>:
            <Image source={binding} onError={()=>fail(true)} fadeDuration={0} onLoadEnd={()=>print(true)} style={{width:'100%',height:'100%'}}/>}
            <Animated.View style={{position:'absolute',top:-32,left:-60,width:48,height:245,transform:[
              {translateX:gleam.interpolate({inputRange:[0,1],outputRange:[-28,240]})},{rotate:'22deg'}]}}>
              <Svg width={48} height={245}>
                <Defs><LinearGradient id="foil" x1="0" x2="1" y1="0" y2="0">
                  <Stop offset="0" stopColor="#FFF7CD" stopOpacity="0"/><Stop offset=".6" stopColor="#FFF7CD" stopOpacity=".34"/><Stop offset="1" stopColor="#FFF7CD" stopOpacity="0"/>
                </LinearGradient></Defs>
                <Path d="M0 0H48V245H0Z" fill="url(#foil)"/>
              </Svg>
            </Animated.View>
            <View style={{position:'absolute',top:0,bottom:0,left:5,width:2,backgroundColor:'rgba(0,20,12,.32)',borderRightColor:'#58806A',borderRightWidth:1}}/>
          </Animated.View>
        </Animated.View>
        <Animated.View style={{position: 'absolute', width: SIZE, height: SIZE, opacity: logo, transform: [{scale: logo.interpolate({inputRange: [0, 1], outputRange: [.6, 1]})}]}}>
          <Animated.Image source={MARK_TILE} style={st.layer}/>
          <Animated.Image source={MARK} style={st.layer}/>
        </Animated.View>
        <Animated.View style={[st.wordRow, {opacity: word, transform: [{translateY: word.interpolate({inputRange: [0, 1], outputRange: [12, 0]})}]}]}>
          <Animated.Text style={st.word}>snellezer</Animated.Text>
          <Animated.Text style={[st.word, {color: brand.dot, opacity: dot, transform: [{translateY: dot.interpolate({inputRange: [0, 1], outputRange: [-16, 0]})}, {scale: dot.interpolate({inputRange: [0, 1], outputRange: [.4, 1]})}]}]}>.</Animated.Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const st = themed(() => ({
  overlay: {position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: ui.page, zIndex: 100},
  fill: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  layer: {position: 'absolute', top: 0, left: 0, width: SIZE, height: SIZE},
  endpaper: {flex:1,marginVertical:3,marginRight:3,alignItems:'center',justifyContent:'center',borderTopRightRadius:6,borderBottomRightRadius:6,backgroundColor:'#F7EFDB'},
  rightStack: {position: 'absolute', left: PAGE_W, top: 0, width: PAGE_W, height: PAGE_H, borderTopRightRadius: 6, borderBottomRightRadius: 6, backgroundColor: '#FBF9F3', borderWidth: 1, borderColor: '#DED8C8', overflow:'hidden'},
  page: {position: 'absolute', left: PAGE_W, top: 0, width: PAGE_W, height: PAGE_H, borderTopRightRadius: 6, borderBottomRightRadius: 6, backgroundColor: '#FFFDF8', borderWidth: 1, borderColor: '#E4DECF', overflow:'hidden'},
  cover: {position: 'absolute', left: PAGE_W, top: -3, width: PAGE_W + 3, height: PAGE_H + 6, borderTopRightRadius: 8, borderBottomRightRadius: 8, backgroundColor: '#064837', overflow:'hidden',borderTopLeftRadius:3,borderBottomLeftRadius:3},
  wordRow: {position: 'absolute', top: '50%', marginTop: SIZE / 2 + 22, flexDirection: 'row'},
  word: {fontFamily: fonts.heading, fontSize: 40, letterSpacing: -1.2, color: isDark()?ui.onForest:brand.ink},
}));
