-- Isolated from the old webapp, push subscriptions and website waitlist.
create schema snellezer_private;
revoke all on schema snellezer_private from public, anon, authenticated;
grant usage on schema snellezer_private to authenticated;

-- Require a new OTP or OAuth session, including for existing Snellezer readers.
create table snellezer_private.reader_start (activated timestamptz not null default now());
insert into snellezer_private.reader_start default values;
revoke all on snellezer_private.reader_start from public, anon, authenticated;

create function snellezer_private.active_reader(max_minutes integer)
returns boolean language sql stable security definer set search_path = '' as $$
 select exists(
  select 1 from auth.sessions s join auth.users u on u.id=s.user_id
  where s.user_id=auth.uid() and s.id=(auth.jwt()->>'session_id')::uuid
   and not coalesce(u.is_anonymous,false) and u.deleted_at is null
   and s.created_at >= (select activated from snellezer_private.reader_start)
   and (auth.jwt()->'amr' @> '[{"method":"otp"}]'::jsonb
     or auth.jwt()->'amr' @> '[{"method":"oauth"}]'::jsonb)
   and (u.banned_until is null or u.banned_until<now())
   and (s.not_after is null or s.not_after>now())
   and s.created_at > now()-make_interval(mins=>least(max_minutes,30))
 );
$$;
revoke all on function snellezer_private.active_reader(integer) from public, anon, authenticated;
grant execute on function snellezer_private.active_reader(integer) to authenticated;

create function public.reader_session_recent()
returns boolean language sql stable security invoker set search_path = '' as $$
 select snellezer_private.active_reader(5);
$$;
revoke all on function public.reader_session_recent() from public, anon, authenticated;
grant execute on function public.reader_session_recent() to authenticated;

create table public.reader_backups (
 user_id uuid primary key references auth.users(id) on delete cascade,
 revision uuid not null,
 days smallint[] not null check (cardinality(days)<=28 and coalesce(array_ndims(days),1)=1 and
   days <@ array[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28]::smallint[]),
 settings jsonb not null check(
  jsonb_typeof(settings)='object' and octet_length(settings::text)<=512
  and settings ?& array['font','fontSize','letterSpacing','wordSpacing','lineHeight','background','overlay','overlayOpacity','enabled','bionic','syllables','lineGuide']
  and settings - array['font','fontSize','letterSpacing','wordSpacing','lineHeight','background','overlay','overlayOpacity','enabled','bionic','syllables','lineGuide']='{}'::jsonb
  and settings->'font' in ('"standard"','"dyslexic"','"comic"')
  and settings->'background' in ('"white"','"cream"','"dark"','"gray"')
  and settings->'overlay' in ('"none"','"cream"','"blue"','"green"','"pink"','"lilac"')
  and jsonb_typeof(settings->'enabled')='boolean' and jsonb_typeof(settings->'bionic')='boolean'
  and jsonb_typeof(settings->'lineGuide')='boolean' and jsonb_typeof(settings->'syllables')='boolean'
  and jsonb_typeof(settings->'fontSize')='number' and (settings->>'fontSize')::numeric between 16 and 32
  and jsonb_typeof(settings->'overlayOpacity')='number' and (settings->>'overlayOpacity')::numeric between 5 and 60
  and jsonb_typeof(settings->'wordSpacing')='number' and (settings->>'wordSpacing')::numeric between 0 and 3
  and jsonb_typeof(settings->'lineHeight')='number' and (settings->>'lineHeight')::numeric between 1.3 and 2.5
  and jsonb_typeof(settings->'letterSpacing')='number' and (settings->>'letterSpacing')::numeric between 0 and 4
 )
);
alter table public.reader_backups enable row level security;
revoke all on public.reader_backups from public, anon, authenticated;
grant select,insert,update(days,settings,revision) on public.reader_backups to authenticated;
create policy own_active_copy on public.reader_backups for all to authenticated
 using (user_id=(select auth.uid()) and (select snellezer_private.active_reader(30)))
 with check (user_id=(select auth.uid()) and (select snellezer_private.active_reader(30)));
