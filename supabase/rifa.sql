-- Rifas de CriptoUNAM (criptounam.xyz/rifa y /rifa/tombola).
-- Ejecutar una vez en el SQL editor de Supabase.
--
-- Cada persona entra con su sesión de Privy y deja su UID de Bitget: el
-- servidor toma la wallet de su cuenta, no la que mande el navegador. Una
-- wallet y un UID por persona. El sorteo lo hace /api/rifa
-- (action=rifa-sortear) con crypto.randomInt, solo para organizadores.
--
-- RLS activado y sin policies: todo pasa por la API con la service role, así
-- que nadie descarga nombres, wallets ni UID de Bitget con la anon key.

create table if not exists rifa_participantes (
  id          bigint generated always as identity primary key,
  rifa        text not null,                                   -- slug, p. ej. 'bitget-navidad-2026'
  privy_id    text not null,
  wallet      text not null check (wallet ~ '^0x[0-9a-f]{40}$'),
  nombre      text check (char_length(nombre) between 2 and 60),  -- opcional: cómo cantarlo si gana
  bitget_uid  text not null check (bitget_uid ~ '^[0-9]{6,12}$'),  -- el boleto: UID de Bitget
  activo      boolean not null default true,                   -- false: no vino / es del staff
  creado_en   timestamptz not null default now(),
  unique (rifa, privy_id),
  unique (rifa, wallet),
  unique (rifa, bitget_uid)
);

create table if not exists rifa_ganadores (
  id              bigint generated always as identity primary key,
  rifa            text not null,
  premio          text not null,
  participante_id bigint not null references rifa_participantes(id) on delete cascade,
  ausente         boolean not null default false,              -- "No está": el lugar se vuelve a sortear
  sorteado_por    text,
  sorteado_en     timestamptz not null default now()
);

-- Nadie gana dos veces en la misma rifa (salvo que se haya marcado ausente).
create unique index if not exists rifa_ganadores_unico
  on rifa_ganadores (rifa, participante_id) where not ausente;
create index if not exists rifa_participantes_rifa on rifa_participantes (rifa, creado_en);
create index if not exists rifa_ganadores_rifa on rifa_ganadores (rifa, sorteado_en);

alter table rifa_participantes enable row level security;
alter table rifa_ganadores enable row level security;
