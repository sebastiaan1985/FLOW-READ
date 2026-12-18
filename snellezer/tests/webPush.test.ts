import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

function worker(open:boolean){
  const calls:string[]=[];
  const events=new Map<string,(event:unknown)=>void>();
  const self={
    addEventListener:(type:string,handler:(event:unknown)=>void)=>events.set(type,handler),
    registration:{showNotification:(title:string,data:{body:string})=>calls.push(title+' '+data.body)},
    clients:{
      matchAll:async()=>open?[{url:'https://snel-lees-app.vercel.app/',focus:()=>calls.push('focus')}]:[],
      openWindow:(url:string)=>calls.push('open '+url)
    }
  };
  runInNewContext(readFileSync('public/service-worker.js','utf8'),{self,URL});
  async function fire(type:string){
    let task:unknown;
    events.get(type)!({waitUntil:(value:unknown)=>{task=value;},notification:{close:()=>calls.push('close')},
      data:{text:()=> 'geen boekinhoud of instructies tonen'}});
    await task;
  }
  return {calls,fire};
}
test('Webpush gebruikt alleen de vaste, neutrale melding',async()=>{
  const {calls,fire}=worker(false);
  await fire('push');
  assert.deepEqual(calls,['Snellezer Zin om even te lezen? Je dagles staat klaar.']);
});
test('Tik op melding opent de webapp en start geen timer',async()=>{
  const {calls,fire}=worker(false);
  await fire('notificationclick');
  assert.deepEqual(calls,['close','open /']);
});
test('Tik op melding laat een lopende oefening intact',async()=>{
  const {calls,fire}=worker(true);
  await fire('notificationclick');
  assert.deepEqual(calls,['close','focus']);
});
