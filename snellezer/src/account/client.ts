import 'react-native-url-polyfill/auto';
import {Platform} from 'react-native';
import * as Crypto from 'expo-crypto';
import * as Browser from 'expo-web-browser';
import {createClient} from '@supabase/supabase-js';
import {available,codeFromCallback,parseSnapshot,type Method,type Social,type Snapshot} from './policy';

// Social buttons need both the build setting and the Supabase provider setting.
const release:string=process.env.EXPO_PUBLIC_GUEST_ONLY==='1'?'':(process.env.EXPO_PUBLIC_LOGIN_METHODS??'');
const base='https://hmxrwvxfmhsfgfubcpwb.supabase.co';
const apikey='sb_publishable_Y9vjJKGjZhTa6EYWAHX3YA_jllf9Q9E';
const web=Platform.OS==='web';
const redirect=web?'https://snel-lees-app.vercel.app/':'nl.slimwerken.snellezer://auth/callback';
// This flag controls presentation only. Supabase enforces mail delivery and identity.
export const teamTest=web&&typeof window!=='undefined'&&location.origin+'/'===redirect&&
 release.split(',').includes('team-email')&&new URLSearchParams(location.search).get('inlogtest')==='1';
const config=teamTest?release+',email':release;
const pendingKey='snellezer.login.pending';
export const accountsEnabled=!!config.trim();
const headers={apikey,'Content-Type':'application/json'};

async function request(url:string,init:RequestInit={}){
 const abort=new AbortController();
 const timeout=setTimeout(()=>abort.abort(),15000);
 try{
   return await fetch(url,{...init,signal:abort.signal,cache:'no-store',credentials:'omit'});
 }finally{clearTimeout(timeout);}
}

export async function listMethods(){
 if(!accountsEnabled)return [];
 const response=await request(base+'/auth/v1/settings',{headers});
 if(!response.ok)throw Error('settings');
 return available(config,await response.json()).filter(m=>m==='email'||!web||location.origin+'/'===redirect);
}

type Pending={provider:Social;verifier:string;started:number};
export function takeCallback(){
 if(!accountsEnabled||!web||typeof window==='undefined'||location.origin+'/'!==redirect||location.pathname!=='/')return;
 const query=new URLSearchParams(location.search);
 if(!query.has('code')&&!query.has('error')&&!/access_token=|error_description=/.test(location.hash))return;
 const url=location.href;
 history.replaceState(null,'','/');
 try{
  const raw=sessionStorage.getItem(pendingKey);
  sessionStorage.removeItem(pendingKey);
  if(!raw||!accountsEnabled)return;
  return {url,pending:JSON.parse(raw) as Pending};
 }catch{return;}
}

// One instance per login. No tokens, identity or provider metadata in the device profile.
export function loginClient(){
 const client=createClient(base,apikey,{auth:{
   autoRefreshToken:false,detectSessionInUrl:false,persistSession:false,
   storageKey:'snellezer-'+Crypto.randomUUID()
 }});
 let closed=false;
 let uid='';
 let expires=0;
 function guard(){
  if(closed||!uid||expires<=Date.now())throw Error('expired');
 }
 async function verified(){
  const {data:{session}}=await client.auth.getSession();
  if(!session?.expires_at||closed)throw Error('session');
  const {data:{user},error}=await client.auth.getUser(session.access_token);
  if(error||!user||user.is_anonymous||user.id!==session.user.id||closed)throw Error('identity');
  const recent=await client.rpc('reader_session_recent');
  if(recent.error||recent.data!==true||closed){
   await client.auth.signOut({scope:'local'});
   throw Error('session');
  }
  uid=user.id;
  expires=Math.min(Date.now()+30*60000,session.expires_at*1000);
  guard();
  return {email:user.email,expires};
 }
 async function finish(url:string,pending:Pending){
  if(closed||!config.split(',').map(p=>p.trim()).includes(pending.provider)||
    !/^[0-9a-f]{64}$/.test(pending.verifier))throw Error('pending');
  const code=codeFromCallback(url,redirect,pending.started);
  const response=await request(base+'/auth/v1/token?grant_type=pkce',{method:'POST',headers,
    body:JSON.stringify({auth_code:code,code_verifier:pending.verifier})});
  if(!response.ok||closed)throw Error('exchange');
  const {access_token,refresh_token}=await response.json();
  if(!access_token||!refresh_token||closed)throw Error('tokens');
  const {error}=await client.auth.setSession({access_token,refresh_token});
  if(error)throw error;
  return verified();
 }
 return {
  finish,
  async social(provider:Social){
   // Require S256 also on native devices without WebCrypto.
   const verifier=Array.from(await Crypto.getRandomBytesAsync(32),v=>v.toString(16).padStart(2,'0')).join('');
   const hash=await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256,verifier,{encoding:Crypto.CryptoEncoding.BASE64});
   const challenge=hash.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
   const pending={provider,verifier,started:Date.now()};
   const query=new URLSearchParams({provider,redirect_to:redirect,code_challenge:challenge,code_challenge_method:'s256'});
   const url=base+'/auth/v1/authorize?'+query.toString();
   if(closed)throw Error('closed');
   if(web){
    if(location.origin+'/'!==redirect)throw Error('origin');
    sessionStorage.setItem(pendingKey,JSON.stringify(pending));
    location.assign(url);
    return;
   }
   const result=await Browser.openAuthSessionAsync(url,redirect,{preferEphemeralSession:true});
   if(result.type!=='success')throw Error('cancel');
   return finish(result.url,pending);
  },
  async send(email:string){
   const {error}=await client.auth.signInWithOtp({email,options:{shouldCreateUser:true}});
   if(error)throw error;
  },
  async verify(email:string,token:string){
   const {error}=await client.auth.verifyOtp({email,token,type:'email'});
   if(error)throw error;
   return verified();
  },
  async load(){
   guard();
   const {data,error}=await client.from('reader_backups').select('days,settings,revision').eq('user_id',uid).maybeSingle();
   guard();
   if(error)throw error;
   return data?{...parseSnapshot(data),revision:data.revision as string}:null;
  },
  async save(value:Snapshot,revision:string|undefined){
   guard();
   const next={...parseSnapshot(value),revision:Crypto.randomUUID()};
   const table=client.from('reader_backups');
   const write=revision?table.update(next).eq('user_id',uid).eq('revision',revision):table.insert({...next,user_id:uid});
   const {error}=await write.select('revision').single();
   guard();
   if(error)throw error;
   return next;
  },
  async remove(){
   guard();
   const {data,error}=await client.functions.invoke('snellezer-account-verwijderen',{body:{confirm:true}});
   if(error||data?.deleted!==true)throw Error('delete');
   return data.unlinkApple===true;
  },
  async close(){
   closed=true;
   uid='';
   try{
    const {error}=await client.auth.signOut({scope:'local'});
    return !error;
   }catch{return false;}finally{await client.auth.dispose();}
  }
 };
}
export type Identity={email?:string;expires:number;method:Method};
