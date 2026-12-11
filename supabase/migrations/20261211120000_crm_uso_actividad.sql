-- Uso del CRM + teletrabajo: heartbeats de sesión y rollup diario por perfil.

create table if not exists public.crm_uso_heartbeat (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  at timestamptz not null default now(),
  path text not null default '/',
  focused boolean not null default true,
  client text not null default 'web'
);

create index if not exists crm_uso_heartbeat_user_at_idx
  on public.crm_uso_heartbeat (user_id, at desc);

create index if not exists crm_uso_heartbeat_dia_idx
  on public.crm_uso_heartbeat ((timezone('Europe/Madrid', at)::date), user_id);

comment on table public.crm_uso_heartbeat is
  'Señal ligera de pestaña abierta en el CRM (no es control fuera de la app).';

alter table public.crm_uso_heartbeat enable row level security;
revoke all on table public.crm_uso_heartbeat from anon, public;
grant select, insert on table public.crm_uso_heartbeat to authenticated;
grant all on table public.crm_uso_heartbeat to service_role;

drop policy if exists "Usuario inserta su heartbeat" on public.crm_uso_heartbeat;
create policy "Usuario inserta su heartbeat"
  on public.crm_uso_heartbeat for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "Usuario o admin lee heartbeats" on public.crm_uso_heartbeat;
create policy "Usuario o admin lee heartbeats"
  on public.crm_uso_heartbeat for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

create table if not exists public.crm_uso_diario (
  user_id uuid not null references public.profiles (id) on delete cascade,
  fecha date not null,
  minutos_activos integer not null default 0,
  primera_at timestamptz,
  ultima_at timestamptz,
  sesiones integer not null default 0,
  acciones jsonb not null default '{}'::jsonb,
  fichaje_ms bigint not null default 0,
  remote boolean,
  updated_at timestamptz not null default now(),
  primary key (user_id, fecha)
);

create index if not exists crm_uso_diario_fecha_idx
  on public.crm_uso_diario (fecha desc);

comment on table public.crm_uso_diario is
  'Resumen diario de uso CRM + fichaje para informes mes/año.';

alter table public.crm_uso_diario enable row level security;
revoke all on table public.crm_uso_diario from anon, public;
grant select, insert, update on table public.crm_uso_diario to authenticated;
grant all on table public.crm_uso_diario to service_role;

drop policy if exists "Usuario o admin lee uso diario" on public.crm_uso_diario;
create policy "Usuario o admin lee uso diario"
  on public.crm_uso_diario for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Usuario o admin escribe uso diario" on public.crm_uso_diario;
create policy "Usuario o admin escribe uso diario"
  on public.crm_uso_diario for insert
  to authenticated
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists "Usuario o admin actualiza uso diario" on public.crm_uso_diario;
create policy "Usuario o admin actualiza uso diario"
  on public.crm_uso_diario for update
  to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
