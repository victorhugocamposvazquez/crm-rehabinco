import { redirect } from "next/navigation";
import { EquipoActividadPanel } from "@/components/actividad/EquipoActividad";
import { actividadAccesoDeSesion } from "@/lib/actividad/acceso-servidor";

export const dynamic = "force-dynamic";

export default async function EquipoActividadPage() {
  const sesion = await actividadAccesoDeSesion();
  if (!sesion.userId) redirect("/login");
  if (!sesion.puedeEquipo) {
    redirect(sesion.puedePropia ? "/actividad" : "/");
  }

  return (
    <div className="px-1 py-2 min-[820px]:px-0">
      <EquipoActividadPanel />
    </div>
  );
}
