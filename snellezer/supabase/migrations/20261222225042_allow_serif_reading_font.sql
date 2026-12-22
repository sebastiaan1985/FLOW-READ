-- Extend only the allowed reading-font value. Other validation and RLS remain unchanged.
alter table public.reader_backups
 drop constraint reader_backups_settings_check,
 add constraint reader_backups_settings_check check(
  jsonb_typeof(settings)='object' and octet_length(settings::text)<=512
  and settings ?& array['font','fontSize','letterSpacing','wordSpacing','lineHeight','background','overlay','overlayOpacity','enabled','bionic','syllables','lineGuide']
  and settings - array['font','fontSize','letterSpacing','wordSpacing','lineHeight','background','overlay','overlayOpacity','enabled','bionic','syllables','lineGuide']='{}'::jsonb
  and settings->'font' in ('"standard"','"dyslexic"','"comic"','"serif"')
  and settings->'background' in ('"white"','"cream"','"dark"','"gray"')
  and settings->'overlay' in ('"none"','"cream"','"blue"','"green"','"pink"','"lilac"')
  and jsonb_typeof(settings->'enabled')='boolean' and jsonb_typeof(settings->'bionic')='boolean'
  and jsonb_typeof(settings->'lineGuide')='boolean' and jsonb_typeof(settings->'syllables')='boolean'
  and jsonb_typeof(settings->'fontSize')='number' and (settings->>'fontSize')::numeric between 16 and 32
  and jsonb_typeof(settings->'overlayOpacity')='number' and (settings->>'overlayOpacity')::numeric between 5 and 60
  and jsonb_typeof(settings->'wordSpacing')='number' and (settings->>'wordSpacing')::numeric between 0 and 3
  and jsonb_typeof(settings->'lineHeight')='number' and (settings->>'lineHeight')::numeric between 1.3 and 2.5
  and jsonb_typeof(settings->'letterSpacing')='number' and (settings->>'letterSpacing')::numeric between 0 and 4
 );
