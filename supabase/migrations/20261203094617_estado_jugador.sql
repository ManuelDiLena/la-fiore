-- Estado del jugador (lesionado, ausente...) visible para todo el equipo
create type public.player_status as enum ('disponible', 'lesionado', 'ausente', 'otro');

alter table public.players
  add column status public.player_status not null default 'disponible',
  add column reason_status text,
  add constraint long_reason_status_players
    check (reason_status is null or char_length(reason_status) <= 140),
  add constraint no_reason_available_players
    check (status <> 'disponible' or reason_status is null),
  add constraint other_requires_reason_player
    check (status <> 'otro' or nullif(btrim(reason_status), '') is not null);