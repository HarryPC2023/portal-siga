-- ============================================================================
-- Prepárate para tu Entrevista — catálogo de familias y carreras, capas de preguntas e importador por lotes
-- Ejecutar UNA vez en Supabase → SQL Editor, DESPUÉS de los tres archivos anteriores de Entrevista.
-- Es re-ejecutable (IF NOT EXISTS / CREATE OR REPLACE / DROP ... IF EXISTS). No toca ni borra las 15 preguntas actuales.
--
-- Qué agrega:
--   1. entrevista_familias y entrevista_carreras: catálogo común, SIN universidad ni facultad (la facultad es solo nuestro orden de trabajo).
--   2. entrevista_preguntas: columnas capa (general | familia | carrera), familia (UNA principal) y carreras (lista opcional).
--   3. revision_especialista (no-requerida / pendiente / hecha): una técnica con revisión pendiente no puede marcarse como validada.
--   4. entrevista_importar(): valida un lote JSON y lo guarda TODO o NADA, siempre como borrador. Solo el administrador.
-- ============================================================================

-- ── Catálogo ────────────────────────────────────────────────────────────────
create table if not exists public.entrevista_familias (
    id          text primary key check (id ~ '^[a-z0-9-]+$' and length(id) between 3 and 60),
    nombre      text not null check (length(btrim(nombre)) between 3 and 80),
    descripcion text check (descripcion is null or length(descripcion) <= 200),
    orden       integer not null default 0,
    creado_en   timestamptz not null default now(),
    actualizado_en timestamptz not null default now()
);

create table if not exists public.entrevista_carreras (
    id          text primary key check (id ~ '^[a-z0-9-]+$' and length(id) between 3 and 60),
    nombre      text not null check (length(btrim(nombre)) between 3 and 100),
    alias       text[] not null default '{}' check (cardinality(alias) <= 12),      -- nombres alternativos
    familias    text[] not null default '{}' check (cardinality(familias) <= 6),    -- ids de entrevista_familias (una carrera puede tener varias)
    estado      text not null default 'activa' check (estado in ('activa', 'archivada')),
    creado_en   timestamptz not null default now(),
    actualizado_en timestamptz not null default now()
);

create or replace function public.entrevista_catalogo_tocar()
returns trigger language plpgsql set search_path = '' as $$
begin
    new.actualizado_en := now();
    return new;
end $$;

drop trigger if exists entrevista_familias_tocar on public.entrevista_familias;
create trigger entrevista_familias_tocar before update on public.entrevista_familias
    for each row execute function public.entrevista_catalogo_tocar();

drop trigger if exists entrevista_carreras_tocar on public.entrevista_carreras;
create trigger entrevista_carreras_tocar before update on public.entrevista_carreras
    for each row execute function public.entrevista_catalogo_tocar();

-- ── Columnas nuevas de las preguntas ────────────────────────────────────────
alter table public.entrevista_preguntas
    add column if not exists capa     text not null default 'general',
    add column if not exists familia  text,
    add column if not exists carreras text[] not null default '{}';

-- Revisión especializada (alguien de esa carrera revisa el contenido técnico). Solo la ve y la cambia el administrador desde el banco.
--   no-requerida → no hace falta · pendiente → falta que alguien la revise · hecha → ya la revisaron
alter table public.entrevista_preguntas
    add column if not exists revision_especialista text not null default 'no-requerida';
alter table public.entrevista_preguntas drop constraint if exists entrevista_revision_valida;
alter table public.entrevista_preguntas add constraint entrevista_revision_valida
    check (revision_especialista in ('no-requerida', 'pendiente', 'hecha') and (tipo = 'tecnica' or revision_especialista = 'no-requerida'));

create or replace function public.entrevista_validacion_requiere_revision()
returns trigger language plpgsql set search_path = '' as $$
begin
    if new.validacion = 'validada' and new.revision_especialista = 'pendiente' then
        raise exception 'No se puede marcar como validada: la revisión especializada sigue pendiente' using errcode = '23514';
    end if;
    return new;
end $$;

drop trigger if exists entrevista_validacion_requiere_revision on public.entrevista_preguntas;
create trigger entrevista_validacion_requiere_revision before insert or update of validacion, revision_especialista on public.entrevista_preguntas
    for each row execute function public.entrevista_validacion_requiere_revision();

-- Las capas deben ser coherentes con el tipo:
--   general → sin familia ni carreras · familia → exige familia (carreras opcional: restringe o amplía)
--   carrera → exige al menos una carrera y no lleva familia
alter table public.entrevista_preguntas drop constraint if exists entrevista_capa_coherente;
alter table public.entrevista_preguntas add constraint entrevista_capa_coherente check (
       (tipo = 'general' and capa = 'general' and familia is null and cardinality(carreras) = 0)
    or (tipo = 'tecnica' and capa = 'familia' and familia is not null and cardinality(carreras) <= 30)
    or (tipo = 'tecnica' and capa = 'carrera' and familia is null and cardinality(carreras) between 1 and 30)
);

create index if not exists entrevista_preguntas_carreras_idx on public.entrevista_preguntas using gin (carreras);
create index if not exists entrevista_preguntas_familia_idx  on public.entrevista_preguntas (familia);

-- ── Integridad entre catálogo y preguntas (los arreglos no admiten llaves foráneas, se vigilan con triggers) ──
create or replace function public.entrevista_carreras_refs()
returns trigger language plpgsql set search_path = '' as $$
declare f text;
begin
    foreach f in array new.familias loop
        if not exists (select 1 from public.entrevista_familias where id = f) then
            raise exception 'La familia «%» no existe en el catálogo', f using errcode = '23503';
        end if;
    end loop;
    return new;
end $$;

drop trigger if exists entrevista_carreras_refs on public.entrevista_carreras;
create trigger entrevista_carreras_refs before insert or update of familias on public.entrevista_carreras
    for each row execute function public.entrevista_carreras_refs();

create or replace function public.entrevista_preguntas_refs()
returns trigger language plpgsql set search_path = '' as $$
declare c text;
begin
    if new.familia is not null and not exists (select 1 from public.entrevista_familias where id = new.familia) then
        raise exception 'La familia «%» no existe en el catálogo', new.familia using errcode = '23503';
    end if;
    foreach c in array new.carreras loop
        if not exists (select 1 from public.entrevista_carreras where id = c) then
            raise exception 'La carrera «%» no existe en el catálogo', c using errcode = '23503';
        end if;
    end loop;
    return new;
end $$;

drop trigger if exists entrevista_preguntas_refs on public.entrevista_preguntas;
create trigger entrevista_preguntas_refs before insert or update of familia, carreras on public.entrevista_preguntas
    for each row execute function public.entrevista_preguntas_refs();

-- No se borra lo que está en uso: se archiva o se quitan primero sus relaciones.
create or replace function public.entrevista_familias_borrar()
returns trigger language plpgsql set search_path = '' as $$
begin
    if exists (select 1 from public.entrevista_carreras where old.id = any (familias))
       or exists (select 1 from public.entrevista_preguntas where familia = old.id) then
        raise exception 'La familia «%» está en uso por carreras o preguntas: quita primero esas relaciones', old.id using errcode = '23503';
    end if;
    return old;
end $$;

drop trigger if exists entrevista_familias_borrar on public.entrevista_familias;
create trigger entrevista_familias_borrar before delete on public.entrevista_familias
    for each row execute function public.entrevista_familias_borrar();

create or replace function public.entrevista_carreras_borrar()
returns trigger language plpgsql set search_path = '' as $$
begin
    if exists (select 1 from public.entrevista_preguntas where old.id = any (carreras)) then
        raise exception 'La carrera «%» está en uso por preguntas: archívala en vez de borrarla', old.id using errcode = '23503';
    end if;
    return old;
end $$;

drop trigger if exists entrevista_carreras_borrar on public.entrevista_carreras;
create trigger entrevista_carreras_borrar before delete on public.entrevista_carreras
    for each row execute function public.entrevista_carreras_borrar();

-- ── Seguridad del catálogo ──────────────────────────────────────────────────
alter table public.entrevista_familias enable row level security;
alter table public.entrevista_carreras enable row level security;

revoke all on public.entrevista_familias from anon, authenticated;
revoke all on public.entrevista_carreras from anon, authenticated;
grant select, insert, update, delete on public.entrevista_familias to authenticated;   -- las políticas limitan quién puede escribir
grant select, insert, update, delete on public.entrevista_carreras to authenticated;

-- Leer: cualquiera con sesión (el selector de carrera del alumno lo necesitará). Escribir: solo el administrador.
drop policy if exists entrevista_familias_leer on public.entrevista_familias;
create policy entrevista_familias_leer on public.entrevista_familias for select to authenticated using (true);
drop policy if exists entrevista_familias_admin_insertar on public.entrevista_familias;
create policy entrevista_familias_admin_insertar on public.entrevista_familias for insert to authenticated
    with check (lower((select auth.jwt() ->> 'email')) = 'harrypc2021@hotmail.com');
drop policy if exists entrevista_familias_admin_editar on public.entrevista_familias;
create policy entrevista_familias_admin_editar on public.entrevista_familias for update to authenticated
    using (lower((select auth.jwt() ->> 'email')) = 'harrypc2021@hotmail.com')
    with check (lower((select auth.jwt() ->> 'email')) = 'harrypc2021@hotmail.com');
drop policy if exists entrevista_familias_admin_borrar on public.entrevista_familias;
create policy entrevista_familias_admin_borrar on public.entrevista_familias for delete to authenticated
    using (lower((select auth.jwt() ->> 'email')) = 'harrypc2021@hotmail.com');

drop policy if exists entrevista_carreras_leer on public.entrevista_carreras;
create policy entrevista_carreras_leer on public.entrevista_carreras for select to authenticated using (true);
drop policy if exists entrevista_carreras_admin_insertar on public.entrevista_carreras;
create policy entrevista_carreras_admin_insertar on public.entrevista_carreras for insert to authenticated
    with check (lower((select auth.jwt() ->> 'email')) = 'harrypc2021@hotmail.com');
drop policy if exists entrevista_carreras_admin_editar on public.entrevista_carreras;
create policy entrevista_carreras_admin_editar on public.entrevista_carreras for update to authenticated
    using (lower((select auth.jwt() ->> 'email')) = 'harrypc2021@hotmail.com')
    with check (lower((select auth.jwt() ->> 'email')) = 'harrypc2021@hotmail.com');
drop policy if exists entrevista_carreras_admin_borrar on public.entrevista_carreras;
create policy entrevista_carreras_admin_borrar on public.entrevista_carreras for delete to authenticated
    using (lower((select auth.jwt() ->> 'email')) = 'harrypc2021@hotmail.com');

-- ── Ayudantes del importador (schema private: no se exponen por la API) ─────
create or replace function private.eimp_norm(t text)
returns text language sql immutable set search_path = '' as $$
    select btrim(regexp_replace(translate(lower(coalesce(t, '')), 'áéíóúüñ', 'aeiouun'), '\s+', ' ', 'g'));
$$;

create or replace function private.eimp_err(sec text, ref text, msg text)
returns jsonb language sql immutable set search_path = '' as $$
    select jsonb_build_object('seccion', sec, 'ref', ref, 'mensaje', msg);
$$;

-- Texto con largo entre minimo y maximo (después de quitar espacios de los bordes).
create or replace function private.eimp_texto(v jsonb, minimo int, maximo int)
returns boolean language sql immutable set search_path = '' as $$
    select coalesce(jsonb_typeof(v) = 'string' and length(btrim(v #>> '{}')) between minimo and maximo, false);
$$;

-- Identificador en minúsculas, números y guiones.
create or replace function private.eimp_slug(v jsonb, minimo int, maximo int)
returns boolean language sql immutable set search_path = '' as $$
    select coalesce(jsonb_typeof(v) = 'string' and (v #>> '{}') ~ '^[a-z0-9-]+$' and length(v #>> '{}') between minimo and maximo, false);
$$;

-- Largo de una lista JSON; -1 si no es una lista (así se puede comparar sin que falle).
create or replace function private.eimp_len(v jsonb)
returns int language sql immutable set search_path = '' as $$
    select case when jsonb_typeof(v) = 'array' then jsonb_array_length(v) else -1 end;
$$;

-- Lista de textos: entre minimo y maximo elementos, cada uno de 1 a largo caracteres con al menos lmin.
create or replace function private.eimp_lista(v jsonb, minimo int, maximo int, lmin int, largo int)
returns boolean language sql immutable set search_path = '' as $$
    select coalesce(
        case when v is null or jsonb_typeof(v) <> 'array' then false
             when jsonb_array_length(v) not between minimo and maximo then false
             else not exists (
                 select 1 from jsonb_array_elements(v) e
                  where jsonb_typeof(e) <> 'string' or length(btrim(e #>> '{}')) not between lmin and largo)
        end, false);
$$;

-- Lista de identificadores (slugs).
create or replace function private.eimp_lista_slugs(v jsonb, minimo int, maximo int, largo int)
returns boolean language sql immutable set search_path = '' as $$
    select coalesce(
        case when v is null or jsonb_typeof(v) <> 'array' then false
             when jsonb_array_length(v) not between minimo and maximo then false
             else not exists (
                 select 1 from jsonb_array_elements(v) e
                  where jsonb_typeof(e) <> 'string' or (e #>> '{}') !~ '^[a-z0-9-]+$' or length(e #>> '{}') not between 3 and largo)
        end, false);
$$;

-- Devuelve las claves del objeto que NO están en la lista permitida (texto separado por comas) o null si todo está bien.
create or replace function private.eimp_claves_extra(obj jsonb, permitidas text[])
returns text language sql immutable set search_path = '' as $$
    select string_agg(k, ', ' order by k) from jsonb_object_keys(obj) k where k <> all (permitidas);
$$;

-- Enlaces de los recursos: solo https de gob.pe o subdominios (misma regla que la pantalla).
create or replace function private.eimp_url_gobpe(u text)
returns boolean language sql immutable set search_path = '' as $$
    select coalesce(u ~* '^https://([a-z0-9-]+\.)*gob\.pe([/?#].*)?$', false);
$$;

-- ── El importador ───────────────────────────────────────────────────────────
-- Entrada: p_lote (objeto JSON con lote + familias y/o carreras y/o preguntas), p_modo ('crear' | 'actualizar'),
--          p_solo_validar (true = solo informa; false = guarda si NO hay errores).
-- Salida:  { ok, guardado, errores[], advertencias[], resumen }.
-- Todo o nada: si hay UN error no se guarda nada (la función corre en una sola transacción).
-- Los errores impiden guardar; las advertencias (posibles duplicados, cambios a lo ya publicado) solo informan.
-- Lo importado siempre queda como borrador; las técnicas quedan «investigada» (solo el administrador las pasa a «validada»).
create or replace function public.entrevista_importar(p_lote jsonb, p_modo text default 'crear', p_solo_validar boolean default true)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
    v_err  jsonb := '[]'::jsonb;
    v_adv  jsonb := '[]'::jsonb;
    v_lote text;
    v_fams jsonb; v_cars jsonb; v_pregs jsonb;
    it jsonb; f jsonb;
    idx int; i int; n int;
    v_id text; v_ref text; v_extra text; v_capa text; v_cat text; v_est text;
    v_existe boolean; v_tipo_db text; v_estado_db text; v_valid_db text; v_rev_db text; v_g jsonb;
    v_fam_db text[]; v_car_db text[]; v_preg_db text[];
    v_fam_lote text[] := '{}'; v_car_lote text[] := '{}'; v_preg_lote text[] := '{}';
    v_norm text[] := '{}'; v_norm_car text[] := '{}'; v_nombres text[];
    v_orden_base int;
    r record;
    c_generales constant text[] := array['presentacion','motivacion','propuesta-de-valor','autoconocimiento','experiencias','conductuales','proyeccion-y-cierre','condiciones'];
begin
    if lower((select auth.jwt() ->> 'email')) is distinct from 'harrypc2021@hotmail.com' then
        raise exception 'No autorizado' using errcode = '42501';
    end if;
    if p_modo is null or p_modo not in ('crear', 'actualizar') then
        raise exception 'Modo no válido: usa crear o actualizar' using errcode = '22023';
    end if;

    if jsonb_typeof(p_lote) is distinct from 'object' then
        return jsonb_build_object('ok', false, 'guardado', false, 'advertencias', '[]'::jsonb, 'resumen', '{}'::jsonb,
            'errores', jsonb_build_array(private.eimp_err('lote', null, 'El contenido debe ser un objeto JSON con «lote» y las secciones «familias», «carreras» y/o «preguntas».')));
    end if;

    v_extra := private.eimp_claves_extra(p_lote, array['lote', 'familias', 'carreras', 'preguntas']);
    if v_extra is not null then
        v_err := v_err || private.eimp_err('lote', null, 'Secciones no reconocidas: ' || v_extra || '. Usa solo lote, familias, carreras y preguntas.');
    end if;

    if not private.eimp_slug(p_lote -> 'lote', 3, 60) then
        v_err := v_err || private.eimp_err('lote', null, 'Falta el nombre del lote («lote»), en minúsculas, números y guiones. Ejemplo: "contabilidad-ola1".');
    else
        v_lote := p_lote ->> 'lote';
    end if;

    v_fams := p_lote -> 'familias'; v_cars := p_lote -> 'carreras'; v_pregs := p_lote -> 'preguntas';
    if v_fams is null and v_cars is null and v_pregs is null then
        v_err := v_err || private.eimp_err('lote', null, 'El lote no trae ninguna sección. Incluye «familias», «carreras» y/o «preguntas».');
    end if;
    if v_fams is not null and private.eimp_len(v_fams) not between 0 and 60 then
        v_err := v_err || private.eimp_err('familias', null, '«familias» debe ser una lista de hasta 60 familias.'); v_fams := null;
    end if;
    if v_cars is not null and private.eimp_len(v_cars) not between 0 and 300 then
        v_err := v_err || private.eimp_err('carreras', null, '«carreras» debe ser una lista de hasta 300 carreras.'); v_cars := null;
    end if;
    if v_pregs is not null and private.eimp_len(v_pregs) not between 0 and 100 then
        v_err := v_err || private.eimp_err('preguntas', null, '«preguntas» debe ser una lista de hasta 100 preguntas por lote.'); v_pregs := null;
    end if;

    select coalesce(array_agg(id), '{}') into v_fam_db  from public.entrevista_familias;
    select coalesce(array_agg(id), '{}') into v_car_db  from public.entrevista_carreras;
    select coalesce(array_agg(id), '{}') into v_preg_db from public.entrevista_preguntas;

    -- Nombres ya registrados (normalizados) para sugerir posibles duplicados. NUNCA se fusiona nada solo.
    select coalesce(array_agg(x.n), '{}'), coalesce(array_agg(x.cid), '{}') into v_norm, v_norm_car
      from (select private.eimp_norm(c.nombre) as n, c.id as cid from public.entrevista_carreras c
            union all
            select private.eimp_norm(a), c.id from public.entrevista_carreras c, unnest(c.alias) a) x;

    -- ── Familias ──
    if v_fams is not null then
        idx := 0;
        for it in select value from jsonb_array_elements(v_fams) loop
            idx := idx + 1;
            v_ref := 'familias[' || idx || ']';
            if jsonb_typeof(it) <> 'object' then
                v_err := v_err || private.eimp_err('familias', v_ref, 'Cada familia debe ser un objeto {id, nombre}.'); continue;
            end if;
            v_extra := private.eimp_claves_extra(it, array['id', 'nombre', 'descripcion', 'orden']);
            if v_extra is not null then v_err := v_err || private.eimp_err('familias', v_ref, 'Campos no reconocidos: ' || v_extra); end if;
            if not private.eimp_slug(it -> 'id', 3, 60) then
                v_err := v_err || private.eimp_err('familias', v_ref, 'El id debe tener 3 a 60 caracteres: minúsculas, números y guiones.'); continue;
            end if;
            v_id := it ->> 'id'; v_ref := 'familia «' || v_id || '»';
            if v_id = any (v_fam_lote) then v_err := v_err || private.eimp_err('familias', v_ref, 'El id está repetido dentro del lote.'); continue; end if;
            v_fam_lote := v_fam_lote || v_id;
            v_existe := v_id = any (v_fam_db);
            if p_modo = 'crear' and v_existe then v_err := v_err || private.eimp_err('familias', v_ref, 'Ya existe. Para cambiarla usa el modo «actualizar».'); end if;
            if p_modo = 'actualizar' and not v_existe then v_err := v_err || private.eimp_err('familias', v_ref, 'No existe todavía. Para crearla usa el modo «crear».'); end if;
            if not private.eimp_texto(it -> 'nombre', 3, 80) then v_err := v_err || private.eimp_err('familias', v_ref, 'El nombre debe tener entre 3 y 80 caracteres.'); end if;
            if it ? 'descripcion' and not private.eimp_texto(it -> 'descripcion', 0, 200) then v_err := v_err || private.eimp_err('familias', v_ref, 'La descripción debe ser un texto de hasta 200 caracteres.'); end if;
            if it ? 'orden' and jsonb_typeof(it -> 'orden') <> 'number' then v_err := v_err || private.eimp_err('familias', v_ref, '«orden» debe ser un número.'); end if;
        end loop;
    end if;

    -- ── Carreras ──
    if v_cars is not null then
        idx := 0;
        for it in select value from jsonb_array_elements(v_cars) loop
            idx := idx + 1;
            v_ref := 'carreras[' || idx || ']';
            if jsonb_typeof(it) <> 'object' then
                v_err := v_err || private.eimp_err('carreras', v_ref, 'Cada carrera debe ser un objeto {id, nombre, familias}.'); continue;
            end if;
            v_extra := private.eimp_claves_extra(it, array['id', 'nombre', 'alias', 'familias']);
            if v_extra is not null then v_err := v_err || private.eimp_err('carreras', v_ref, 'Campos no reconocidos: ' || v_extra || '. La universidad y la facultad no forman parte del catálogo.'); end if;
            if not private.eimp_slug(it -> 'id', 3, 60) then
                v_err := v_err || private.eimp_err('carreras', v_ref, 'El id debe tener 3 a 60 caracteres: minúsculas, números y guiones.'); continue;
            end if;
            v_id := it ->> 'id'; v_ref := 'carrera «' || v_id || '»';
            if v_id = any (v_car_lote) then v_err := v_err || private.eimp_err('carreras', v_ref, 'El id está repetido dentro del lote.'); continue; end if;
            v_car_lote := v_car_lote || v_id;
            v_existe := v_id = any (v_car_db);
            if p_modo = 'crear' and v_existe then v_err := v_err || private.eimp_err('carreras', v_ref, 'Ya existe. Para cambiarla usa el modo «actualizar».'); end if;
            if p_modo = 'actualizar' and not v_existe then v_err := v_err || private.eimp_err('carreras', v_ref, 'No existe todavía. Para crearla usa el modo «crear».'); end if;
            if not private.eimp_texto(it -> 'nombre', 3, 100) then v_err := v_err || private.eimp_err('carreras', v_ref, 'El nombre debe tener entre 3 y 100 caracteres.'); end if;
            if it ? 'alias' and not private.eimp_lista(it -> 'alias', 0, 12, 2, 100) then v_err := v_err || private.eimp_err('carreras', v_ref, '«alias» debe ser una lista de hasta 12 nombres de 2 a 100 caracteres.'); end if;
            if it ? 'familias' then
                if not private.eimp_lista_slugs(it -> 'familias', 0, 6, 60) then
                    v_err := v_err || private.eimp_err('carreras', v_ref, '«familias» debe ser una lista de hasta 6 ids de familia.');
                else
                    for v_est in select jsonb_array_elements_text(it -> 'familias') loop
                        if not (v_est = any (v_fam_db) or v_est = any (v_fam_lote)) then
                            v_err := v_err || private.eimp_err('carreras', v_ref, 'La familia «' || v_est || '» no existe en el catálogo ni en este lote.');
                        end if;
                    end loop;
                end if;
            end if;
            if p_modo = 'crear' and private.eimp_len(it -> 'familias') < 1 then
                v_adv := v_adv || private.eimp_err('carreras', v_ref, 'No tiene familia: por ahora solo tendrá las preguntas generales.');
            end if;

            -- Posibles duplicados: nombres iguales sin importar mayúsculas, tildes ni espacios. Solo se avisa.
            if private.eimp_texto(it -> 'nombre', 3, 100) then
                v_nombres := array[private.eimp_norm(it ->> 'nombre')];
                if it ? 'alias' and private.eimp_lista(it -> 'alias', 0, 12, 2, 100) then
                    v_nombres := v_nombres || array(select private.eimp_norm(a) from jsonb_array_elements_text(it -> 'alias') a);
                end if;
                for i in 1 .. coalesce(array_length(v_norm, 1), 0) loop
                    if v_norm_car[i] <> v_id and v_norm[i] = any (v_nombres) then
                        v_adv := v_adv || private.eimp_err('carreras', v_ref, 'Un nombre coincide con «' || v_norm[i] || '» de la carrera «' || v_norm_car[i] || '». Revisa si son la misma formación; no se fusionan solas.');
                    end if;
                end loop;
                for i in 1 .. array_length(v_nombres, 1) loop
                    v_norm := v_norm || v_nombres[i]; v_norm_car := v_norm_car || v_id;
                end loop;
            end if;
        end loop;
    end if;

    -- ── Preguntas ──
    if v_pregs is not null then
        idx := 0;
        for it in select value from jsonb_array_elements(v_pregs) loop
            idx := idx + 1;
            v_ref := 'preguntas[' || idx || ']';
            if jsonb_typeof(it) <> 'object' then
                v_err := v_err || private.eimp_err('preguntas', v_ref, 'Cada pregunta debe ser un objeto.'); continue;
            end if;
            v_extra := private.eimp_claves_extra(it, array['id', 'capa', 'familia', 'carreras', 'categoria', 'pregunta', 'modalidad', 'contexto', 'competencias', 'variantes', 'orden', 'ficha', 'revision_especialista']);
            if v_extra is not null then v_err := v_err || private.eimp_err('preguntas', v_ref, 'Campos no reconocidos: ' || v_extra || '. El estado y la validación no se envían: los pone SIGA.'); end if;
            if not private.eimp_slug(it -> 'id', 3, 80) then
                v_err := v_err || private.eimp_err('preguntas', v_ref, 'El id debe tener 3 a 80 caracteres: minúsculas, números y guiones.'); continue;
            end if;
            v_id := it ->> 'id'; v_ref := 'pregunta «' || v_id || '»';
            if v_id = any (v_preg_lote) then v_err := v_err || private.eimp_err('preguntas', v_ref, 'El id está repetido dentro del lote.'); continue; end if;
            v_preg_lote := v_preg_lote || v_id;
            v_existe := v_id = any (v_preg_db);
            v_tipo_db := null; v_estado_db := null; v_valid_db := null; v_rev_db := null;
            if v_existe then select tipo, estado, validacion, revision_especialista into v_tipo_db, v_estado_db, v_valid_db, v_rev_db from public.entrevista_preguntas where id = v_id; end if;
            if p_modo = 'crear' and v_existe then v_err := v_err || private.eimp_err('preguntas', v_ref, 'Ya existe: no se pisa en silencio. Para cambiarla usa el modo «actualizar».'); end if;
            if p_modo = 'actualizar' and not v_existe then v_err := v_err || private.eimp_err('preguntas', v_ref, 'No existe todavía. Para crearla usa el modo «crear».'); end if;

            v_capa := it ->> 'capa';
            if v_capa is null or v_capa not in ('general', 'familia', 'carrera') then
                v_err := v_err || private.eimp_err('preguntas', v_ref, '«capa» debe ser general, familia o carrera.'); v_capa := null;
            end if;
            if v_capa is not null and v_existe and (v_capa = 'general') is distinct from (v_tipo_db = 'general') then
                v_err := v_err || private.eimp_err('preguntas', v_ref, 'No se puede pasar una pregunta entre general y técnica: crea una nueva.');
            end if;

            -- Reglas por capa
            if v_capa = 'general' then
                if it ? 'familia' or it ? 'carreras' then v_err := v_err || private.eimp_err('preguntas', v_ref, 'Una pregunta general no lleva familia ni carreras.'); end if;
            elsif v_capa = 'familia' then
                if not private.eimp_slug(it -> 'familia', 3, 60) then
                    v_err := v_err || private.eimp_err('preguntas', v_ref, 'Una pregunta de familia necesita «familia» (un id).');
                elsif not ((it ->> 'familia') = any (v_fam_db) or (it ->> 'familia') = any (v_fam_lote)) then
                    v_err := v_err || private.eimp_err('preguntas', v_ref, 'La familia «' || (it ->> 'familia') || '» no existe en el catálogo ni en este lote.');
                end if;
                if it ? 'carreras' and not private.eimp_lista_slugs(it -> 'carreras', 0, 30, 60) then v_err := v_err || private.eimp_err('preguntas', v_ref, '«carreras» debe ser una lista de hasta 30 ids de carrera.'); end if;
            elsif v_capa = 'carrera' then
                if it ? 'familia' then v_err := v_err || private.eimp_err('preguntas', v_ref, 'Una pregunta de carrera no lleva «familia»: la carrera ya hereda las de su familia.'); end if;
                if not private.eimp_lista_slugs(it -> 'carreras', 1, 30, 60) then v_err := v_err || private.eimp_err('preguntas', v_ref, 'Una pregunta de carrera necesita «carreras» (de 1 a 30 ids).'); end if;
            end if;
            if v_capa is not null and it ? 'carreras' and private.eimp_lista_slugs(it -> 'carreras', 0, 30, 60) then
                for v_est in select jsonb_array_elements_text(it -> 'carreras') loop
                    if not (v_est = any (v_car_db) or v_est = any (v_car_lote)) then
                        v_err := v_err || private.eimp_err('preguntas', v_ref, 'La carrera «' || v_est || '» no existe en el catálogo ni en este lote.');
                    end if;
                end loop;
            end if;

            if it ? 'revision_especialista' then
                if v_capa = 'general' then
                    v_err := v_err || private.eimp_err('preguntas', v_ref, 'La revisión especializada solo aplica a preguntas técnicas.');
                elsif coalesce(it ->> 'revision_especialista', '') not in ('no-requerida', 'pendiente') then
                    v_err := v_err || private.eimp_err('preguntas', v_ref, '«revision_especialista» debe ser no-requerida o pendiente. «hecha» la marca el administrador en el banco, cuando alguien ya revisó.');
                end if;
            end if;

            v_cat := it ->> 'categoria';
            if v_capa = 'general' and not coalesce(v_cat = any (c_generales), false) then
                v_err := v_err || private.eimp_err('preguntas', v_ref, 'Categoría no válida para una general: ' || coalesce(v_cat, '(falta)') || '. Opciones: ' || array_to_string(c_generales, ', ') || '.');
            elsif v_capa in ('familia', 'carrera') and v_cat is distinct from 'tecnica' then
                v_err := v_err || private.eimp_err('preguntas', v_ref, 'La categoría de una pregunta técnica debe ser «tecnica».');
            end if;

            if not private.eimp_texto(it -> 'pregunta', 5, 300) then v_err := v_err || private.eimp_err('preguntas', v_ref, 'El texto de la pregunta debe tener entre 5 y 300 caracteres.'); end if;
            if it ? 'modalidad' and coalesce(it ->> 'modalidad', '') not in ('conocimiento', 'aplicacion', 'situacion', 'criterio') then v_err := v_err || private.eimp_err('preguntas', v_ref, '«modalidad» debe ser conocimiento, aplicacion, situacion o criterio.'); end if;
            if it ? 'contexto' and coalesce(it ->> 'contexto', '') not in ('practicas', 'primer-empleo', 'ambos') then v_err := v_err || private.eimp_err('preguntas', v_ref, '«contexto» debe ser practicas, primer-empleo o ambos.'); end if;
            if it ? 'competencias' and not private.eimp_lista_slugs(it -> 'competencias', 0, 8, 40) then v_err := v_err || private.eimp_err('preguntas', v_ref, '«competencias» debe ser una lista de hasta 8 identificadores (minúsculas, números, guiones).'); end if;
            if it ? 'variantes' and not private.eimp_lista(it -> 'variantes', 0, 8, 2, 300) then v_err := v_err || private.eimp_err('preguntas', v_ref, '«variantes» debe ser una lista de hasta 8 textos.'); end if;
            if it ? 'orden' and jsonb_typeof(it -> 'orden') <> 'number' then v_err := v_err || private.eimp_err('preguntas', v_ref, '«orden» debe ser un número.'); end if;

            -- Ficha
            f := it -> 'ficha';
            if jsonb_typeof(f) is distinct from 'object' then
                v_err := v_err || private.eimp_err('preguntas', v_ref, 'Falta la «ficha» (un objeto).');
            elsif octet_length(f::text) > 30000 then
                v_err := v_err || private.eimp_err('preguntas', v_ref, 'La ficha es demasiado larga (máximo 30 000 caracteres).');
            elsif v_capa = 'general' then
                if not private.eimp_texto(f -> 'intencion', 10, 2000) then v_err := v_err || private.eimp_err('preguntas', v_ref, 'Ficha: falta «intencion» (texto de al menos 10 caracteres).'); end if;
                if not private.eimp_slug(f -> 'estructura', 3, 60) then v_err := v_err || private.eimp_err('preguntas', v_ref, 'Ficha: falta «estructura» (un identificador).'); end if;
                if private.eimp_len(f -> 'ideasGuia') not between 1 and 4
                   or exists (select 1 from jsonb_array_elements(f -> 'ideasGuia') g where not private.eimp_texto(g -> 'pregunta', 3, 300)) then
                    v_err := v_err || private.eimp_err('preguntas', v_ref, 'Ficha: «ideasGuia» debe tener de 1 a 4 elementos {pregunta}.');
                end if;
                if private.eimp_len(f -> 'ejemplos') < 1 then
                    v_err := v_err || private.eimp_err('preguntas', v_ref, 'Ficha: falta al menos un ejemplo en «ejemplos».');
                end if;
                if f ? 'recursos' then
                    if private.eimp_len(f -> 'recursos') < 0
                       or exists (select 1 from jsonb_array_elements(f -> 'recursos') g where not private.eimp_texto(g -> 'texto', 1, 300) or not private.eimp_url_gobpe(g ->> 'url')) then
                        v_err := v_err || private.eimp_err('preguntas', v_ref, 'Ficha: cada recurso necesita «texto» y un enlace https de gob.pe.');
                    end if;
                end if;
            elsif v_capa in ('familia', 'carrera') then
                -- Ficha ligera
                v_extra := private.eimp_claves_extra(f, array['intencion', 'puntos', 'errores', 'repreguntas', 'ejemplo', 'nivel']);
                if v_extra is not null then v_err := v_err || private.eimp_err('preguntas', v_ref, 'Ficha ligera: campos no reconocidos: ' || v_extra || '. Usa intencion, puntos, errores, repreguntas, ejemplo y nivel.'); end if;
                if not private.eimp_texto(f -> 'intencion', 10, 400) then v_err := v_err || private.eimp_err('preguntas', v_ref, 'Ficha ligera: «intencion» (qué evalúa) debe tener entre 10 y 400 caracteres.'); end if;
                if not private.eimp_lista(f -> 'puntos', 2, 6, 3, 200) then v_err := v_err || private.eimp_err('preguntas', v_ref, 'Ficha ligera: «puntos» (elementos de una buena respuesta) debe ser una lista de 2 a 6 textos.'); end if;
                if not private.eimp_lista(f -> 'errores', 1, 4, 3, 200) then v_err := v_err || private.eimp_err('preguntas', v_ref, 'Ficha ligera: «errores» (errores frecuentes) debe ser una lista de 1 a 4 textos.'); end if;
                if f ? 'nivel' and coalesce(f ->> 'nivel', '') not in ('basico', 'intermedio', 'avanzado') then
                    v_err := v_err || private.eimp_err('preguntas', v_ref, 'Ficha ligera: «nivel» debe ser basico, intermedio o avanzado.');
                end if;
                if f ? 'repreguntas' then
                    if private.eimp_len(f -> 'repreguntas') not between 0 and 4 then
                        v_err := v_err || private.eimp_err('preguntas', v_ref, 'Ficha ligera: «repreguntas» debe ser una lista de hasta 4 elementos {tipo, texto}.');
                    elsif exists (select 1 from jsonb_array_elements(f -> 'repreguntas') g
                                   where case when jsonb_typeof(g) <> 'object' then true
                                              else private.eimp_claves_extra(g, array['tipo', 'texto']) is not null
                                                   or coalesce(g ->> 'tipo', '') not in ('comprension', 'aplicacion', 'experiencia')
                                                   or not private.eimp_texto(g -> 'texto', 5, 200) end) then
                        v_err := v_err || private.eimp_err('preguntas', v_ref, 'Ficha ligera: cada repregunta necesita «tipo» (comprension, aplicacion o experiencia) y «texto» de 5 a 200 caracteres.');
                    end if;
                end if;
                if f ? 'ejemplo' then
                    v_g := f -> 'ejemplo';
                    if jsonb_typeof(v_g) is distinct from 'object' then
                        v_err := v_err || private.eimp_err('preguntas', v_ref, 'Ficha ligera: «ejemplo» debe ser un objeto {perfil, texto, aprendizaje, alternativa?}.');
                    else
                        v_extra := private.eimp_claves_extra(v_g, array['perfil', 'texto', 'aprendizaje', 'alternativa']);
                        if v_extra is not null then v_err := v_err || private.eimp_err('preguntas', v_ref, 'Ficha ligera: el ejemplo tiene campos no reconocidos: ' || v_extra || '.'); end if;
                        if not private.eimp_texto(v_g -> 'perfil', 3, 120) then v_err := v_err || private.eimp_err('preguntas', v_ref, 'Ficha ligera: «ejemplo.perfil» debe tener entre 3 y 120 caracteres.'); end if;
                        if not private.eimp_texto(v_g -> 'texto', 20, 1500) then v_err := v_err || private.eimp_err('preguntas', v_ref, 'Ficha ligera: «ejemplo.texto» debe tener entre 20 y 1500 caracteres.'); end if;
                        if not private.eimp_lista(v_g -> 'aprendizaje', 2, 5, 3, 200) then v_err := v_err || private.eimp_err('preguntas', v_ref, 'Ficha ligera: «ejemplo.aprendizaje» (qué aprender del ejemplo) debe ser una lista de 2 a 5 textos.'); end if;
                        if v_g ? 'alternativa' and not private.eimp_texto(v_g -> 'alternativa', 20, 800) then v_err := v_err || private.eimp_err('preguntas', v_ref, 'Ficha ligera: «ejemplo.alternativa» debe tener entre 20 y 800 caracteres.'); end if;
                    end if;
                end if;
            end if;

            -- Advertencias al actualizar lo que ya existe
            if p_modo = 'actualizar' and v_existe then
                if v_estado_db = 'publicada' then v_adv := v_adv || private.eimp_err('preguntas', v_ref, 'Ya está publicada: al guardar, los alumnos verán el cambio de inmediato.'); end if;
                if v_valid_db = 'validada' then v_adv := v_adv || private.eimp_err('preguntas', v_ref, 'Estaba «validada»: al cambiar su contenido vuelve a «investigada» hasta que alguien la revise otra vez.'); end if;
                if v_rev_db = 'hecha' and coalesce(it ->> 'revision_especialista', 'pendiente') <> 'no-requerida' then v_adv := v_adv || private.eimp_err('preguntas', v_ref, 'Tenía la revisión especializada hecha: al cambiar su contenido vuelve a «pendiente».'); end if;
            end if;
        end loop;
    end if;

    if jsonb_array_length(v_err) > 0 then
        return jsonb_build_object('ok', false, 'guardado', false, 'errores', v_err, 'advertencias', v_adv, 'resumen', '{}'::jsonb);
    end if;

    -- ── Guardado (todo o nada) ──
    if not p_solo_validar then
        if v_fams is not null then
            select coalesce(max(orden), 0) into v_orden_base from public.entrevista_familias;
            idx := 0;
            for it in select value from jsonb_array_elements(v_fams) loop
                idx := idx + 1;
                if p_modo = 'crear' then
                    insert into public.entrevista_familias (id, nombre, descripcion, orden)
                    values (it ->> 'id', btrim(it ->> 'nombre'), nullif(btrim(it ->> 'descripcion'), ''), coalesce((it ->> 'orden')::int, v_orden_base + idx));
                else
                    update public.entrevista_familias set nombre = btrim(it ->> 'nombre'),
                           descripcion = case when it ? 'descripcion' then nullif(btrim(it ->> 'descripcion'), '') else descripcion end,
                           orden = coalesce((it ->> 'orden')::int, orden)
                     where id = it ->> 'id';
                end if;
            end loop;
        end if;

        if v_cars is not null then
            for it in select value from jsonb_array_elements(v_cars) loop
                if p_modo = 'crear' then
                    insert into public.entrevista_carreras (id, nombre, alias, familias)
                    values (it ->> 'id', btrim(it ->> 'nombre'),
                            coalesce(array(select btrim(a) from jsonb_array_elements_text(it -> 'alias') a), '{}'),
                            coalesce(array(select a from jsonb_array_elements_text(it -> 'familias') a), '{}'));
                else
                    update public.entrevista_carreras set nombre = btrim(it ->> 'nombre'),
                           alias = case when it ? 'alias' then array(select btrim(a) from jsonb_array_elements_text(it -> 'alias') a) else alias end,
                           familias = case when it ? 'familias' then array(select a from jsonb_array_elements_text(it -> 'familias') a) else familias end
                     where id = it ->> 'id';
                end if;
            end loop;
        end if;

        if v_pregs is not null then
            select coalesce(max(orden), 0) into v_orden_base from public.entrevista_preguntas;
            idx := 0;
            for it in select value from jsonb_array_elements(v_pregs) loop
                idx := idx + 1;
                v_capa := it ->> 'capa';
                if p_modo = 'crear' then
                    insert into public.entrevista_preguntas
                        (id, tipo, categoria, paquete, pregunta, modalidad, contexto, competencias, variantes, orden, estado, validacion, ficha, capa, familia, carreras, revision_especialista)
                    values (it ->> 'id',
                            case when v_capa = 'general' then 'general' else 'tecnica' end,
                            it ->> 'categoria',
                            case when v_capa = 'general' then null else v_lote end,
                            btrim(it ->> 'pregunta'),
                            it ->> 'modalidad',
                            coalesce(it ->> 'contexto', 'ambos'),
                            coalesce(array(select a from jsonb_array_elements_text(it -> 'competencias') a), '{}'),
                            coalesce(array(select btrim(a) from jsonb_array_elements_text(it -> 'variantes') a), '{}'),
                            coalesce((it ->> 'orden')::int, v_orden_base + idx),
                            'borrador',
                            case when v_capa = 'general' then null else 'investigada' end,
                            it -> 'ficha',
                            v_capa,
                            case when v_capa = 'familia' then it ->> 'familia' else null end,
                            coalesce(array(select a from jsonb_array_elements_text(it -> 'carreras') a), '{}'),
                            case when v_capa = 'general' then 'no-requerida' else coalesce(it ->> 'revision_especialista', 'no-requerida') end);
                else
                    update public.entrevista_preguntas p set
                           categoria = it ->> 'categoria',
                           pregunta = btrim(it ->> 'pregunta'),
                           modalidad = case when it ? 'modalidad' then it ->> 'modalidad' else p.modalidad end,
                           contexto = case when it ? 'contexto' then it ->> 'contexto' else p.contexto end,
                           competencias = case when it ? 'competencias' then array(select a from jsonb_array_elements_text(it -> 'competencias') a) else p.competencias end,
                           variantes = case when it ? 'variantes' then array(select btrim(a) from jsonb_array_elements_text(it -> 'variantes') a) else p.variantes end,
                           orden = coalesce((it ->> 'orden')::int, p.orden),
                           ficha = it -> 'ficha',
                           capa = v_capa,
                           familia = case when v_capa = 'familia' then it ->> 'familia' else null end,
                           carreras = coalesce(array(select a from jsonb_array_elements_text(it -> 'carreras') a), '{}'),
                           paquete = case when p.tipo = 'tecnica' then v_lote else p.paquete end,
                           validacion = case when p.tipo = 'tecnica' then 'investigada' else p.validacion end,
                           revision_especialista = case when p.tipo <> 'tecnica' then p.revision_especialista
                                                        when it ? 'revision_especialista' then it ->> 'revision_especialista'
                                                        when p.revision_especialista = 'hecha' then 'pendiente'
                                                        else p.revision_especialista end
                     where p.id = it ->> 'id';
                end if;
            end loop;
        end if;
    end if;

    return jsonb_build_object('ok', true, 'guardado', not p_solo_validar, 'errores', '[]'::jsonb, 'advertencias', v_adv,
        'resumen', jsonb_build_object(
            'modo', p_modo, 'lote', v_lote,
            'familias', coalesce(jsonb_array_length(v_fams), 0),
            'carreras', coalesce(jsonb_array_length(v_cars), 0),
            'preguntas', coalesce(jsonb_array_length(v_pregs), 0)));
end $$;

-- Permisos: solo con sesión; además la función exige el correo del administrador.
revoke all on function public.entrevista_importar(jsonb, text, boolean) from public, anon;
grant execute on function public.entrevista_importar(jsonb, text, boolean) to authenticated;

do $$
declare fn text;
begin
    foreach fn in array array[
        'private.eimp_norm(text)', 'private.eimp_err(text, text, text)', 'private.eimp_texto(jsonb, int, int)',
        'private.eimp_slug(jsonb, int, int)', 'private.eimp_len(jsonb)', 'private.eimp_lista(jsonb, int, int, int, int)',
        'private.eimp_lista_slugs(jsonb, int, int, int)', 'private.eimp_claves_extra(jsonb, text[])', 'private.eimp_url_gobpe(text)']
    loop
        execute format('revoke all on function %s from public, anon', fn);
        execute format('grant execute on function %s to authenticated', fn);
    end loop;
end $$;
