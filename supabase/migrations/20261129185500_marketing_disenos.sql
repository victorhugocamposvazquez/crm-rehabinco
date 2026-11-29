-- El editor de marketing guarda sus diseños y los ve en su carpeta del Estudio.

create index if not exists creatividades_autor_idx
  on public.creatividades (autor_id, created_at desc);

drop policy if exists "Marketing guarda sus diseños" on public.creatividades;
create policy "Marketing guarda sus diseños"
  on public.creatividades
  for insert
  to authenticated
  with check (autor_id = (select auth.uid()) and public.is_marketing());

drop policy if exists "Marketing lee sus diseños" on public.creatividades;
create policy "Marketing lee sus diseños"
  on public.creatividades
  for select
  to authenticated
  using (autor_id = (select auth.uid()) and public.is_marketing());
