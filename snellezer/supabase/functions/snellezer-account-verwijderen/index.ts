import {createClient} from 'npm:@supabase/supabase-js@2.120.1';
const headers={'Access-Control-Allow-Origin':'https://snel-lees-app.vercel.app',
 'Access-Control-Allow-Headers':'authorization, apikey, x-client-info, content-type',
 'Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'};
const reply=(status:number)=>Response.json({deleted:status===200},{status,headers});
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{headers});
 if(req.method!=='POST')return reply(405);
 const origin=req.headers.get('origin');
 if(origin&&origin!==headers['Access-Control-Allow-Origin'])return reply(403);
 const auth=req.headers.get('authorization');
 if(!auth?.startsWith('Bearer '))return reply(401);
 try{
  if((await req.json())?.confirm!==true)return reply(400);
  const url=Deno.env.get('SUPABASE_URL')!;
  const options={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
  const caller=createClient(url,Deno.env.get('SUPABASE_ANON_KEY')!,{...options,global:{headers:{Authorization:auth}}});
  const jwt=auth.slice(7);
  const {data:{user},error}=await caller.auth.getUser(jwt);
  if(error||!user||user.is_anonymous)return reply(401);
  const recent=await caller.rpc('reader_session_recent');
  if(recent.error||recent.data!==true)return reply(403);
  // No Apple refresh token in our storage. Follow TN3194 and direct the
  // reader to revoke the connection after deleting the account.
  const unlinkApple=user.identities?.some(i=>i.provider==='apple')??false;
  const admin=createClient(url,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,options);
  const signedOut=await admin.auth.admin.signOut(jwt,'global');
  if(signedOut.error)return reply(403);
  const deleted=await admin.auth.admin.deleteUser(user.id);
  if(deleted.error)return reply(500);
  return Response.json({deleted:true,unlinkApple},{headers});
 }catch{return reply(400);}
});
