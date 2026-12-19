-- «Borrar todo mi CV» también vacía, al instante, los conflictos guardados de esa persona (red de seguridad de 7 días).
-- Solo borra los del usuario que llama (auth.uid()) y solo las claves que le pasan por prefijo (ej. 'cv:', 'proyecto:'),
-- para no tocar los de otras secciones (Entrevista). Sigue el mismo patrón que estado_resolver_conflicto: lógica en private, envoltorio en public.

create or replace function private.estado_borrar_conflictos(p_modulo text, p_prefijos text[])
returns integer
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_n   integer;
begin
  if v_uid is null then raise exception 'No autenticado' using errcode = '28000'; end if;
  if p_modulo is null or p_prefijos is null or cardinality(p_prefijos) = 0 then return 0; end if;

  delete from public.estado_conflictos c
   where c.user_id = v_uid
     and c.modulo = p_modulo
     and exists (select 1 from unnest(p_prefijos) p where left(c.clave, length(p)) = p);
  get diagnostics v_n = row_count;
  return v_n;
end;
$function$;

create or replace function public.estado_borrar_conflictos(p_modulo text, p_prefijos text[])
returns integer
language sql
set search_path to ''
as $function$
  select private.estado_borrar_conflictos(p_modulo, p_prefijos);
$function$;

revoke all on function private.estado_borrar_conflictos(text, text[]) from public, anon;
revoke all on function public.estado_borrar_conflictos(text, text[]) from public, anon;
grant execute on function private.estado_borrar_conflictos(text, text[]) to authenticated;
grant execute on function public.estado_borrar_conflictos(text, text[]) to authenticated;
