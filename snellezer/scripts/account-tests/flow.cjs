const {chromium}=require('playwright');
const path=require('node:path'),assert=require('node:assert/strict');
const site='https://snel-lees-app.vercel.app', auth='https://hmxrwvxfmhsfgfubcpwb.supabase.co';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
 const p=await ctx.newPage(); p.setDefaultTimeout(17000);
 const b=name=>p.getByRole('button',{name,exact:true});
 const errors=[],calls=[];
 const user={id:'00000000-0000-4000-8000-000000000001',email:'reader@example.invalid',aud:'authenticated',role:'authenticated',app_metadata:{provider:'email'},user_metadata:{}};
 let saved=null,offline=false;
 p.on('pageerror',err=>errors.push(err.message));
 await ctx.route('**/*',async r=>{
  const u=new URL(r.request().url()),q=r.request();
  if(u.origin===site){
   const file=path.resolve('dist',u.pathname==='/'?'index.html':decodeURIComponent(u.pathname.slice(1)));
   if(!file.startsWith(path.resolve('dist')+'/')||!require('fs').existsSync(file))return r.fulfill({status:404});
   return r.fulfill({path:file});
  }
  if(u.origin!==auth)return r.abort();
  const reply=(json,status=200)=>r.fulfill({status,json,headers:{'Access-Control-Allow-Origin':site}});
  if(q.method()==='OPTIONS')return r.fulfill({status:204,headers:{'Access-Control-Allow-Origin':site,'Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'POST,GET,PATCH,DELETE'}});
  calls.push(u.pathname);
  if(offline)return r.abort();
  if(u.pathname.endsWith('/settings'))return reply({external:{apple:true,google:true,facebook:true,x:true,email:true},mailer_autoconfirm:false});
  if(u.pathname.endsWith('/otp'))return reply({});
  if(u.pathname.endsWith('/verify')){
    if(q.postDataJSON().token!=='12345678')return reply({error:'expired'},403);
    return reply({access_token:'local-fixture',refresh_token:'no-live-token',expires_in:3600,token_type:'bearer',user});
  }
  if(u.pathname.endsWith('/user'))return reply(user);
  if(u.pathname.endsWith('/reader_session_recent'))return reply(true);
  if(u.pathname.endsWith('/snellezer-account-verwijderen')){
   assert.deepEqual(q.postDataJSON(),{confirm:true});return reply({deleted:true,unlinkApple:true})
  }
  if(u.pathname.endsWith('/logout'))return reply({});
  if(u.pathname.endsWith('/reader_backups')){
   if(q.method()==='GET')return reply(saved?[saved]:[]);
   saved=q.postDataJSON();return reply({revision:saved.revision});
  }
  if(u.pathname.endsWith('/authorize')){
    assert.equal(u.searchParams.get('code_challenge_method'),'s256');
    assert.equal(u.searchParams.get('code_challenge').length,43);
    assert.equal(u.searchParams.get('redirect_to'),site+'/');
    return r.fulfill({contentType:'text/html',body:'<script>location.replace("https://snel-lees-app.vercel.app/?error=access_denied")</script>'});
  }
  return reply({},404)
 });
 try{
 await p.goto(site+'/?inlogtest=1');
 await p.getByText('Eerst even rondkijken',{exact:true}).click();
 await b('Mijn leesplek').click();await b('Inloggen').waitFor();
 assert.equal(calls.length,0);
 await b('Inloggen').click();await b('Log in met Apple').waitFor();
 await b('Doorgaan als gast').click();
 console.log('guest OK',calls);
 await b('Inloggen').click();await b('Log in met e-mail').click();
 await p.getByLabel('E-mailadres').fill('reader@example.invalid');await b('Stuur code').click();
 await p.getByLabel('Eenmalige code').fill('999999');await b('Bevestig code').click();
 await p.getByText(/Vul de acht cijfers/).waitFor();
 assert.equal(calls.filter(s=>s.endsWith('/verify')).length,0);
 await p.getByLabel('Eenmalige code').fill('99999999');await b('Bevestig code').click();
 await p.getByText(/De code is ongeldig/).waitFor();
 await p.getByLabel('Eenmalige code').fill('12345678');await b('Bevestig code').click();
 await b('Voortgang bewaren').click();assert.equal(saved,null);
 await b('Bewaar deze kopie').click();
 await b('Voortgang herstellen').click();
 assert.deepEqual(Object.keys(saved).sort(),['days','revision','settings','user_id']);
 await b('Zet terug op dit apparaat').click();await b('Uitloggen').click();
 const storage=await p.evaluate(()=>JSON.stringify([localStorage,sessionStorage]));
 assert(!/reader@example|local-fixture|no-live-token/.test(storage));
 console.log('OTP rejected then accepted, manual save and restore, logout OK',calls);
 await p.reload();await b('Mijn leesplek').click();await b('Inloggen').click();
 await b('Log in met e-mail').click();await p.getByLabel('E-mailadres').fill('reader@example.invalid');await b('Stuur code').click();
 await p.getByLabel('Eenmalige code').fill('12345678');await b('Bevestig code').click();
 await b('Account verwijderen').click();assert(!calls.includes('/functions/v1/snellezer-account-verwijderen'));
 await b('Maak een e-mail').waitFor();
 assert.equal(await b('Definitief verwijderen').count(),0);
 await p.getByRole('dialog').getByRole('button',{name:'Terug',exact:true}).click();await b('Uitloggen').click();
 assert(!calls.includes('/functions/v1/snellezer-account-verwijderen'));
 console.log('manual request only, no deletion call OK');
 offline=true;await b('Inloggen').click();await p.getByText(/nu niet bereikbaar/).waitFor();await b('Doorgaan als gast').click();
 offline=false;await b('Inloggen').click();await b('Log in met Google').click();
 await p.getByText(/Inloggen is niet afgerond/).waitFor();
 assert.equal(p.url(),site+'/');assert.deepEqual(errors,[]);
 console.log('offline guest + Google PKCE cancellation OK');
 }catch(e){console.error(e.message,errors,calls,(await p.locator('body').innerText()).slice(-470));process.exitCode=1}
 finally{await browser.close()}
})()
