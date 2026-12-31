-- Shared households: a plan that several accounts can see or change.

create table public.households (
  id uuid primary key default gen_random_uuid(),
  -- Deleting the account of the owner also ends the household.
  owner_id uuid not null unique references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.household_members (
  -- Everyone is in one household at most.
  user_id uuid primary key references auth.users (id) on delete cascade,
  household_id uuid not null references public.households (id) on delete cascade,
  role text not null check (role in ('owner', 'edit', 'view')),
  joined_at timestamptz not null default now()
);
create index household_members_household on public.household_members (household_id);

-- One row for every small piece of the plan, such as "meal/2026-12-28/4/Dinner". Two people who
-- change different meals at the same time never overwrite each other.
create table public.household_items (
  household_id uuid not null references public.households (id) on delete cascade,
  key text not null check (length(key) between 3 and 200),
  value jsonb not null check (length(value::text) < 20000),
  updated_at timestamptz not null default now(),
  primary key (household_id, key)
);

create table public.household_invites (
  code text primary key,
  household_id uuid not null references public.households (id) on delete cascade,
  role text not null check (role in ('edit', 'view')),
  expires_at timestamptz not null default now() + interval '7 days'
);
create index household_invites_household on public.household_invites (household_id);

-- Nobody reads or writes these tables directly. The functions below check who is asking.
alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.household_items enable row level security;
alter table public.household_invites enable row level security;
revoke all on public.households, public.household_members, public.household_items,
  public.household_invites from anon, authenticated;

-- Saves changes, such as {"lock/2026-12-28/4/Dinner": true}, and returns the whole household.
-- null removes a piece. Changes that someone may not make are skipped, so the answer is always what
-- is really saved. Returns null for someone without a household.
create function public.sync_household(changes jsonb default '{}')
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  mine public.household_members;
  change record;
  kind text;
  person text;
begin
  select * into mine from public.household_members where user_id = me;
  if mine.household_id is null then
    return null;
  end if;

  if jsonb_typeof(changes) <> 'object' or length(changes::text) > 500000 then
    raise exception 'invalid_changes';
  end if;

  for change in select * from jsonb_each(changes) loop
    kind := split_part(change.key, '/', 1);
    person := split_part(change.key, '/', 2);

    if kind in ('person', 'avoid', 'diet', 'vote') then
      -- People with an account only change their own name, food needs and votes.
      if person <> me::text and (
        mine.role = 'view' or kind = 'vote' or exists (
          select from public.household_members other
          where other.household_id = mine.household_id and other.user_id::text = person
        )
      ) then
        continue;
      end if;
    elsif mine.role = 'view' then
      continue;
    elsif kind not in ('setting', 'own', 'meal', 'lock', 'basket', 'typed', 'poll', 'event', 'recipe') then
      continue;
    end if;

    if change.value = 'null'::jsonb then
      delete from public.household_items
        where household_id = mine.household_id and key = change.key;
    else
      insert into public.household_items (household_id, key, value)
        values (mine.household_id, change.key, change.value)
        on conflict (household_id, key)
        do update set value = excluded.value, updated_at = now();
    end if;
  end loop;

  -- Weeks that are over. People in other time zones can still be in last week.
  delete from public.household_items
    where household_id = mine.household_id
      and substring(key from '^(?:meal|lock|basket|typed|poll|event|vote/[^/]+)/(\d{4}-\d{2}-\d{2})/?')
        < to_char(now() - interval '21 days', 'YYYY-MM-DD');

  if (select count(*) from public.household_items where household_id = mine.household_id) > 3000 then
    raise exception 'household_full';
  end if;

  return jsonb_build_object(
    'id', mine.household_id,
    'role', mine.role,
    'members', (
      select jsonb_agg(user_id order by joined_at)
      from public.household_members where household_id = mine.household_id
    ),
    'items', coalesce((
      select jsonb_object_agg(key, value)
      from public.household_items where household_id = mine.household_id
    ), '{}')
  );
end;
$$;

-- Makes a code that one person can join with. The first invite also starts the household.
create function public.create_household_invite(invite_role text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  mine public.household_members;
  new_code text;
begin
  if me is null then
    raise exception 'not_signed_in';
  end if;
  select * into mine from public.household_members where user_id = me;
  if mine.household_id is null then
    insert into public.households (owner_id) values (me) returning id into mine.household_id;
    insert into public.household_members (user_id, household_id, role)
      values (me, mine.household_id, 'owner');
  elsif mine.role <> 'owner' then
    raise exception 'not_owner';
  end if;

  delete from public.household_invites
    where household_id = mine.household_id and expires_at < now();
  if (select count(*) from public.household_invites where household_id = mine.household_id) >= 20 then
    raise exception 'too_many_invites';
  end if;

  -- The first 12 digits of a random uuid are all random.
  new_code := upper(left(replace(gen_random_uuid()::text, '-', ''), 12));
  insert into public.household_invites (code, household_id, role)
    values (new_code, mine.household_id, invite_role);
  return new_code;
end;
$$;

-- What someone sees before joining: who invited them, and the people without an account, because one
-- of those can be them. Their food needs are only shared after joining.
create function public.look_up_household_invite(invite_code text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'role', invite.role,
    'owner', (
      select value ->> 'name' from public.household_items
      where household_id = home.id and key = 'person/' || home.owner_id
    ),
    'people', coalesce((
      select jsonb_agg(jsonb_build_object('id', substr(item.key, 8), 'name', item.value ->> 'name'))
      from public.household_items item
      where item.household_id = home.id
        and item.key like 'person/%'
        and not exists (
          select from public.household_members member
          where member.household_id = home.id and 'person/' || member.user_id = item.key
        )
    ), '[]')
  )
  from public.household_invites invite
  join public.households home on home.id = invite.household_id
  where (select auth.uid()) is not null
    and invite.code = invite_code
    and invite.expires_at > now();
$$;

-- Joins with a code. Someone who was already in the household without an account takes over that
-- person, and gets back the food needs that were filled in for them.
create function public.join_household(invite_code text, person_name text, person_id text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  invite public.household_invites;
  old public.household_members;
  needs jsonb := '{"avoid": [], "diet": []}';
begin
  if me is null then
    raise exception 'not_signed_in';
  end if;

  -- Only one person can use a code, also when two try at the same moment.
  delete from public.household_invites
    where code = invite_code and expires_at > now()
    returning * into invite;
  if invite.code is null then
    raise exception 'invalid_invite';
  end if;

  select * into old from public.household_members where user_id = me;
  if old.household_id = invite.household_id then
    raise exception 'already_joined';
  elsif old.household_id is not null then
    -- A household with nobody else in it can go. Anything else has to be left first.
    if old.role = 'owner' and not exists (
      select from public.household_members
      where household_id = old.household_id and user_id <> me
    ) then
      delete from public.households where id = old.household_id;
    else
      raise exception 'other_household';
    end if;
  end if;

  if person_id is not null and exists (
    select from public.household_items
    where household_id = invite.household_id and key = 'person/' || person_id
  ) and not exists (
    select from public.household_members
    where household_id = invite.household_id and user_id::text = person_id
  ) then
    select jsonb_build_object(
      'avoid', coalesce(jsonb_agg(substr(key, length(person_id) + 8))
        filter (where split_part(key, '/', 1) = 'avoid'), '[]'),
      'diet', coalesce(jsonb_agg(substr(key, length(person_id) + 7))
        filter (where split_part(key, '/', 1) = 'diet'), '[]')
    ) into needs
    from public.household_items
    where household_id = invite.household_id and split_part(key, '/', 2) = person_id;

    -- Their needs stay on the household under the new account, so no allergy is ever missing.
    update public.household_items
      set key = split_part(key, '/', 1) || '/' || me || substr(key, length(split_part(key, '/', 1)) + length(person_id) + 2)
      where household_id = invite.household_id
        and split_part(key, '/', 1) in ('person', 'avoid', 'diet')
        and split_part(key, '/', 2) = person_id;
  end if;

  insert into public.household_members (user_id, household_id, role)
    values (me, invite.household_id, invite.role);
  insert into public.household_items (household_id, key, value)
    values (invite.household_id, 'person/' || me, jsonb_build_object('name', left(person_name, 60)))
    on conflict (household_id, key) do update set value = excluded.value;
  return needs;
end;
$$;

-- Leaves the household. When the owner leaves, it ends for everyone.
create function public.leave_household()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  mine public.household_members;
begin
  delete from public.households where owner_id = me;
  delete from public.household_members where user_id = me returning * into mine;
  delete from public.household_items
    where household_id = mine.household_id
      and split_part(key, '/', 1) in ('person', 'avoid', 'diet', 'vote')
      and split_part(key, '/', 2) = me::text;
end;
$$;

-- Lets the owner take someone with an account out of the household.
create function public.remove_household_member(member_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  home uuid;
begin
  select id into home from public.households where owner_id = (select auth.uid());
  if home is null or member_id = (select auth.uid()) then
    raise exception 'not_owner';
  end if;
  delete from public.household_members where household_id = home and user_id = member_id;
  if found then
    delete from public.household_items
      where household_id = home
        and split_part(key, '/', 1) in ('person', 'avoid', 'diet', 'vote')
        and split_part(key, '/', 2) = member_id::text;
  end if;
end;
$$;

-- Only signed-in people can call these.
revoke execute on function
  public.sync_household(jsonb),
  public.create_household_invite(text),
  public.look_up_household_invite(text),
  public.join_household(text, text, text),
  public.leave_household(),
  public.remove_household_member(uuid)
from public, anon;
grant execute on function
  public.sync_household(jsonb),
  public.create_household_invite(text),
  public.look_up_household_invite(text),
  public.join_household(text, text, text),
  public.leave_household(),
  public.remove_household_member(uuid)
to authenticated;
