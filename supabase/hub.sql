-- Hub universitario de tecnología (criptounam.xyz/hub y /perfil).
-- Ejecutar una vez en el SQL editor de Supabase.
--
-- RLS activado y sin policies: todo pasa por /api/hub con la service role. Con
-- la anon key nadie puede leer quién estudia qué, ni inventar votos.
-- Se guarda lo mínimo: nombre, escuela, carrera y semestre. Sin número de
-- cuenta, correo, teléfono ni edad.

create table if not exists hub_miembros (
  privy_id       text primary key,
  nombre         text not null check (char_length(nombre) between 2 and 60),
  universidad    text not null check (char_length(universidad) between 2 and 40),  -- clave de api/_lib/hub.ts
  otra           text check (char_length(otra) <= 80),        -- nombre de la universidad si eligió 'otra'
  plantel        text not null check (char_length(plantel) between 2 and 80),      -- facultad, escuela o campus
  carrera        text not null check (char_length(carrera) between 2 and 80),
  semestre       text not null check (semestre ~ '^([1-9]|1[0-2]|posgrado|egreso)$'),
  escuelas       text[] not null check (array_length(escuelas, 1) between 1 and 3
                   and escuelas <@ array['builders','aceleradora','comunidad']),
  meta           text check (char_length(meta) <= 240),       -- qué quiere construir
  creado_en      timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index if not exists hub_miembros_universidad on hub_miembros (universidad);

-- Ideas de la comunidad. Nacen en 'revision' y solo se ven al aprobarlas.
create table if not exists hub_propuestas (
  id         bigint generated always as identity primary key,
  privy_id   text not null references hub_miembros(privy_id) on delete cascade,
  titulo     text not null check (char_length(titulo) between 6 and 90),
  detalle    text not null check (char_length(detalle) between 20 and 500),
  escuela    text not null check (escuela in ('builders','aceleradora','comunidad')),
  estado     text not null default 'revision' check (estado in ('revision','abierta','en_marcha','hecha','oculta')),
  creado_en  timestamptz not null default now()
);
create index if not exists hub_propuestas_estado on hub_propuestas (estado, creado_en desc);

create table if not exists hub_votos (
  propuesta_id bigint not null references hub_propuestas(id) on delete cascade,
  privy_id     text not null references hub_miembros(privy_id) on delete cascade,
  creado_en    timestamptz not null default now(),
  primary key (propuesta_id, privy_id)
);

alter table hub_miembros enable row level security;
alter table hub_propuestas enable row level security;
alter table hub_votos enable row level security;
