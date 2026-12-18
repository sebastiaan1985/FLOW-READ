import React,{useEffect,useState} from 'react';
import {Pressable,View} from 'react-native';
import {dailyLesson,dateKey,useApp} from '../state/AppProvider';
import {nextDailyStep} from './trainingModel';
import {Button,Card,T} from './UI';
import {colors,ui} from '../design';

const api='https://hmxrwvxfmhsfgfubcpwb.supabase.co/functions/v1/snellezer-push';
const deviceKey='snellezer.reminder.device';
const pad=(n:number)=>String(n).padStart(2,'0');
const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||(navigator as any).standalone;
const needsInstall=()=>/iPhone|iPad|iPod/i.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
const supported=()=>location.origin==='https://snel-lees-app.vercel.app'&&'serviceWorker' in navigator&&'Notification' in window&&'PushManager' in window;
type Time={hour:number;minute:number};
function device(create=false){
  let key=localStorage.getItem(deviceKey);
  if(!key&&create){
    key=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
    localStorage.setItem(deviceKey,key);
  }
  return key;
}
// Houd wijzigingen in volgorde, ook als het apparaat weer online komt tijdens afmelden.
let pending=Promise.resolve();
function request(action:string,data={},key?:string){
  const next=pending.then(()=>post(action,data,key));
  pending=next.then(()=>{},()=>{});
  return next;
}
async function post(action:string,data:object,key?:string){
  if(action==='save'&&device()!==key)throw Error('expired');
  const res=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json',...(key?{'x-device':key}:{})},
    body:JSON.stringify({action,...data}),signal:AbortSignal.timeout(15000),credentials:'omit'});
  if(!res.ok)throw Error('service');
  const response=await res.json();
  if(action==='remove')localStorage.removeItem(deviceKey);
  return response;
}
async function registration(){
  const worker=await navigator.serviceWorker.register('/service-worker.js');
  if(worker.active)return worker;
  return navigator.serviceWorker.ready;
}
function finished(state:ReturnType<typeof useApp>['state']){
  const plan=dailyLesson(state).plan;
  return plan.length>0&&nextDailyStep(plan,state.sessions,dateKey())>=plan.length;
}
async function save(subscription:PushSubscription,time:Time,skip:boolean,key:string){
  await request('save',{subscription:subscription.toJSON(),minute:time.hour*60+time.minute,
    zone:Intl.DateTimeFormat().resolvedOptions().timeZone,skip},key);
}
async function remove(){
  const key=device();
  if(key)await request('remove',{},key);
  const reg=await navigator.serviceWorker.getRegistration().catch(()=>undefined);
  await reg?.pushManager.getSubscription().then(s=>s?.unsubscribe()).catch(()=>{});
}
// Dit pad vraagt nooit om toestemming. Opnieuw synchroniseren na reizen of offline oefenen.
export function useReminderSync(){
  const {ready,state,setReminder}=useApp();
  const {enabled,hour,minute}=state.reminder;
  useEffect(()=>{
    if(!ready||!enabled||!supported())return;
    let active=true;
    async function sync(){
      if(document.hidden)return;
      const key=device();
      if(!key||Notification.permission!=='granted'){
        if(key)await remove();
        if(active)setReminder({enabled:false,hour,minute});
        return;
      }
      const sub=await (await registration()).pushManager.getSubscription();
      if(!active||device()!==key)return;
      if(sub)await save(sub,{hour,minute},finished(state),key);
      else {await remove();if(active)setReminder({enabled:false,hour,minute});}
    }
    const refresh=()=>{sync().catch(()=>{});};
    refresh();
    window.addEventListener('online',refresh);
    document.addEventListener('visibilitychange',refresh);
    return ()=>{active=false;window.removeEventListener('online',refresh);document.removeEventListener('visibilitychange',refresh);};
  },[ready,enabled,hour,minute,state.sessions]);
}

export function WebReminder(){
  const {state,setReminder}=useApp();
  const r=state.reminder;
  const [time,select]=useState(pad(r.hour)+':'+pad(r.minute));
  const [note,report]=useState('');
  const [busy,wait]=useState(false);
  const install=needsInstall()&&!standalone();
  async function change(action:'save'|'remove'|'test'){
    if(busy)return;
    wait(true);report('');
    try{
      if(action==='remove'){
        await remove();
        setReminder({...r,enabled:false});
        report('De dagelijkse herinnering staat uit.');return;
      }
      if(action==='test'){
        await (await registration()).showNotification('Snellezer',{body:'Het werkt! Je herinnering staat aan.',tag:'snellezer-test',icon:'/icons/icon-192.png'});
        report('Testmelding op dit apparaat aangemaakt.');return;
      }
      // iOS vereist dat deze aanroep rechtstreeks volgt op de tik.
      const granted=Notification.permission==='granted'||await Notification.requestPermission()==='granted';
      if(!granted){report('Geen toestemming. Sta meldingen voor Snellezer toe in je instellingen.');return;}
      const [hour,minute]=time.split(':').map(Number);
      const key=device(true)!;
      const manager=(await registration()).pushManager;
      let sub=await manager.getSubscription();
      if(!sub){
        const {key:publicKey}=await request('config');
        const bytes=Uint8Array.from(atob(publicKey.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
        sub=await manager.subscribe({userVisibleOnly:true,applicationServerKey:bytes});
      }
      await save(sub,{hour,minute},finished(state),key);
      setReminder({hour,minute,enabled:true});
      report('Opgeslagen. Je krijgt rond '+time+' een seintje als je dagles nog openstaat.');
    }catch{report(action==='remove'?'Uitzetten is niet bevestigd. Controleer je verbinding en probeer het opnieuw.':'Dit is niet gelukt. Controleer je verbinding en de toestemming voor meldingen.');}
    finally{wait(false);}
  }
  return <Card style={{gap:12}}>
    <T variant="label">Dagelijkse herinnering{r.enabled?' · '+pad(r.hour)+':'+pad(r.minute):''}</T>
    {install?<T>Open Snellezer in Safari. Tik op Deel en kies ‘Zet op beginscherm’. Open daarna het nieuwe icoon en ga naar Jouw leesplek om meldingen aan te zetten.</T>
    :!supported()?<T variant="caption">Open de online webapp in een browser die webmeldingen ondersteunt.</T>
    :<>
      <T variant="caption">Eén seintje per dag op dit apparaat. Heb je je dagles al afgerond en ben je online geweest? Dan slaan we vandaag over.</T>
      <View style={{flexDirection:'row',gap:6,flexWrap:'wrap'}}>
        {['07:30','12:30','19:30'].map(t=><Pressable key={t} accessibilityRole="button" accessibilityState={{selected:time===t}} onPress={()=>select(t)}
          style={{flexGrow:1,alignItems:'center',justifyContent:'center',backgroundColor:t===time?ui.forest:ui.forestSoft,minHeight:44,borderRadius:18}}>
          <T variant="label" color={t===time?ui.onForest:colors.ink}>{t}</T>
        </Pressable>)}
      </View>
      <input type="time" aria-label="Eigen tijdstip" value={time} onChange={e=>select(e.currentTarget.value)}
        style={{color:colors.ink,backgroundColor:colors.surface,border:'1px solid '+ui.line,borderRadius:14,minHeight:46,padding:'0 12px',fontSize:18,width:'100%',boxSizing:'border-box'}}/>
      <T variant="caption">Met je toestemming bewaren we een meldingsadres met sleutels, tijdstip, tijdzone en zo nodig de datum om over te slaan. Uitzetten verwijdert dit. Ben je jonger dan 16? Vraag je ouder of verzorger om hulp.</T>
      <Button title={r.enabled?'Tijd opslaan':'Herinnering aanzetten'} disabled={busy||!time} onPress={()=>change('save')}/>
      {r.enabled&&<><Button secondary title="Testmelding op dit apparaat" disabled={busy} onPress={()=>change('test')}/>
        <Button secondary title="Herinnering uitzetten" disabled={busy} onPress={()=>change('remove')}/></>}
      {!!note&&<T accessibilityLiveRegion="polite" variant="caption">{note}</T>}
    </>}
  </Card>;
}
