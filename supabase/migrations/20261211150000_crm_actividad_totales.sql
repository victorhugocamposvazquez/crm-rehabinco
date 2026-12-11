-- Totales de acciones CRM por usuario en un rango (listado de equipo, 1 round-trip).

create or replace function public.crm_actividad_totales(
  p_uids uuid[],
  p_desde timestamptz,
  p_hasta timestamptz
)
returns table (user_id uuid, total bigint)
language sql
stable
security definer
set search_path = public
as $$
  with u as (
    select distinct x as id
    from unnest(coalesce(p_uids, array[]::uuid[])) as x
  )
  select
    u.id as user_id,
    (
      (select count(*) from public.clientes c
        where c.user_id = u.id and c.created_at >= p_desde and c.created_at < p_hasta)
      + (select count(*) from public.clientes_notas n
        where n.actor_id = u.id and n.created_at >= p_desde and n.created_at < p_hasta)
      + (select count(*) from public.tareas t
        where (t.creado_por = u.id or t.comercial_id = u.id)
          and t.created_at >= p_desde and t.created_at < p_hasta)
      + (select count(*) from public.tareas_actividad ta
        where ta.actor_id = u.id and ta.created_at >= p_desde and ta.created_at < p_hasta)
      + (select count(*) from public.citas ci
        where ci.comercial_id = u.id and ci.empieza >= p_desde and ci.empieza < p_hasta)
      + (select count(*) from public.propiedades pr
        where (pr.user_id = u.id or pr.comercial_id = u.id or pr.captado_por = u.id)
          and pr.deleted_at is null
          and pr.created_at >= p_desde and pr.created_at < p_hasta)
      + (select count(*) from public.demandas d
        where d.comercial_id = u.id and d.created_at >= p_desde and d.created_at < p_hasta)
      + (select count(*) from public.catastro_explorer_actividad ca
        where ca.actor_id = u.id and ca.created_at >= p_desde and ca.created_at < p_hasta)
      + (select count(*) from public.catastro_explorer_searches cs
        where cs.user_id = u.id and cs.created_at >= p_desde and cs.created_at < p_hasta)
      + (select count(*) from public.captacion_encargo_actividad ce
        where ce.actor_id = u.id and ce.created_at >= p_desde and ce.created_at < p_hasta)
      + (select count(*) from public.captacion_anuncios_actividad cp
        where cp.actor_id = u.id and cp.created_at >= p_desde and cp.created_at < p_hasta)
      + (select count(*) from public.avm_valuations av
        where av.created_by = u.id and av.created_at >= p_desde and av.created_at < p_hasta)
      + (select count(*) from public.partes_visita pv
        where (pv.user_id = u.id or pv.comercial_id = u.id)
          and pv.created_at >= p_desde and pv.created_at < p_hasta)
      + (select count(*) from public.inmueble_media im
        where im.user_id = u.id and im.created_at >= p_desde and im.created_at < p_hasta)
      + (select count(*) from public.presupuestos pe
        where pe.user_id = u.id and pe.created_at >= p_desde and pe.created_at < p_hasta)
      + (select count(*) from public.facturas fa
        where fa.user_id = u.id and fa.created_at >= p_desde and fa.created_at < p_hasta)
      + (select count(*) from public.creatividades cr
        where cr.autor_id = u.id and cr.created_at >= p_desde and cr.created_at < p_hasta)
      + (select count(*) from public.crm_uso_evento ev
        where ev.user_id = u.id and ev.at >= p_desde and ev.at < p_hasta)
      + (select count(*) from public.fichaje_punches fp
        where fp.user_id = u.id and fp.at >= p_desde and fp.at < p_hasta)
    )::bigint as total
  from u;
$$;

revoke all on function public.crm_actividad_totales(uuid[], timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.crm_actividad_totales(uuid[], timestamptz, timestamptz) to service_role;

comment on function public.crm_actividad_totales(uuid[], timestamptz, timestamptz) is
  'Suma aproximada de acciones CRM por usuario para el listado de actividad del equipo.';
