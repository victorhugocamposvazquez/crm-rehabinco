-- Eventos de uso del CRM (formularios, guardados, navegación detectada en cliente).

create table if not exists public.crm_uso_evento (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  at timestamptz not null default now(),
  tipo text not null,
  path text not null default '/',
  detalle text,
  meta jsonb not null default '{}'::jsonb
);

create index if not exists crm_uso_evento_user_at_idx
  on public.crm_uso_evento (user_id, at desc);

create index if not exists crm_uso_evento_dia_idx
  on public.crm_uso_evento ((timezone('Europe/Madrid', at)::date), user_id);

create index if not exists crm_uso_evento_tipo_idx
  on public.crm_uso_evento (user_id, tipo, at desc);

comment on table public.crm_uso_evento is
  'Eventos de uso del CRM: formularios, guardados, navegación y acciones detectadas en cliente.';

alter table public.crm_uso_evento enable row level security;
revoke all on table public.crm_uso_evento from anon, public;
grant select, insert on table public.crm_uso_evento to authenticated;
grant all on table public.crm_uso_evento to service_role;

drop policy if exists "Usuario inserta su evento de uso" on public.crm_uso_evento;
create policy "Usuario inserta su evento de uso"
  on public.crm_uso_evento for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "Usuario o admin lee eventos de uso" on public.crm_uso_evento;
create policy "Usuario o admin lee eventos de uso"
  on public.crm_uso_evento for select
  to authenticated
  using (user_id = auth.uid() or public.is_admin());
