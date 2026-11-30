-- ============================================================================
-- Prepárate para tu Entrevista — banco de preguntas y control editorial (paso 1 de 2: estructura y seguridad)
-- Ejecutar UNA vez en Supabase → SQL Editor. Después ejecutar el archivo de la semilla.
-- Es re-ejecutable (IF NOT EXISTS / CREATE OR REPLACE / DROP POLICY IF EXISTS).
--
-- Dos tablas a propósito: RLS decide qué FILAS ve cada persona, no qué COLUMNAS. Por eso lo que ve el alumno
-- (la ficha) y lo editorial (fechas, fuentes, motivo) viven en tablas distintas, y la segunda es solo del administrador.
-- ============================================================================

create schema if not exists private;
grant usage on schema private to authenticated;

-- ── Validación de fuentes ───────────────────────────────────────────────────
-- Pide una referencia identificable: no vacía, razonablemente larga y que no sea solo «internet» o «google».
-- NO pretende reconocer fuentes válidas (una referencia corta puede ser legítima): evita las vagas y nada más.
create or replace function private.entrevista_fuentes_validas(f text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
    select coalesce(cardinality(f), 0) >= 1
       and not exists (
           select 1 from unnest(f) as x(t)
            where t is null
               or length(btrim(t)) < 8
               or length(btrim(t)) > 500
               or lower(btrim(t)) in ('internet', 'google', 'web', 'wikipedia', 'chatgpt', 'ia', 'claude', 'buscador', 'pagina web', 'página web')
       );
$$;
revoke all on function private.entrevista_fuentes_validas(text[]) from public, anon;
grant execute on function private.entrevista_fuentes_validas(text[]) to authenticated;

-- ── Tabla 1: las preguntas (lo que ve el alumno) ────────────────────────────
-- El id es un texto estable (el mismo que usa la pantalla y SigaEstado: «entrevista:respuesta:<id>»). NUNCA debe cambiar.
create table if not exists public.entrevista_preguntas (
    id          text primary key check (id ~ '^[a-z0-9-]+$' and length(id) between 3 and 80),
    tipo        text not null default 'general' check (tipo in ('general', 'tecnica')),
    categoria   text not null check (categoria ~ '^[a-z0-9-]+$' and length(categoria) <= 60),
    campo       text check (campo is null or length(campo) <= 60),
    paquete     text check (paquete is null or length(paquete) <= 60),
    pregunta    text not null check (length(btrim(pregunta)) between 5 and 300),
    modalidad   text check (modalidad in ('conocimiento', 'aplicacion', 'situacion', 'criterio')),
    contexto    text not null default 'ambos' check (contexto in ('practicas', 'primer-empleo', 'ambos')),
    competencias text[] not null default '{}',
    variantes   text[] not null default '{}',
    orden       integer not null default 0,
    estado      text not null default 'borrador' check (estado in ('borrador', 'publicada', 'archivada')),
    validacion  text check (validacion in ('investigada', 'validada')),
    ficha       jsonb not null check (jsonb_typeof(ficha) = 'object' and octet_length(ficha::text) <= 30000),
    creado_en   timestamptz not null default now(),
    actualizado_en timestamptz not null default now(),
    constraint entrevista_tecnica_completa check (tipo = 'general' or (paquete is not null and validacion is not null))
);

create index if not exists entrevista_preguntas_estado_idx on public.entrevista_preguntas (estado, orden);
create index if not exists entrevista_preguntas_tipo_idx   on public.entrevista_preguntas (tipo, categoria, orden);

-- Al editar: actualiza actualizado_en y NO deja cambiar el id (se perderían las ideas que los alumnos guardaron con ese id).
create or replace function public.entrevista_preguntas_tocar()
returns trigger language plpgsql set search_path = '' as $$
begin
    if new.id is distinct from old.id then
        raise exception 'El id de una pregunta no se puede cambiar' using errcode = '23514';
    end if;
    new.actualizado_en := now();
    return new;
end $$;

drop trigger if exists entrevista_preguntas_tocar on public.entrevista_preguntas;
create trigger entrevista_preguntas_tocar before update on public.entrevista_preguntas
    for each row execute function public.entrevista_preguntas_tocar();

-- ── Tabla 2: control editorial (SOLO el administrador) ──────────────────────
-- Una fila por pregunta que necesita revisión periódica. Sin fila = «No aplica».
create table if not exists public.entrevista_control (
    pregunta_id     text primary key references public.entrevista_preguntas (id) on delete cascade,
    meses_revision  integer not null default 12 check (meses_revision between 1 and 36),
    revisado_en     date,
    proxima_revision_en date,
    fuentes         text[] not null default '{}',
    motivo_ultima_revision text check (motivo_ultima_revision in
        ('vigente-verificado', 'recomendaciones-actualizadas', 'informacion-corregida', 'fuentes-revisadas')),
    requiere_revision boolean not null default false,      -- revisión extraordinaria solicitada (p. ej. cambió una norma)
    actualizado_en  timestamptz not null default now(),
    constraint entrevista_control_fechas check (
        (revisado_en is null and proxima_revision_en is null)
        or (revisado_en is not null and proxima_revision_en is not null and proxima_revision_en > revisado_en)),
    constraint entrevista_control_revisada_completa check (
        revisado_en is null or (motivo_ultima_revision is not null and private.entrevista_fuentes_validas(fuentes)))
);

create or replace function public.entrevista_control_tocar()
returns trigger language plpgsql set search_path = '' as $$
begin
    new.actualizado_en := now();
    return new;
end $$;

drop trigger if exists entrevista_control_tocar on public.entrevista_control;
create trigger entrevista_control_tocar before update on public.entrevista_control
    for each row execute function public.entrevista_control_tocar();

-- ── Seguridad ───────────────────────────────────────────────────────────────
alter table public.entrevista_preguntas enable row level security;
alter table public.entrevista_control   enable row level security;

revoke all on public.entrevista_preguntas from anon, authenticated;   -- sin sesión no se ve nada
revoke all on public.entrevista_control   from anon, authenticated;
grant select on public.entrevista_preguntas to authenticated;
grant insert, update, delete on public.entrevista_preguntas to authenticated;   -- las políticas limitan quién puede de verdad
grant select, insert, update, delete on public.entrevista_control to authenticated;

-- Preguntas: con sesión se ven solo las publicadas; el administrador ve todo (una sola política de lectura).
drop policy if exists entrevista_preguntas_leer on public.entrevista_preguntas;
create policy entrevista_preguntas_leer on public.entrevista_preguntas
    for select to authenticated
    using (estado = 'publicada' or lower((select auth.jwt() ->> 'email')) = 'harrypc2021@hotmail.com');

drop policy if exists entrevista_preguntas_admin_insertar on public.entrevista_preguntas;
create policy entrevista_preguntas_admin_insertar on public.entrevista_preguntas
    for insert to authenticated
    with check (lower((select auth.jwt() ->> 'email')) = 'harrypc2021@hotmail.com');

drop policy if exists entrevista_preguntas_admin_editar on public.entrevista_preguntas;
create policy entrevista_preguntas_admin_editar on public.entrevista_preguntas
    for update to authenticated
    using (lower((select auth.jwt() ->> 'email')) = 'harrypc2021@hotmail.com')
    with check (lower((select auth.jwt() ->> 'email')) = 'harrypc2021@hotmail.com');

drop policy if exists entrevista_preguntas_admin_borrar on public.entrevista_preguntas;
create policy entrevista_preguntas_admin_borrar on public.entrevista_preguntas
    for delete to authenticated
    using (lower((select auth.jwt() ->> 'email')) = 'harrypc2021@hotmail.com');

-- Control: SOLO el administrador, para leer y para escribir. Un alumno obtiene 0 filas.
drop policy if exists entrevista_control_admin on public.entrevista_control;
create policy entrevista_control_admin on public.entrevista_control
    for all to authenticated
    using (lower((select auth.jwt() ->> 'email')) = 'harrypc2021@hotmail.com')
    with check (lower((select auth.jwt() ->> 'email')) = 'harrypc2021@hotmail.com');

-- ── Vista administrativa con el estado calculado ────────────────────────────
-- security_invoker: se ejecuta con los permisos de quien consulta (RLS sigue aplicando).
-- Doble candado: además el WHERE exige el correo del administrador, así que a un alumno le devuelve 0 filas aunque la consulte.
-- «Hoy» se toma en hora de Lima. Una ficha vence cuando su próxima revisión es ANTERIOR a hoy.
create or replace view public.entrevista_control_estado
with (security_invoker = true) as
select p.id,
       p.tipo,
       p.categoria,
       p.pregunta,
       p.estado            as estado_ficha,
       p.orden,
       p.actualizado_en    as ficha_actualizada_en,
       (c.pregunta_id is not null)            as tiene_control,
       c.meses_revision,
       c.revisado_en,
       c.proxima_revision_en,
       c.fuentes,
       c.motivo_ultima_revision,
       coalesce(c.requiere_revision, false)   as revision_extraordinaria,
       case when c.pregunta_id is null then 'no_aplica'
            when c.revisado_en is null then 'sin_revisar'
            when c.proxima_revision_en < h.hoy then 'vencida'
            else 'vigente' end                as estado_revision,
       (c.pregunta_id is not null
        and (c.revisado_en is null or c.proxima_revision_en < h.hoy or c.requiere_revision)) as pendiente
  from public.entrevista_preguntas p
  left join public.entrevista_control c on c.pregunta_id = p.id
 cross join lateral (select (now() at time zone 'America/Lima')::date as hoy) h
 where lower((select auth.jwt() ->> 'email')) = 'harrypc2021@hotmail.com';

revoke all on public.entrevista_control_estado from anon, authenticated;
grant select on public.entrevista_control_estado to authenticated;

-- ── Acciones del administrador (cada una cambia solo lo suyo) ───────────────
-- Marcar como revisada: NO toca la ficha. Calcula la próxima fecha desde HOY con meses_revision y cierra la revisión extraordinaria.
create or replace function public.entrevista_marcar_revisada(p_id text, p_fuentes text[], p_motivo text)
returns public.entrevista_control
language plpgsql
security invoker
set search_path = ''
as $$
declare
    hoy  date := (now() at time zone 'America/Lima')::date;
    fila public.entrevista_control;
begin
    if lower((select auth.jwt() ->> 'email')) is distinct from 'harrypc2021@hotmail.com' then
        raise exception 'No autorizado' using errcode = '42501';
    end if;
    update public.entrevista_control
       set revisado_en = hoy,
           proxima_revision_en = (hoy + make_interval(months => meses_revision))::date,
           fuentes = p_fuentes,
           motivo_ultima_revision = p_motivo,
           requiere_revision = false
     where pregunta_id = p_id
 returning * into fila;
    if not found then
        raise exception 'Esta pregunta no tiene control de revisión' using errcode = 'P0002';
    end if;
    return fila;
end $$;

-- Solicitar (true) o resolver (false) una revisión extraordinaria. No cambia fechas ni fuentes.
create or replace function public.entrevista_revision_extraordinaria(p_id text, p_solicitada boolean)
returns public.entrevista_control
language plpgsql
security invoker
set search_path = ''
as $$
declare
    fila public.entrevista_control;
begin
    if lower((select auth.jwt() ->> 'email')) is distinct from 'harrypc2021@hotmail.com' then
        raise exception 'No autorizado' using errcode = '42501';
    end if;
    update public.entrevista_control set requiere_revision = p_solicitada where pregunta_id = p_id returning * into fila;
    if not found then
        raise exception 'Esta pregunta no tiene control de revisión' using errcode = 'P0002';
    end if;
    return fila;
end $$;

revoke all on function public.entrevista_marcar_revisada(text, text[], text) from public, anon;
revoke all on function public.entrevista_revision_extraordinaria(text, boolean) from public, anon;
grant execute on function public.entrevista_marcar_revisada(text, text[], text) to authenticated;
grant execute on function public.entrevista_revision_extraordinaria(text, boolean) to authenticated;
