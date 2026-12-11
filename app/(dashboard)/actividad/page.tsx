import { InformeTrabajoPanel } from "@/components/actividad/InformeTrabajo";
import { isAdmin, parseRole } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function ActividadPage({
  searchParams,
}: {
  searchParams: Promise<{ user?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: perfil } = user
    ? await supabase.from("profiles").select("role, nombre_completo").eq("id", user.id).maybeSingle()
    : { data: null };
  const admin = isAdmin(parseRole(perfil?.role));
  const userId = admin && params.user ? params.user : undefined;
  let titulo = "Mi actividad";
  if (userId && userId !== user?.id) {
    const { data: otro } = await supabase
      .from("profiles")
      .select("nombre_completo")
      .eq("id", userId)
      .maybeSingle();
    titulo = `Actividad · ${otro?.nombre_completo?.trim() || "Perfil"}`;
  }

  return (
    <div className="px-1 py-2 min-[820px]:px-0">
      <InformeTrabajoPanel userId={userId} titulo={titulo} enlaceEquipo={admin} />
    </div>
  );
}
