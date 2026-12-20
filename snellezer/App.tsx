import React,{useEffect,useState} from 'react';
import {View,Pressable,StyleSheet,useWindowDimensions,ActivityIndicator,BackHandler,Platform} from 'react-native';
import {SafeAreaProvider,SafeAreaView,useSafeAreaInsets} from 'react-native-safe-area-context';
import {StatusBar} from 'expo-status-bar';
import {useFonts} from 'expo-font';
// Per gewicht importeren, zodat alleen de gebruikte lettertypen in de bundel komen.
import {Outfit_600SemiBold} from '@expo-google-fonts/outfit/600SemiBold';
import {Figtree_400Regular} from '@expo-google-fonts/figtree/400Regular';
import {Figtree_600SemiBold} from '@expo-google-fonts/figtree/600SemiBold';
import {ComicNeue_400Regular} from '@expo-google-fonts/comic-neue/400Regular';
import {AppProvider,useApp,dailyLesson} from './src/state/AppProvider';
import {readLaunchIntent,type LaunchIntent} from './src/state/web';
import {T,Icon,IconButton,Row} from './src/components/UI';
import {AccountProvider} from './src/account/Account';
import {TodayScreen} from './src/screens/TodayScreen';
import {OnboardingScreen} from './src/screens/OnboardingScreen';
import {LearningPathScreen,TrainScreen,ProgressScreen,SettingsScreen,ProfileScreen,PrivacyScreen} from './src/screens/LibraryScreens';
import {LibraryEditor} from './src/screens/LibraryEditor';
import {BooksScreen} from './src/screens/BooksScreen';
import {TrainingScreen} from './src/screens/TrainingScreen';
import {BookScreen} from './src/screens/BookScreen';
import {SunriseScreen} from './src/components/BookSunrise';
import {useReminderSync} from './src/components/WebReminder';
import {IntroAnimation} from './src/components/IntroAnimation';

import {ErrorBoundary} from './src/components/ErrorBoundary';
import {Avatar} from './src/components/Avatar';
import {LogoTile,Wordmark} from './src/components/Logo';
import {colors,fonts,ui,themed,isDark} from './src/design';
import {applyInitialTheme,useThemeVersion} from './src/state/appearance';
applyInitialTheme();
import type {AppActions,TabId,TrainingRequest} from './src/types';
const tabs:{id:TabId;label:string;icon:string}[]=[{id:'today',label:'Vandaag',icon:'sun'},{id:'path',label:'Leerweg',icon:'path'},{id:'books',label:'Boeken',icon:'library'},{id:'train',label:'Trainen',icon:'train'},{id:'progress',label:'Voortgang',icon:'chart'}];
type Overlay='animatie'|'library'|'settings'|'profile'|'privacy'|'book'|null;
function AppShell(){const {state,ready,storageError,setTestMode}=useApp();useThemeVersion(state.appearance);const bar=isDark()?'light':'dark';const [tab,setTab]=useState<TabId>('today');const [overlay,setOverlay]=useState<Overlay>(null);const [training,setTraining]=useState<TrainingRequest|null>(null);const [bookId,setBookId]=useState<string|null>(null);const [bookMode,setBookMode]=useState<string|null>(null);const [shared,setShared]=useState<LaunchIntent['share']|null>(null);const wide=useWindowDimensions().width>=760;const insets=useSafeAreaInsets();
 useEffect(()=>{const sub=BackHandler.addEventListener('hardwareBackPress',()=>{if(training)return true;if(overlay){setOverlay(null);return true;}if(tab!=='today'){setTab('today');return true;}return false;});return()=>sub.remove();},[overlay,tab,training]);
 useReminderSync();
 const [week,setWeek]=useState(0);
 const actions:AppActions={onStart:(request)=>{setTraining(request);setOverlay(null);},onTab:(value)=>{setTab(value);setOverlay(null);},onLibrary:()=>setOverlay('library'),onSettings:()=>setOverlay('settings'),onProfile:()=>setOverlay('profile'),onPrivacy:()=>setOverlay('privacy'),onBook:(id,mode)=>{setBookId(id);setBookMode(mode??null);setOverlay('book');}};
 useEffect(()=>{if(!ready)return;if(Platform.OS==='web'&&typeof window!=='undefined'&&/[?&]test=1\b/.test(window.location.search))setTestMode(true);const intent=readLaunchIntent();if(intent.share){setShared(intent.share);setOverlay('library');}else if(intent.action==='animatie'){setWeek(intent.week??0);setOverlay('animatie');}else if(intent.action==='herinnering')setOverlay('profile');else if(intent.action==='les'&&state.profile.onboardingComplete)setTraining({exerciseId:dailyLesson(state).plan[0].id,daily:true});},[ready]);
 if(!ready)return <View style={s.loading}><ActivityIndicator color={colors.accent}/><T variant="caption">Je leesplek wordt klaargezet…</T></View>;
 const nav=(desktop:boolean)=><View style={desktop?s.desktopTabs:s.tabs} accessibilityRole="tablist">{tabs.map(t=><Pressable key={t.id} accessibilityRole="tab" accessibilityLabel={t.label} aria-selected={tab===t.id&&!overlay} onPress={()=>actions.onTab(t.id)} style={({pressed})=>[desktop?s.desktopTab:s.tab,{opacity:pressed?.6:1},desktop&&tab===t.id&&!overlay?{backgroundColor:ui.forestSoft}:null]}><View style={!desktop&&tab===t.id&&!overlay?s.activeIcon:undefined}><Icon name={t.icon} size={desktop?19:23} color={tab===t.id&&!overlay?colors.accent:ui.dim}/></View><T variant="caption" color={tab===t.id&&!overlay?colors.accent:ui.dim} style={{fontFamily:tab===t.id&&!overlay?fonts.strong:fonts.body,fontSize:desktop?14:11}}>{t.label}</T></Pressable>)}</View>;

 if(training)return <SafeAreaView edges={['top','bottom']} style={{flex:1,backgroundColor:colors.bg}}><StatusBar style={bar}/><TrainingScreen key={JSON.stringify(training)} request={training} onClose={()=>{const book=training.book;setTraining(null);if(book){setBookId(book.id);setBookMode(training.exerciseId);setOverlay('book');}else setTab('today');}} onProfile={()=>{setTraining(null);setOverlay('profile');}} onDaily={()=>setTraining({exerciseId:'daily',daily:true})}/></SafeAreaView>;
 return <SafeAreaView edges={['top']} style={{flex:1,backgroundColor:ui.page}}><StatusBar style={bar}/><View style={s.header}><View style={s.headerInner}><Pressable onPress={()=>actions.onTab('today')} accessibilityLabel="Snellezer, naar vandaag" accessibilityRole="button" style={{flexDirection:'row',alignItems:'center',gap:10,minHeight:44}}><LogoTile size={34}/><Wordmark size={24}/></Pressable>{wide&&state.profile.onboardingComplete&&nav(true)}{state.profile.onboardingComplete&&<Row><IconButton name="settings" label="Leesinstellingen" onPress={actions.onSettings} style={{backgroundColor:'transparent'}}/>{state.profile.photo?<Pressable onPress={actions.onProfile} accessibilityRole="button" accessibilityLabel="Mijn leesplek" style={{width:44,height:44,alignItems:'center',justifyContent:'center'}}><Avatar photo={state.profile.photo} size={40}/></Pressable>:<IconButton name="user" label="Mijn leesplek" onPress={actions.onProfile} style={{backgroundColor:ui.forestSoft}}/>}</Row>}</View></View>
 {!!storageError&&<View style={{padding:12,backgroundColor:colors.tintSun}}><T variant="caption" accessibilityRole="alert">{storageError}</T></View>}
 {!state.profile.onboardingComplete&&!overlay?<OnboardingScreen onComplete={kids=>setTraining(kids?{exerciseId:'daily',daily:true}:{exerciseId:'baseline',baseline:true})} onExplore={()=>setTab('today')}/>:overlay==='animatie'?<SunriseScreen initial={week} onBack={()=>setOverlay(null)}/>:overlay==='library'?<LibraryEditor actions={actions} initial={shared??undefined} onBack={()=>{setOverlay(null);setShared(null);}}/>:overlay==='settings'?<SettingsScreen actions={actions} onBack={()=>setOverlay(null)}/>:overlay==='profile'?<ProfileScreen onReplay={()=>setOverlay('animatie')} actions={actions} onBack={()=>setOverlay(null)}/>:overlay==='privacy'?<PrivacyScreen actions={actions} onBack={()=>setOverlay('profile')}/>:overlay==='book'&&bookId?<BookScreen bookId={bookId} initialMode={bookMode??undefined} actions={actions} onBack={()=>setOverlay(tab==='books'?null:'library')}/>:tab==='today'?<TodayScreen actions={actions}/>:tab==='path'?<LearningPathScreen actions={actions}/>:tab==='books'?<BooksScreen actions={actions}/>:tab==='train'?<TrainScreen actions={actions}/>:<ProgressScreen actions={actions}/>}
 {!wide&&state.profile.onboardingComplete&&<View style={{paddingBottom:Math.max(insets.bottom,8),backgroundColor:colors.bg,borderTopWidth:1,borderTopColor:ui.line}}>{nav(false)}</View>}
 </SafeAreaView>;
}
export default function App(){const [opened,open]=useState(false);const finish=React.useCallback(()=>open(true),[]);const [loaded,error]=useFonts({Outfit_600SemiBold,Figtree_400Regular,Figtree_600SemiBold,ComicNeue_400Regular,OpenDyslexic:require('./assets/OpenDyslexic-Regular.otf')});return <SafeAreaProvider><View style={{flex:1}}>{loaded||error?<AppProvider><ErrorBoundary>{opened?<AccountProvider><AppShell/></AccountProvider>:<View style={s.loading}/>}</ErrorBoundary></AppProvider>:<View style={s.loading}/>}<IntroAnimation onFinish={finish} ready={!!(loaded||error)}/></View></SafeAreaProvider>;}
const s=themed(()=>({loading:{flex:1,alignItems:'center',justifyContent:'center',gap:18,backgroundColor:ui.page},header:{borderBottomWidth:1,borderBottomColor:ui.line,backgroundColor:colors.bg},headerInner:{width:'100%',maxWidth:1128,alignSelf:'center',minHeight:80,paddingHorizontal:24,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12},logo:{width:34,height:34,borderRadius:11,backgroundColor:colors.accent,justifyContent:'center',alignItems:'center',gap:4},logoLine:{height:3,width:19,borderRadius:2,backgroundColor:colors.bg},desktopTabs:{flexDirection:'row',alignItems:'center',gap:8},desktopTab:{flexDirection:'row',gap:8,alignItems:'center',paddingHorizontal:17,paddingVertical:11,borderRadius:24,minHeight:44},tabs:{flexDirection:'row',paddingTop:8,paddingHorizontal:12},tab:{flex:1,minHeight:61,alignItems:'center',justifyContent:'center',gap:5},activeIcon:{backgroundColor:ui.forestSoft,borderRadius:20,paddingHorizontal:16,paddingVertical:4,marginVertical:-4}}));
