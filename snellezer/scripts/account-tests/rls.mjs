import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
const db=new PGlite();
const A='00000000-0000-4000-8000-000000000001',B='00000000-0000-4000-8000-000000000002';
const settings=JSON.stringify({enabled:false,font:'standard',fontSize:20,letterSpacing:0,wordSpacing:0,lineHeight:1.7,overlay:'none',overlayOpacity:20,background:'white',bionic:false,syllables:false,lineGuide:false});
const as=async (id)=>db.exec("reset role; set role authenticated; set request.jwt.claim.sub='"+id+"'; set request.jwt.claim.sid='"+id+"';");
const rows=async(sql)=>(await db.query(sql)).rows;
try{
await db.exec(`create role anon;create role authenticated;create schema auth;
grant usage on schema auth to authenticated;
create table auth.users(id uuid primary key,is_anonymous boolean,created_at timestamptz,deleted_at timestamptz,banned_until timestamptz);
create table auth.sessions(id uuid primary key,user_id uuid,created_at timestamptz,not_after timestamptz);
create function auth.uid() returns uuid language sql stable as $$select current_setting('request.jwt.claim.sub')::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select jsonb_build_object('session_id',current_setting('request.jwt.claim.sid'),'amr',jsonb_build_array(jsonb_build_object('method',current_setting('request.jwt.claim.method'))))$$;`);
await db.exec(readFileSync('supabase/migrations/20261220121707_reader_backups.sql','utf8'));
for(const id of [A,B]){
 await db.query('insert into auth.users values ($1,false,now()-make_interval(days=>30),null,null)',[id]);
 await db.query('insert into auth.sessions values ($1,$1,now(),null)',[id]);
}
await db.exec("set request.jwt.claim.method='otp'");
await as(A);
await db.query("insert into public.reader_backups values ($1,gen_random_uuid(),'{1,2}',$2)",[A,settings]);
assert.equal((await rows('select * from reader_backups')).length,1);
await assert.rejects(db.query("insert into public.reader_backups values ($1,gen_random_uuid(),'{1}',$2)",[B,settings]),/row-level/);
await assert.rejects(db.query("update reader_backups set settings=settings || '{\"book\":\"private\"}'::jsonb"),/check constraint/);
await db.exec("set request.jwt.claim.method='password'");
assert.equal((await rows('select * from reader_backups')).length,0);
await db.exec("set request.jwt.claim.method='oauth'");
assert.equal((await rows('select * from reader_backups')).length,1);
await as(B);
assert.equal((await rows('select * from reader_backups')).length,0);
assert.equal((await rows("update reader_backups set days='{2}' returning *")).length,0);
await assert.rejects(db.query('delete from reader_backups'),/permission denied/);
await db.exec('reset role; set role anon');
await assert.rejects(db.query('select * from reader_backups'),/permission denied/);
await db.exec('reset role;delete from auth.sessions');
await as(A);
assert.equal((await rows('select * from reader_backups')).length,0);
assert.equal((await rows('select reader_session_recent() as ok'))[0].ok,false);
console.log('PASS PostgreSQL: own copy, foreign owner, unknown fields, A/B isolation, denied deletes, guest and revoked session');
}finally{await db.close()}
