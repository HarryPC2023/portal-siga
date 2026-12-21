-- Admin → Demanda de Asesorías: «Nuevo desde tu última visita».
-- Guarda, por evaluación, cuándo la abriste por última vez (solo tú la ves y la escribes).
-- La fila con codigo_curso = '*' es la línea base: «todo lo anterior ya está visto».
-- Re-ejecutable.

create table if not exists public.asesorias_demanda_visto (
  admin_id     uuid        not null default auth.uid(),
  codigo_curso text        not null,
  evaluacion   text        not null default '',
  visto_en     timestamptz not null default now(),
  primary key (admin_id, codigo_curso, evaluacion)
);

alter table public.asesorias_demanda_visto enable row level security;

drop policy if exists demanda_visto_admin on public.asesorias_demanda_visto;
create policy demanda_visto_admin on public.asesorias_demanda_visto
  for all to authenticated
  using (
    admin_id = (select auth.uid())
    and (select auth.uid()) = 'f544dbae-fc6f-4fe6-9b86-fc72aef462a1'::uuid
  )
  with check (
    admin_id = (select auth.uid())
    and (select auth.uid()) = 'f544dbae-fc6f-4fe6-9b86-fc72aef462a1'::uuid
  );

revoke all on table public.asesorias_demanda_visto from anon, public;
grant select, insert, update, delete on table public.asesorias_demanda_visto to authenticated;
