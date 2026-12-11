import { InformeTrabajoPanel } from "@/components/actividad/InformeTrabajo";
import { actividadAccesoDeSesion } from "@/lib/actividad/acceso-servidor";
import { nombrePerfilVisible } from "@/lib/actividad/nombre-perfil";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function ActividadPage({
  searchParams,
}: {
  searchParams: Promise<{ user?: string }>;
}) {
  const params = await searchParams;
  const sesion = await actividadAccesoDeSesion();
  if (!sesion.userId) redirect("/login");
  if (!sesion.puedePropia) redirect("/");

  const supabase = await createClient();
  const { data: propio } = await supabase
    .from("profiles")
    .select("nombre_completo, email, role, color")
    .eq("id", sesion.userId)
    .maybeSingle();

  let userId: string | undefined;
  let titulo = "Mi actividad";
  let nombre = nombrePerfilVisible({
    nombre_completo: propio?.nombre_completo,
    email: propio?.email,
  });
  let role = String(propio?.role ?? sesion.role ?? "");
  let color = propio?.color ?? "#3A6A82";
  let propioFlag = true;

  if (params.user && params.user !== sesion.userId) {
    if (!sesion.puedeEquipo) redirect("/actividad");
    userId = params.user;
    const { data: otro } = await supabase
      .from("profiles")
      .select("nombre_completo, email, role, color")
      .eq("id", userId)
      .maybeSingle();
    nombre = nombrePerfilVisible({
      nombre_completo: otro?.nombre_completo,
      email: otro?.email,
    });
    role = String(otro?.role ?? "");
    color = otro?.color ?? "#3A6A82";
    titulo = `Actividad de ${nombre}`;
    propioFlag = false;
  }

  return (
    <div className="px-1 py-2 min-[820px]:px-0">
      <InformeTrabajoPanel
        userId={userId}
        titulo={titulo}
        enlaceEquipo={sesion.puedeEquipo}
        perfil={{
          nombre,
          role,
          color,
          propio: propioFlag,
        }}
      />
    </div>
  );
}
