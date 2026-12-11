import { createClient } from "@/lib/supabase/server";
import { parseRole } from "@/lib/auth/roles";
import { activoDe, type FilaPermiso } from "@/lib/auth/permisos";
import {
  puedeVerActividadEquipo,
  puedeVerActividadPropia,
  resolverActividadAcceso,
  type ActividadAcceso,
} from "@/lib/actividad/acceso";

export async function actividadAccesoDeSesion(): Promise<{
  userId: string | null;
  role: ReturnType<typeof parseRole> | null;
  acceso: ActividadAcceso;
  puedePropia: boolean;
  puedeEquipo: boolean;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { userId: null, role: null, acceso: "ninguno", puedePropia: false, puedeEquipo: false };
  }
  const { data: perfil } = await supabase
    .from("profiles")
    .select("role, actividad_acceso")
    .eq("id", user.id)
    .maybeSingle();
  const role = parseRole(perfil?.role);
  const acceso = resolverActividadAcceso(role, perfil?.actividad_acceso);
  const { data, error } = await supabase.from("role_permisos").select("role, permiso, activo").eq("role", role);
  const filas = error ? null : ((data ?? []) as FilaPermiso[]);
  const zonaActiva = activoDe(role, "actividad", filas);
  return {
    userId: user.id,
    role,
    acceso,
    puedePropia: zonaActiva && puedeVerActividadPropia(acceso),
    puedeEquipo: zonaActiva && puedeVerActividadEquipo(acceso),
  };
}
