-- Acceso a informes de actividad / teletrabajo por perfil (gestionado por superadmin).
-- ninguno = no ve nada; propia = solo la suya; equipo = ve la de todos.

alter table public.profiles
  add column if not exists actividad_acceso text not null default 'propia';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'profiles_actividad_acceso_check'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_actividad_acceso_check
      check (actividad_acceso in ('ninguno', 'propia', 'equipo'));
  end if;
end $$;

comment on column public.profiles.actividad_acceso is
  'Informes de trabajo: ninguno | propia | equipo. Superadmin siempre equipo en aplicación.';

-- Conservar comportamiento actual: dirección ya veía el equipo.
update public.profiles
set actividad_acceso = 'equipo'
where role in ('admin', 'superadmin')
  and actividad_acceso = 'propia';

-- Solo superadmin puede cambiar el acceso a informes de actividad.
create or replace function public.prevent_profile_role_self_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return new;
  end if;
  if (
       new.role is distinct from old.role
    or new.activo is distinct from old.activo
    or new.actividad_acceso is distinct from old.actividad_acceso
  ) and not public.is_superadmin() then
    raise exception 'Solo el superadministrador puede cambiar rol, acceso o privilegios de actividad';
  end if;
  return new;
end;
$$;
