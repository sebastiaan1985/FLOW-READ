// Gastversie. Een willekeurige apparaatsleutel machtigt wijzigingen, alleen cron mag versturen.
import postgres from 'npm:postgres@3.4.7';
import push from 'npm:web-push@3.6.7';
import {createHash, timingSafeEqual} from 'node:crypto';
import {Buffer} from 'node:buffer';

const db = postgres(Deno.env.get('SUPABASE_DB_URL')!, {prepare:false,max:1,idle_timeout:10,connect_timeout:6});
const origin = 'https://snel-lees-app.vercel.app';
const headers = {'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'content-type,x-device',
  'Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'};
const reply = (status:number,data:object={}) => Response.json(data,{status,headers});
function allowed(endpoint:string) {
  try {
    const u = new URL(endpoint);
    return u.protocol==='https:' && !u.port && !u.username && !u.password && !u.hash &&
      ['web.push.apple.com','fcm.googleapis.com','updates.push.services.mozilla.com'].includes(u.hostname)
      && u.pathname.length>10 && endpoint.length<2048;
  } catch {return false;}
}
async function config() {
  let [row] = await db`select * from snellezer_push.config`;
  if (!row.vapid) {
    const pair = push.generateVAPIDKeys();
    [row] = await db`update snellezer_push.config set vapid=coalesce(vapid,${db.json(pair)}) returning *`;
  }
  return row;
}
function prepare(endpoint:string,keys:object,vapid:object){
  return push.generateRequestDetails({endpoint,keys},'les',{
    TTL:900,urgency:'normal',vapidDetails:{subject:'mailto:info@elev8solutions.nl',...vapid}});
}
async function dispatch(vapid:object) {
  // Eerst atomair markeren. Een tweede cronrun en de wintertijd kunnen geen dubbele melding maken.
  const due = await db`update snellezer_push.devices d set sent_day=q.today
    from (select * from snellezer_push.due limit 50) q
    where d.owner_hash=q.owner_hash and d.sent_day is distinct from q.today
      and d.skip_day is distinct from q.today returning d.owner_hash,d.endpoint,d.keys`;
  await Promise.all(due.map(async device=>{
    try {
      if(!allowed(device.endpoint))return;
      const request=prepare(device.endpoint,device.keys,vapid);
      const res=await fetch(device.endpoint,{method:'POST',headers:request.headers,body:request.body,
        redirect:'error',signal:AbortSignal.timeout(8000)});
      await res.body?.cancel();
      if([404,410].includes(res.status))await db`delete from snellezer_push.devices
        where owner_hash=${device.owner_hash} and endpoint=${device.endpoint}`;
      else if(!res.ok)console.warn('Push geweigerd',res.status);
    }catch{console.warn('Aflevering mislukt');}
  }));
  return reply(200,{processed:due.length});
}
Deno.serve(async req=>{
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return reply(405);
  try {
    if(Number(req.headers.get('content-length'))>5000)return reply(413);
    const raw=await req.text();
    if(raw.length>5000)return reply(413);
    const body=JSON.parse(raw);
    if(body.action==='dispatch'){
      const key=req.headers.get('x-dispatch');
      if(!key||!/^[a-f0-9-]{36}$/.test(key))return reply(403);
      const row=await config();
      if(!timingSafeEqual(Buffer.from(key),Buffer.from(row.dispatch_key)))return reply(403);
      return await dispatch(row.vapid);
    }
    if(req.headers.get('origin')!==origin)return reply(403);
    if(body.action==='config')return reply(200,{key:(await config()).vapid.publicKey});
    const token=req.headers.get('x-device')||'';
    if(!/^[a-f0-9]{64}$/.test(token))return reply(403);
    const owner=createHash('sha256').update(token).digest('hex');
    if(body.action==='remove'){
      await db`delete from snellezer_push.devices where owner_hash=${owner}`;
      return reply(200);
    }
    const {minute,zone,skip,subscription}=body;
    const {endpoint,keys}=subscription||{};
    if(body.action!=='save'||!Number.isInteger(minute)||minute<0||minute>1439||
       typeof zone!=='string'||zone.length>64||!allowed(endpoint)||typeof endpoint!=='string'||
       typeof keys?.auth!=='string'||!/^[\w-]{22}$/.test(keys.auth)||
       typeof keys?.p256dh!=='string'||!/^[\w-]{87}$/.test(keys.p256dh)||typeof skip!=='boolean')return reply(400);
    const [valid]=await db`select 1 from pg_timezone_names where name=${zone}`;
    if(!valid)return reply(400);
    // Check dat de sleutels bruikbaar zijn zonder een melding te versturen.
    const {vapid}=await config();
    prepare(endpoint,{auth:keys.auth,p256dh:keys.p256dh},vapid);
    await db`insert into snellezer_push.devices(owner_hash,endpoint,keys,zone,minute,skip_day)
      values(${owner},${endpoint},${db.json({auth:keys.auth,p256dh:keys.p256dh})},${zone},${minute},
      case when ${skip} then timezone(${zone},now())::date end)
      on conflict(owner_hash) do update set endpoint=excluded.endpoint,keys=excluded.keys,zone=excluded.zone,
      minute=excluded.minute,skip_day=excluded.skip_day,verified_at=now()`;
    return reply(200);
  }catch(err){
    if(err instanceof SyntaxError)return reply(400);
    if(err?.code==='23505')return reply(409);
    console.error('Pushservice',err?.name,err?.code);
    return reply(503);
  }
});
