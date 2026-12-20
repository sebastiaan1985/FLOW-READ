import React,{createContext,useContext,useEffect,useRef,useState} from 'react';
import {Linking,AppState,KeyboardAvoidingView,Modal,Platform,Pressable,ScrollView,TextInput,View,useWindowDimensions} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {Button,Icon,IconButton,T} from '../components/UI';
import {useApp} from '../state/AppProvider';
import {colors,fonts,isDark,ui} from '../design';
import {LoginArt,MethodIcon} from './LoginArt';
import {labels,snapshot,type Method,type Snapshot} from './policy';
import {accountsEnabled,teamTest,listMethods,loginClient,takeCallback,type Identity} from './client';

type Backup=Snapshot&{revision:string};
type Panel='methods'|'email'|'code'|'account'|'save'|'restore'|'delete';
const Context=createContext<{open:()=>void;identity?:Identity}|null>(null);
let pendingReturn=takeCallback();
export function AccountButton(){
 const account=useContext(Context);
 if(!account)return null;
 return <Button secondary title={account.identity?'Mijn account':'Inloggen'} icon="user" onPress={account.open}/>;
}
export function AccountStatus(){
 const account=useContext(Context);
 return <T variant="caption">{account?.identity?'Je bent ingelogd. Bewaar je voortgang zelf via Mijn account.':'Je leest zonder account. Je voortgang gaat niet automatisch mee naar een andere telefoon.'}</T>;
}

export function AccountProvider({children}:{children:React.ReactNode}){
 const {state,restoreSnapshot,setAppearance,ready,storageError}=useApp();
 const allowed=accountsEnabled&&ready&&!state.kidsMode&&state.profile.ageGroup==='adult'&&!state.testMode&&!storageError;
 const [visible,show]=useState(false);
 const [panel,setPanel]=useState<Panel>('methods');
 const [identity,identify]=useState<Identity>();
 const [backup,setBackup]=useState<Backup|null>();
 const [choices,setChoices]=useState<Method[]>();
 const [email,setEmail]=useState('');
 const [token,setToken]=useState('');
 const [note,message]=useState('');
 const [busy,working]=useState(false);
 const [retryAt,setRetryAt]=useState(0);
 const client=useRef<ReturnType<typeof loginClient>|null>(null);
 const run=useRef(0);
 const active=useRef(false);
 const resumed=useRef(false);
 const {height}=useWindowDimensions();
 const compact=height<780;
 const dark=isDark();
 function discard(){
  resumed.current=false;
  ++run.current;
  const previous=client.current;
  client.current=null;
  active.current=false;working(false);
  identify(undefined);setBackup(undefined);setEmail('');setToken('');setPanel('methods');message('');
  if(previous)void previous.close().catch(()=>{});
 }
 function close(){
  if(!identity)discard();
  else if(busy){++run.current;active.current=false;working(false);}
  show(false);message('');
 }
 function back(){
  if(busy&&identity&&panel!=='account')return;
  if(panel==='methods'||panel==='account'||busy){close();return;}
  if(identity){setPanel('account');message('');return;}
  setPanel(panel==='code'?'email':'methods');setToken('');message('');
 }
 async function task<T,>(fn:()=>Promise<T>,success:(value:T)=>void,failure:string){
  if(active.current)return;
  const id=++run.current;
  active.current=true;working(true);message('');
  try{
   const value=await fn();
   if(run.current===id)success(value);
  }catch{
   if(run.current===id)message(failure);
  }finally{
   if(run.current===id){working(false);active.current=false;}
  }
 }
 function load(){
  const c=client.current;
  if(!c)return;
  setBackup(undefined);
  void task(c.load,setBackup,'Ophalen is niet gelukt. Controleer je verbinding of log opnieuw in.');
 }
 function connected(person:Identity){
  identify(person);setToken('');setEmail('');setPanel('account');
 }
 function open(){
  show(true);message('');
  if(identity){setPanel('account');load();return;}
  setPanel('methods');setChoices(undefined);
  void task(listMethods,setChoices,'Inloggen is nu niet bereikbaar. Je kunt als gast verder.');
 }
 function getClient(){return client.current??(client.current=loginClient());}
 useEffect(()=>{
  if(!ready)return;
  if(!allowed){pendingReturn=undefined;discard();show(false);return;}
  const callback=pendingReturn;
  if(!callback||resumed.current)return;
  pendingReturn=undefined;resumed.current=true;show(true);
  void task(async()=>{
   const options=await listMethods();
   if(!resumed.current)throw Error('cancel');
   setChoices(options);
   if(!options.includes(callback.pending.provider))throw Error('disabled');
   return {...await getClient().finish(callback.url,callback.pending),method:callback.pending.provider};
  },connected,'Inloggen is niet afgerond. Probeer het opnieuw.');
 },[allowed,ready]);
 useEffect(()=>{
  if(!identity)return;
  load();
  const expire=()=>{discard();show(false);};
  const timer=setTimeout(expire,Math.max(0,identity.expires-Date.now()));
  const sub=AppState.addEventListener('change',status=>{if(status==='active'&&identity.expires<=Date.now())expire();});
  return ()=>{clearTimeout(timer);sub.remove();};
 },[identity]);
 useEffect(()=>()=>{++run.current;void client.current?.close();},[]);
 function login(method:Method){
  if(method==='email'){setPanel('email');message('');return;}
  void task(()=>getClient().social(method),result=>{if(result)connected({...result,method});},'Inloggen is niet afgerond. Je kunt het opnieuw proberen.');
 }
 function send(){
  if(Date.now()<retryAt){message('Wacht een minuut voordat je een nieuwe code aanvraagt.');return;}
  const address=email.trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)){message('Vul een geldig e-mailadres in.');return;}
  setEmail(address);setRetryAt(Date.now()+60000);
  void task(()=>getClient().send(address),()=>{setPanel('code');setToken('');},'Code aanvragen is niet gelukt. Probeer het later opnieuw.');
 }
 function verify(){
  if(!/^\d{8}$/.test(token)){message('Vul de acht cijfers uit je mail in.');return;}
  void task(()=>getClient().verify(email,token),result=>connected({...result,method:'email'}),'De code is ongeldig of verlopen. Probeer het opnieuw.');
 }
 const input={borderWidth:1,borderColor:colors.borderStrong,borderRadius:16,backgroundColor:colors.bg,color:colors.ink,fontFamily:fonts.body,fontSize:18,padding:15};
 const heading={fontSize:compact?26:29,lineHeight:35,textAlign:'center' as const};
 const center={textAlign:'center' as const};
 const button=(title:string,press:()=>void,secondary=false)=><Button title={title} onPress={press} disabled={busy} secondary={secondary}/>;
 const choosing=panel==='methods';
 return <Context.Provider value={allowed?{identity,open}:null}>
  {children}
  {visible&&allowed&&<Modal visible onRequestClose={back} animationType="none">
   <SafeAreaView style={{flex:1,backgroundColor:ui.page}}>
    <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={{flex:1}}>
     <ScrollView key={panel} keyboardShouldPersistTaps="handled" contentContainerStyle={{width:'100%',maxWidth:440,alignSelf:'center',flexGrow:1,paddingBottom:16}}>
      <LoginArt height={Math.max(145,Math.min(224,height*.26))}/>
      <IconButton name={dark?'sun':'moon'} label={dark?'Lichte weergave':'Donkere weergave'} onPress={()=>setAppearance(dark?'light':'dark')} style={{position:'absolute',top:7,right:11,backgroundColor:'transparent'}}/>
      <View style={{flexGrow:1,paddingHorizontal:compact?18:25,paddingTop:10,gap:compact?9:12,justifyContent:'center'}}>
       {choosing&&<>
        <T variant="title" style={heading} accessibilityRole="header">Lees verder waar je was</T>
        <T color={ui.muted} style={[center,{marginBottom:8}]}>Bewaar je afgeronde lessen en leesinstellingen of haal ze terug op dit apparaat.</T>
        {teamTest&&choices?.includes('email')&&<T variant="caption" style={center}>Interne test · Alleen een e-mailadres van het Snellezer-team in Supabase kan een code ontvangen.</T>}
        {choices?.map(method=>{
         const apple=method==='apple', ink=apple?(dark?'#090B0A':'#FFFFFF'):colors.ink;
         const title='Log in met '+labels[method];
         return <Pressable key={method} accessibilityLabel={title} accessibilityRole="button" disabled={busy} onPress={()=>login(method)}
          style={({pressed})=>({minHeight:compact?48:53,borderRadius:32,flexDirection:'row',alignItems:'center',paddingHorizontal:20,paddingVertical:9,
           backgroundColor:apple?(dark?'#FFF':'#0B0C0C'):colors.bg,borderWidth:1,borderColor:apple?'transparent':(dark?'#394C4D':'#D5E0DC'),opacity:pressed||busy?.65:1})}>
          <MethodIcon method={method} color={ink}/>
          <T variant="label" color={ink} style={{flex:1,fontSize:16,textAlign:'center',marginRight:21}}>{title}</T>
         </Pressable>;
        })}
        {choices?.length===0&&<T style={center}>We bereiden inloggen via Google en Facebook voor. Tot die tijd kun je als gast verder lezen.</T>}
        {!choices&&!busy&&button('Opnieuw proberen',open,true)}
       </>}
       {panel==='email'&&<>
        <T variant="title" style={heading}>Inloggen met e-mail</T>
        <T style={center}>{teamTest?'Gebruik je Supabase-teamadres. Je code is 10 minuten geldig.':'Je krijgt een eenmalige code. Bij je eerste aanmelding maak je een account aan.'}</T>
        <TextInput autoCapitalize="none" autoCorrect={false} autoComplete="email" editable={!busy} accessibilityLabel="E-mailadres" keyboardType="email-address" placeholder="jij@voorbeeld.nl" placeholderTextColor={ui.muted} value={email} onChangeText={setEmail} maxLength={254} style={input}/>
        {button('Stuur code',send)}
       </>}
       {panel==='code'&&<>
        <T variant="title" style={heading}>Controleer je mail</T>
        <T style={center}>Vul de code van acht cijfers voor {email} in.</T>
        <TextInput editable={!busy} autoComplete="one-time-code" keyboardType="number-pad" accessibilityLabel="Eenmalige code" maxLength={16} value={token} onChangeText={v=>setToken(v.replace(/\D/g,''))} style={input}/>
        {button('Bevestig code',verify)}
        {button('Nieuwe code aanvragen',send,true)}
       </>}
       {identity&&panel==='account'&&<>
        <T variant="title" style={heading} accessibilityRole="header">Mijn account</T>
        <T style={center}>Ingelogd via {labels[identity.method]}{identity.email?' · '+identity.email:''}</T>
        <T variant="caption" style={center}>Je sessie stopt na maximaal 30 minuten of als je de app opnieuw laadt. Je kiest zelf wanneer je een kopie bewaart.</T>
        {backup===undefined?!busy&&button('Kopie ophalen',load):<>
         <T style={center}>{backup?'Online bewaard · '+backup.days.length+' van 28 lessen':'Je hebt nog geen online kopie.'}</T>
         {button('Voortgang bewaren',()=>setPanel('save'))}
         {backup&&button('Voortgang herstellen',()=>setPanel('restore'),true)}
        </>}
        {button('Uitloggen',()=>{discard();show(false);},true)}
        <Pressable disabled={busy} accessibilityRole="button" style={{minHeight:44,justifyContent:'center'}} onPress={()=>setPanel('delete')}><T color={ui.error} style={center}>Account verwijderen</T></Pressable>
       </>}
       {panel==='save'&&<>
        <T variant="title" style={heading}>Online bewaren?</T>
        <T>Je bewaart de afgeronde lesdagen en leesinstellingen van dit apparaat. Controleer of dit jouw leesplek is. Een vorige online kopie wordt vervangen.</T>
        {button('Bewaar deze kopie',()=>void task(()=>getClient().save(snapshot(state),backup?.revision),value=>{setBackup(value);setPanel('account');message('Je kopie is bewaard.');},'Bewaren is niet gelukt. Open Mijn account opnieuw voor de nieuwste kopie.'))}
       </>}
       {panel==='restore'&&backup&&<>
        <T variant="title" style={heading}>Op dit apparaat zetten?</T>
        <T>Je voegt je afgeronde lesdagen toe en vervangt de lokale leesinstellingen. Ook na uitloggen zijn ze zichtbaar voor iedereen op dit apparaat. Doe dit alleen op je eigen toestel.</T>
        {button('Zet terug op dit apparaat',()=>void task(async()=>{
          const latest=await getClient().load();
          if(!latest||latest.revision!==backup.revision)throw Error('changed');
          return latest;
        },latest=>{restoreSnapshot(latest);setPanel('account');message('Je leesplek is bijgewerkt.');},
        'De kopie is gewijzigd of niet meer beschikbaar. Open Mijn account opnieuw.'))}
       </>}
       {panel==='delete'&&<>
        <T variant="title" style={heading}>Account verwijderen?</T>
        <T>Bij verwijdering verdwijnen je account en de online kopie definitief. Je boeken, teksten en voortgang op dit toestel blijven staan.</T>
        {process.env.EXPO_PUBLIC_SELF_DELETE!=='enabled'?<>
          <T>Vraag verwijdering aan via info@elev8solutions.nl. Gebruik je accountadres. Deel geen wachtwoord of inlogcode. Je aanvraag wordt eerst gecontroleerd.</T>
          {button('Maak een e-mail',()=>void Linking.openURL('mailto:info@elev8solutions.nl?subject=Verwijderverzoek%20Snellezer').catch(()=>message('Open je mailapp en gebruik het adres hierboven.')))}
        </>:button('Definitief verwijderen',()=>void task(()=>getClient().remove(),unlink=>{discard();message(unlink?'Je account is verwijderd. Trek ook de Apple-koppeling in via Instellingen → je naam → Log in met Apple → Snellezer → Verwijder.':'Je account is verwijderd.');},'Log opnieuw in en probeer het direct nog eens. Lukt het niet? Mail info@elev8solutions.nl zonder codes of wachtwoorden.'))}
       </>}
       {busy&&<T accessibilityLiveRegion="polite" style={center}>Even geduld…</T>}
       {!!note&&<T accessibilityRole="alert" style={center}>{note}</T>}
       <Pressable accessibilityRole="button" onPress={back} style={{minHeight:48,alignItems:'center',justifyContent:'center'}}>
        <T variant="label" color={colors.accent} style={{fontSize:16}}>{choosing?'Doorgaan als gast':panel==='account'?'Verder lezen':'Terug'}</T>
       </Pressable>
       <View style={{borderTopWidth:1,borderTopColor:ui.line,paddingTop:14,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:6}}>
        <Icon name="lock" size={16} color={ui.muted}/><T variant="caption" style={{flexShrink:1,textAlign:'center'}}>Je boeken en teksten blijven op dit apparaat.</T>
       </View>
      </View>
     </ScrollView>
    </KeyboardAvoidingView>
   </SafeAreaView>
  </Modal>}
 </Context.Provider>;
}
