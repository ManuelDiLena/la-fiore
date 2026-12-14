-- Player status (injured, absent, etc.) visible to the entire team
create type public.player_status as enum ('disponible', 'lesionado', 'ausente', 'otro');

alter table public.players
  add column status public.player_status not null default 'disponible',
  add column reason_status text,
  add constraint players_status_long_reason
    check (reason_status is null or char_length(reason_status) <= 140),
  add constraint players_available_without_reason
    check (status <> 'disponible' or reason_status is null),
  add constraint players_other_require_reason
    check (status <> 'otro' or nullif(btrim(reason_status), '') is not null);