-- Eenmalige installatie voor Snellezer. Alleen de Edge Function gebruikt deze tabellen.
create extension if not exists pg_net with schema extensions;
create schema snellezer_push;
revoke all on schema snellezer_push from public, anon, authenticated;
create table snellezer_push.config (
  singleton boolean primary key default true check(singleton),
  dispatch_key uuid not null default gen_random_uuid(),
  vapid jsonb
);
insert into snellezer_push.config default values;
create table snellezer_push.devices (
  owner_hash text primary key,
  endpoint text not null unique,
  keys jsonb not null,
  zone text not null,
  minute smallint not null check (minute between 0 and 1439),
  skip_day date,
  sent_day date,
  verified_at timestamptz not null default now()
);
revoke all on all tables in schema snellezer_push from public, anon, authenticated;
create index devices_expiry on snellezer_push.devices(verified_at);
create view snellezer_push.due as
select owner_hash, local_now::date as today from snellezer_push.devices
cross join lateral (select timezone(zone,now()) as local_now) t
where extract(hour from local_now)*60+extract(minute from local_now)-minute between 0 and 14
and local_now::date is distinct from skip_day and local_now::date is distinct from sent_day
and verified_at > now()-interval '90 days';
revoke all on snellezer_push.due from public, anon, authenticated;
create function snellezer_push.tick() returns void language plpgsql set search_path='' as $$
begin
  delete from snellezer_push.devices where verified_at <= now()-interval '90 days';
  if exists(select from snellezer_push.due) then
    perform net.http_post(
      url:='https://hmxrwvxfmhsfgfubcpwb.supabase.co/functions/v1/snellezer-push',
      headers:=jsonb_build_object('Content-Type','application/json','x-dispatch',(select dispatch_key from snellezer_push.config)),
      body:='{"action":"dispatch"}'::jsonb,timeout_milliseconds:=25000);
  end if;
end $$;
revoke all on function snellezer_push.tick() from public, anon, authenticated;
select cron.schedule('snellezer-webpush','* * * * *','select snellezer_push.tick()');
