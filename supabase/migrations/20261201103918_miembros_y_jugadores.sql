-- La Fiore: miembros (acceso y roles), jugadores y RLS

create schema if not exists private;

create type public.rol_app as enum ('admin', 'capitan', 'jugador');
create type public.player_position as enum ('arquero', 'defensa', 'mediocampista', 'delantero');

-- Quién puede entrar en la app y con qué rol
create table public.members (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(btrim(email)) and email like '%_@_%'),
  rol public.rol_app not null default 'jugador',
  active boolean not null default true,
  user_id uuid unique references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Ficha deportiva (puede existir sin cuenta)
create table public.players (
  id uuid primary key default gen_random_uuid(),
  member_id uuid unique references public.members (id) on delete set null,
  fullname text not null check (char_length(btrim(fullname)) between 1 and 80),
  nickname text check (char_length(nickname) <= 30),
  dorsal smallint check (dorsal between 1 and 99),
  position public.player_position not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- No se repite el dorsal entre jugadores activos
create unique index players_dorsal_active_idx on public.players (dorsal) where active;

-- Funciones auxiliares (esquema no expuesto en la API)
create function private.my_rol()
returns public.rol_app
language sql stable security definer set search_path = ''
as $$
  select rol from public.members where user_id = (select auth.uid()) and active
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

-- Al crear un miembro o cambiar su email: normalizar y vincular si la cuenta ya existe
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

-- Al registrarse un usuario (o cambiar/confirmar su email): vincular con su acceso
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

-- Siempre debe quedar al menos un administrador activo
create function private.protect_last_admin()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if old.rol = 'admin' and old.active
    and (tg_op = 'DELETE' or new.rol <> 'admin' or not new.active)
    and not exists (
      select 1 from public.members
      where rol = 'admin' and active and id <> old.id
    )
  then
    raise exception 'At least one active admin must remain';
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end
$$;

-- Reglas por columna que RLS no puede expresar
create function private.protect_player()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_rol public.rol_app;
begin
  -- Sin usuario: SQL Editor o tareas del servidor
  if (select auth.uid()) is null then return new; end if;
  v_rol := private.my_rol();
  if v_rol = 'admin' then return new; end if;
  -- Solo el admin vincula fichas con cuentas
  if tg_op = 'INSERT' then
    if new.member_id is not null then
      raise exception 'Only the admin can link a record to an access point';
    end if;
    return new;
  end if;
  if new.member_id is distinct from old.member_id
    -- se permite la desvinculación automática al borrar un acceso
    and not (new.member_id is null and not exists (
      select 1 from public.members where id = old.member_id))
  then
    raise exception 'Only the admin can link a record to an access point';
  end if;
  if v_rol = 'capitan' then return new; end if;
  -- Un jugador solo puede cambiar su apodo
  if (to_jsonb(new) - array['nickname', 'updated_at', 'member_id'])
    is distinct from (to_jsonb(old) - array['nickname', 'updated_at', 'member_id'])
  then
    raise exception 'You can only change your nickname';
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

create trigger on_auth_user_link
  after insert or update of email, email_confirmed_at on auth.users
  for each row execute function private.link_user();

-- Permisos de funciones
revoke execute on all functions in schema private from public;
grant usage on schema private to authenticated;
grant execute on function private.my_rol(), private.my_member_id() to authenticated;

-- Permisos de tablas (grants)
revoke all on public.members, public.players from anon, authenticated;

grant select, delete on public.members to authenticated;
-- user_id no se puede escribir desde la API: lo gestionan los triggers
grant insert (email, rol, active) on public.members to authenticated;
grant update (email, rol, active) on public.members to authenticated;

grant select, insert, update, delete on public.players to authenticated;
grant all on public.members, public.players to service_role;

-- Row Level Security
alter table public.members enable row level security;
alter table public.players enable row level security;

create policy "members: view one's own, or all if admin"
  on public.members for select to authenticated
  using (user_id = (select auth.uid()) or (select private.my_rol()) = 'admin');

create policy "members: create—admin only"
  on public.members for insert to authenticated
  with check ((select private.my_rol()) = 'admin');

create policy "members: edit-admin only"
  on public.members for update to authenticated
  using ((select private.my_rol()) = 'admin')
  with check ((select private.my_rol()) = 'admin');

create policy "members: delete-admin only"
  on public.members for delete to authenticated
  using ((select private.my_rol()) = 'admin');

create policy "players: view-member only"
  on public.players for select to authenticated
  using ((select private.my_rol()) is not null);

create policy "players: create admin or captain only"
  on public.players for insert to authenticated
  with check ((select private.my_rol()) in ('admin', 'capitan'));

create policy "players: edit staff or your own profile"
  on public.players for update to authenticated
  using ((select private.my_rol()) in ('admin', 'capitan')
        or member_id = (select private.my_member_id()))
  with check ((select private.my_rol()) in ('admin', 'capitan')
        or member_id = (select private.my_member_id()));

create policy "players: remove admin or captain only"
  on public.players for delete to authenticated
  using ((select private.my_rol()) in ('admin', 'capitan'));