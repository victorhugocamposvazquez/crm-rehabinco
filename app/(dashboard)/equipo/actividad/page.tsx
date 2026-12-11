import { redirect } from "next/navigation";
import { EquipoActividadPanel } from "@/components/actividad/EquipoActividad";
import { isAdmin, parseRole } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function EquipoActividadPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: perfil } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!isAdmin(parseRole(perfil?.role))) redirect("/actividad");

  return (
    <div className="px-1 py-2 min-[820px]:px-0">
      <EquipoActividadPanel />
    </div>
  );
}
