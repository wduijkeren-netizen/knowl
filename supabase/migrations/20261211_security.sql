-- Beveiliging: gedeelde items alleen via de geheime link, lid worden alleen met een geldige
-- uitnodiging, bezoekersstatistieken alleen voor de beheerder.

-- 1. Gedeelde items ophalen met de geheime link (geeft alleen dat ene item terug)
create or replace function public.get_shared_note(p_token text)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object('id', n.id, 'title', n.title, 'content', n.content, 'subject', n.subject, 'updated_at', n.updated_at)
  from public.notes n
  where n.share_token::text = p_token and n.is_public = true
  limit 1
$$;

create or replace function public.get_shared_moment(p_token text)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object('title', m.title, 'description', m.description, 'category', m.category,
                           'learned_at', m.learned_at, 'duration_minutes', m.duration_minutes, 'photo_url', m.photo_url)
  from public.learning_moments m
  where m.share_token::text = p_token and m.is_public = true
  limit 1
$$;

create or replace function public.get_shared_flashcards(p_token text)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'id', s.id, 'title', s.title, 'vak', s.vak,
    'cards', coalesce((select json_agg(json_build_object('id', c.id, 'front', c.front, 'back', c.back) order by c.created_at)
                       from public.flashcards c where c.set_id = s.id), '[]'::json))
  from public.flashcard_sets s
  where s.share_token::text = p_token and s.is_public = true
  limit 1
$$;

-- 2. Lid worden van een flashcard-set kan alleen met de uitnodigingscode
create or replace function public.join_flashcard_set(p_token text)
returns json language plpgsql security definer set search_path = public as $$
declare s record;
begin
  select id, title, vak, user_id into s from public.flashcard_sets where edit_token::text = p_token limit 1;
  if s.id is null then return null; end if;
  if auth.uid() is not null and s.user_id <> auth.uid() then
    insert into public.flashcard_set_members (set_id, user_id)
    select s.id, auth.uid()
    where not exists (select 1 from public.flashcard_set_members m where m.set_id = s.id and m.user_id = auth.uid());
  end if;
  return json_build_object('id', s.id, 'title', s.title, 'vak', s.vak);
end
$$;

revoke all on function public.get_shared_note(text), public.get_shared_moment(text), public.get_shared_flashcards(text), public.join_flashcard_set(text) from public;
grant execute on function public.get_shared_note(text), public.get_shared_moment(text), public.get_shared_flashcards(text), public.join_flashcard_set(text) to anon, authenticated;

-- 3. Gedeelde items zijn niet meer op te zoeken zonder link
drop policy if exists "read public notes" on public.notes;
drop policy if exists "Publieke sets lezen" on public.flashcard_sets;
drop policy if exists "Publieke kaarten lezen" on public.flashcards;

-- 4. Jezelf toevoegen aan andermans set gaat alleen nog via join_flashcard_set
drop policy if exists "Eigen lidmaatschappen" on public.flashcard_set_members;
drop policy if exists "Eigen lidmaatschappen lezen" on public.flashcard_set_members;
create policy "Eigen lidmaatschappen lezen" on public.flashcard_set_members for select using (auth.uid() = user_id);
drop policy if exists "Eigen lidmaatschap opzeggen" on public.flashcard_set_members;
create policy "Eigen lidmaatschap opzeggen" on public.flashcard_set_members for delete using (auth.uid() = user_id);

-- 5. Groepsstudie-sessies alleen voor ingelogde gebruikers
drop policy if exists "Read group sessions" on public.group_sessions;
drop policy if exists "Ingelogd sessies lezen" on public.group_sessions;
create policy "Ingelogd sessies lezen" on public.group_sessions for select to authenticated using (true);

-- 6. Bezoekersstatistieken alleen voor de beheerder; gasten mogen nog wel korte events loggen
drop policy if exists "Authenticated users kunnen events lezen" on public.guest_events;
drop policy if exists "Alleen beheerder leest events" on public.guest_events;
create policy "Alleen beheerder leest events" on public.guest_events for select to authenticated
  using ((auth.jwt() ->> 'email') = 'wduijkeren@hotmail.nl');
alter table public.guest_events drop constraint if exists guest_events_size;
alter table public.guest_events add constraint guest_events_size
  check (char_length(event_type) <= 50 and (metadata is null or pg_column_size(metadata) <= 2000)) not valid;

-- 7. Eigen agenda-items mogen gewijzigd worden (nodig voor de toetsplanner)
drop policy if exists "Gebruiker wijzigt eigen events" on public.agenda_events;
create policy "Gebruiker wijzigt eigen events" on public.agenda_events for update
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
