create schema if not exists private;

create type public.app_role as enum ('admin', 'capitan', 'jugador');
create type public.player_position as enum ('arquero', 'defensa', 'mediocampista', 'delantero');

-- Who can access the app and in what rolee
create table public.members (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(btrim(email)) and email like '%_@_%'),
  role public.app_role not null default 'jugador',
  active boolean not null default true,
  user_id uuid unique references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Sports profile (can be created without an account)
create table public.players (
  id uuid primary key default gen_random_uuid(),
  member_id uuid unique references public.members (id) on delete set null,
  fullname text not null check (char_length(btrim(fullname)) between 1 and 80),
  nickname text check (char_length(nickname) <= 30),
  jersey_number smallint check (jersey_number between 1 and 99),
  position public.player_position not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Jersey numbers are not repeated amongst active players
create unique index players_jersey_number_active_idx on public.players (jersey_number) where active;

-- Auxiliary functions (not documented in the API)
create function private.my_role()
returns public.app_role
language sql stable security definer set search_path = ''
as $$
  select role from public.members where user_id = (select auth.uid()) and active
$$;

create function private.my_member_id()
returns uuid
language sql stable security definer set search_path = ''
as $$
  select id from public.members where user_id = (select auth.uid()) and active
$$;

create function private.set_updated_at()
returns trigger language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end
$$;

-- When creating a member or changing their email address: normalise and link the account if it already exists
create function private.prepare_member()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  new.email := lower(btrim(new.email));
  if tg_op = 'INSERT' or new.email is distinct from old.email then
    new.user_id := (
      select u.id from auth.users u
      where lower(u.email) = new.email and u.email_confirmed_at is not null
      limit 1
    );
  end if;
  return new;
end
$$;

-- When a user registers (or changes/confirms their email address): link this to their login
create function private.link_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.members set user_id = null
  where user_id = new.id and email is distinct from lower(new.email);

  if new.email_confirmed_at is not null then
    update public.members set user_id = new.id
    where email = lower(new.email) and user_id is null;
  end if;
  return new;
end
$$;

-- There must always be at least one active admin
create function private.protect_last_admin()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if old.role = 'admin' and old.active
    and (tg_op = 'DELETE' or new.role <> 'admin' or not new.active)
    and not exists (
      select 1 from public.members
      where role = 'admin' and active and id <> old.id
    )
  then
    raise exception 'Debe quedar al menos un admin activo';
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end
$$;

-- Rules per column that RLS cannot express
create function private.protect_player()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_role public.app_role;
begin
  -- no user: SQL Editor or server tasks
  if (select auth.uid()) is null then return new; end if;
  v_role := private.my_role();
  if v_role = 'admin' then return new; end if;

  -- only the admin can link records to accounts
  if tg_op = 'INSERT' then
    if new.member_id is not null then
      raise exception 'Solo el admin puede vincular una ficha con un acceso';
    end if;
    return new;
  end if;

  if new.member_id is distinct from old.member_id
    -- automatic de-linking is permitted when an access is deleted
    and not (new.member_id is null and not exists (
      select 1 from public.members where id = old.member_id))
  then
    raise exception 'Solo el admin puede vincular una ficha con un acceso';
  end if;

  if v_role = 'capitan' then return new; end if;

  -- A player can only change their nickname
  if (to_jsonb(new) - array['nickname', 'updated_at', 'member_id'])
    is distinct from (to_jsonb(old) - array['nickname', 'updated_at', 'member_id'])
  then
    raise exception 'Solo puedes cambiar tu apodo';
  end if;
  return new;
end
$$;

create trigger members_10_prepare before insert or update on public.members
  for each row execute function private.prepare_member();
create trigger members_20_last_admin before update or delete on public.members
  for each row execute function private.protect_last_admin();
create trigger members_30_updated_at before update on public.members
  for each row execute function private.set_updated_at();

create trigger players_10_protect before insert or update on public.players
  for each row execute function private.protect_player();
create trigger players_20_updated_at before update on public.players
  for each row execute function private.set_updated_at();

create trigger on_auth_user_links
  after insert or update of email, email_confirmed_at on auth.users
  for each row execute function private.link_user();

-- Role permissions
revoke execute on all functions in schema private from public;
grant usage on schema private to authenticated;
grant execute on function private.my_role(), private.my_member_id() to authenticated;

-- Table permissions (grants)
revoke all on public.members, public.players from anon, authenticated;

grant select, delete on public.members to authenticated;
-- user_id cannot be written via the API: this is handled by triggers
grant insert (email, role, active) on public.members to authenticated;
grant update (email, role, active) on public.members to authenticated;

grant select, insert, update, delete on public.players to authenticated;
grant all on public.members, public.players to service_role;

-- Row Level Security
alter table public.members enable row level security;
alter table public.players enable row level security;

create policy "miembros: ver el propio o todo si admin"
  on public.members for select to authenticated
  using (user_id = (select auth.uid()) or (select private.my_role()) = 'admin');

create policy "miembros: crear solo admin"
  on public.members for insert to authenticated
  with check ((select private.my_role()) = 'admin');

create policy "miembros: editar solo admin"
  on public.members for update to authenticated
  using ((select private.my_role()) = 'admin')
  with check ((select private.my_role()) = 'admin');

create policy "miembros: borrar solo admin"
  on public.members for delete to authenticated
  using ((select private.my_role()) = 'admin');

create policy "jugadores: ver si es miembro"
  on public.players for select to authenticated
  using ((select private.my_role()) is not null);

create policy "jugadores: crear admin o capitan"
  on public.players for insert to authenticated
  with check ((select private.my_role()) in ('admin', 'capitan'));

create policy "jugadores: editar staff o ficha propia"
  on public.players for update to authenticated
  using ((select private.my_role()) in ('admin', 'capitan')
        or member_id = (select private.my_member_id()))
  with check ((select private.my_role()) in ('admin', 'capitan')
        or member_id = (select private.my_member_id()));

create policy "jugadores: borrar admin o capitan"
  on public.players for delete to authenticated
  using ((select private.my_role()) in ('admin', 'capitan'));