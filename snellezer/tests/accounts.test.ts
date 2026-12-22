import {test} from 'node:test';
import assert from 'node:assert/strict';
import {available,codeFromCallback,parseSnapshot,snapshot} from '../src/account/policy.ts';
import {hydrate,initialState} from '../src/state/model.ts';
import {pathProgress} from '../src/state/rules.ts';

test('Login vereist vrijgave van app en aanbieder, geen oude Twitter-login of onbevestigde e-mail',()=>{
 const settings={external:{google:true,apple:false,facebook:true,twitter:true,email:true},mailer_autoconfirm:false};
 assert.deepEqual(available('',settings),[]);
 assert.deepEqual(available('google,apple,x,email',settings),['google','email']);
 assert.deepEqual(available('email',{...settings,mailer_autoconfirm:true}),[]);
 assert.deepEqual(available('google',null),[]);
});
test('Alleen een verse, eenduidige code voor het bedoelde adres wordt geaccepteerd',()=>{
 const dest='nl.slimwerken.snellezer://auth/callback';
 const code='abcdefgh-1234';
 assert.equal(codeFromCallback(dest+'?code='+code,dest,10,20),code);
 for(const tail of ['?error=denied','?code=x','?code='+code+'&code='+code,'?code='+code+'#access_token=invalid','/extra?code='+code]){
  assert.throws(()=>codeFromCallback(dest+tail,dest,10,20));
 }
 assert.throws(()=>codeFromCallback(dest+'?code='+code,dest,10,600011));
});
test('Back-up bevat geen profiel, teksten, titels, antwoorden, testdata of vrije velden',()=>{
 const state=hydrate(JSON.stringify({...initialState,restoredDays:[1,3],texts:[{id:'x',title:'privé',text:'privé'}],
  profile:{...initialState.profile,name:'privé'},settings:{...initialState.settings,extra:'privé'}}));
 assert.deepEqual(snapshot(state),{days:[1,3],settings:initialState.settings});
 for(const change of [{kidsMode:true},{testMode:true},{profile:{...state.profile,ageGroup:'child' as const}}])
  assert.throws(()=>snapshot({...state,...change}));
});
test('Ongeldige kopieën worden geweigerd. Herstelde lesdagen maken geen nepsessies.',()=>{
 const copy=snapshot(initialState);
 for(const days of [[1,1],[29],['1'],[null],null])assert.throws(()=>parseSnapshot({...copy,days}));
 for(const props of [{font:'privé'},{letterSpacing:999},{enabled:1},{background:null}]){
  assert.throws(()=>parseSnapshot({...copy,settings:{...copy.settings,...props}}));
 }
 const state=hydrate(JSON.stringify({...initialState,restoredDays:[1,2,3]}));
 assert.equal(state.sessions.length,0);
 assert.equal(pathProgress(state.sessions,new Date(),state.restoredDays).day,4);
});

test('Beide mails gebruiken één code, zonder bevestigingslink of externe afbeeldingen', async()=>{
 const {readFileSync}=await import('node:fs');
 for(const name of ['confirm-sign-up','magic-link-or-otp']){
  const html=readFileSync('supabase/templates/'+name+'.html','utf8');
  assert.deepEqual(html.match(/{{[^}]*}}/g),['{{ .Token }}']);
  assert.match(html,/10 minuten/);
  assert.doesNotMatch(html,/<img|href=|<script/i);
 }
});

test('Boekletter blijft bewaard bij opnieuw openen en in de accountback-up',()=>{
 const settings={...initialState.settings,enabled:true,font:'serif' as const};
 const state=hydrate(JSON.stringify({...initialState,settings}));
 assert.equal(state.settings.font,'serif');
 assert.deepEqual(parseSnapshot(snapshot(state)).settings,settings);
 const old=hydrate(JSON.stringify({...initialState,settings:{...initialState.settings,font:'unknown'}}));
 assert.equal(old.settings.font,'standard');
});
