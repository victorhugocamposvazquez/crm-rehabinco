import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { FORMATS, TEMPLATES, type FormatId } from "@/lib/estudio/config";
import { portadaDeArchivos } from "@/lib/estudio/disenos";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function cuando(iso: string) {
  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
  }).format(new Date(iso));
}

function nombrePlantilla(id: string) {
  return TEMPLATES.find((item) => item.id === id)?.nombre ?? id;
}

function formatoDe(estado: unknown): string {
  if (!estado || typeof estado !== "object" || Array.isArray(estado)) return "";
  const format = (estado as { format?: unknown }).format;
  return typeof format === "string" ? format : "";
}

export default async function DisenosGuardadosPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data } = user
    ? await supabase
        .from("creatividades")
        .select("id, propiedad_id, plantilla, created_at, archivos, estado")
        .eq("autor_id", user.id)
        .order("created_at", { ascending: false })
        .limit(80)
    : { data: [] };
  const filas = data ?? [];
  const ids = [...new Set(filas.map((fila) => fila.propiedad_id))];
  const { data: pisos } = ids.length
    ? await supabase.from("propiedades").select("id, referencia, localidad, titulo").in("id", ids)
    : { data: [] };
  const porId = new Map((pisos ?? []).map((piso) => [piso.id, piso]));

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 min-[820px]:px-8">
      <PageHeader
        breadcrumb={[{ label: "Estudio", href: "/estudio" }, { label: "Diseños guardados" }]}
        title="Diseños guardados"
        description="Los diseños que guardas desde Publicar. Ábrelos para seguir editándolos."
        actions={
          <Link
            href="/estudio"
            className="inline-flex h-9 items-center rounded-lg border border-[var(--border)] px-3 text-[13px] font-semibold"
          >
            Nuevo diseño
          </Link>
        }
      />
      {filas.length === 0 ? (
        <p className="mt-8 text-[14px] text-[var(--text-2)]">Todavía no hay diseños. Guárdalos en el paso Publicar.</p>
      ) : (
        <ul className="mt-6 grid grid-cols-1 gap-4 min-[820px]:grid-cols-2">
          {filas.map((fila) => {
            const piso = porId.get(fila.propiedad_id);
            const ref = piso?.referencia?.trim() || piso?.titulo?.trim() || "Sin referencia";
            const formato = formatoDe(fila.estado);
            const tipo = formato in FORMATS ? FORMATS[formato as FormatId].label : nombrePlantilla(fila.plantilla);
            const ruta = portadaDeArchivos(fila.archivos);
            const imagen = ruta ? supabase.storage.from("inmuebles").getPublicUrl(ruta).data.publicUrl : null;
            return (
              <li key={fila.id} className="overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--surface)]">
                <div className="aspect-[4/3] bg-[var(--surface-soft)]">
                  {imagen ? <img src={imagen} alt="" className="h-full w-full object-cover" /> : null}
                </div>
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-semibold">
                      {ref}
                      {piso?.localidad ? <span className="font-normal text-[var(--text-2)]"> · {piso.localidad}</span> : null}
                    </p>
                    <p className="mt-1 text-[13px] text-[var(--text-2)]">
                      {tipo} · {cuando(fila.created_at)}
                    </p>
                  </div>
                  <Link
                    href={`/estudio?inmueble=${fila.propiedad_id}&diseno=${fila.id}`}
                    className="inline-flex h-9 shrink-0 items-center rounded-lg bg-[var(--accent)] px-3 text-[13px] font-semibold text-[var(--accent-foreground)]"
                  >
                    Abrir
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
