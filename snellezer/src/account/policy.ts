import type {AppState,ReadingSettings} from '../types';
import {pathProgress} from '../state/rules.ts';

export const labels={apple:'Apple',google:'Google',facebook:'Facebook',x:'X',email:'e-mail'} as const;
export type Method=keyof typeof labels;
export type Social=Exclude<Method,'email'>;
export const methods=Object.keys(labels) as Method[];

export function available(config:string, settings:unknown):Method[]{
 const enabled=config.split(',').map(p=>p.trim());
 const x=settings as {external?:Record<string,unknown>;mailer_autoconfirm?:boolean}|null;
 return methods.filter(p=>enabled.includes(p)&&x?.external?.[p]===true&&
   (p!=='email'||x?.mailer_autoconfirm===false));
}

export function codeFromCallback(url:string,redirect:string,started:number,now=Date.now()){
 const u=new URL(url);
 const code=u.searchParams.get('code');
 if(url.split('?')[0]!==redirect||u.hash||u.searchParams.has('error')||
    u.searchParams.getAll('code').length!==1||!code||!/^[a-zA-Z0-9_-]{8,256}$/.test(code)||
    !Number.isSafeInteger(started)||started>now||now-started>600000)throw Error('callback');
 return code;
}

export function validDays(days:unknown):days is number[]{
 return Array.isArray(days)&&days.length<=28&&new Set(days).size===days.length&&
  days.every(n=>Number.isInteger(n)&&n>=1&&n<=28);
}
function pick<T extends string>(x:unknown,options:readonly T[]):T{
 if(typeof x!=='string'||!options.includes(x as T))throw Error('choice');
 return x as T;
}
function numeric(x:unknown,min:number,max:number,step:number){
 if(typeof x!=='number'||!(x>=min&&x<=max)||Math.abs(x/step-Math.round(x/step))>1e-6)throw Error('number');
 return x;
}
function flag(x:unknown){if(typeof x!=='boolean')throw Error('flag');return x;}
function settings(x:ReadingSettings):ReadingSettings{
 return {
  enabled:flag(x.enabled),font:pick(x.font,['standard','serif','dyslexic','comic']),
  fontSize:numeric(x.fontSize,16,32,1),letterSpacing:numeric(x.letterSpacing,0,4,.5),
  wordSpacing:numeric(x.wordSpacing,0,3,1),lineHeight:numeric(x.lineHeight,1.3,2.5,.1),
  overlay:pick(x.overlay,['none','cream','blue','green','pink','lilac']),
  overlayOpacity:numeric(x.overlayOpacity,5,60,1),
  background:pick(x.background,['white','cream','dark','gray']),
  bionic:flag(x.bionic),syllables:flag(x.syllables),lineGuide:flag(x.lineGuide)
 };
}
export type Snapshot={days:number[];settings:ReadingSettings};
export function parseSnapshot(value:unknown):Snapshot{
 const input=value as Snapshot;
 if(!validDays(input?.days))throw Error('days');
 return {days:[...input.days].sort((a,b)=>a-b),settings:settings(input.settings)};
}
export function snapshot(state:AppState):Snapshot{
 if(state.kidsMode||state.profile.ageGroup==='child'||state.testMode)throw Error('profile');
 return parseSnapshot({days:pathProgress(state.sessions,new Date(),state.restoredDays).completed,settings:state.settings});
}
