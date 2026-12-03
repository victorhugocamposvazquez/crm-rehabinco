alter table public.crm_aviso_prefs
  add column if not exists inmuebles boolean not null default true;

comment on column public.crm_aviso_prefs.inmuebles is
  'Campana y push a marketing cuando se sube un inmueble publicable en redes.';
