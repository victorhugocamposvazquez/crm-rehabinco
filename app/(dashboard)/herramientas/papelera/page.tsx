"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { PapeleraDocumentosPanel } from "@/components/documentos/PapeleraDocumentosPanel";
import { useAuth } from "@/lib/auth/auth-context";
import { puedeVerPapelera } from "@/lib/auth/roles";
import { Button } from "@/components/ui/button";
import { TIPOS_DOCUMENTO_PAPELERA, TIPO_PAPELERA_LABEL, type TipoDocumentoPapelera } from "@/lib/papelera/papelera";

function tipoDeQuery(valor: string | null): TipoDocumentoPapelera | undefined {
  return TIPOS_DOCUMENTO_PAPELERA.find((tipo) => tipo === valor);
}

export default function PapeleraHerramientasPage() {
  const { user } = useAuth();
  const tipo = tipoDeQuery(useSearchParams().get("tipo"));

  if (!puedeVerPapelera(user?.role)) {
    return (
      <div>
        <PageHeader
          breadcrumb={[{ label: "Herramientas", href: "/herramientas" }, { label: "Papelera" }]}
          title="Papelera"
        />
        <p className="mt-6 text-sm text-[var(--text-2)]">Solo el superadministrador puede ver la papelera.</p>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        breadcrumb={[
          { label: "Herramientas", href: "/herramientas" },
          { label: "Papelera", href: tipo ? "/herramientas/papelera" : undefined },
          ...(tipo ? [{ label: TIPO_PAPELERA_LABEL[tipo] }] : []),
        ]}
        title={tipo ? TIPO_PAPELERA_LABEL[tipo] : "Papelera"}
        description={
          tipo
            ? "Documentos de esta sección. Restaura o confirma el borrado definitivo."
            : "Entra en cada sección para ver lo que hay dentro."
        }
        actions={
          <Button asChild size="sm" variant="secondary">
            <Link href={tipo ? "/herramientas/papelera" : "/herramientas"} className="gap-2">
              <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
              {tipo ? "Volver a la papelera" : "Volver a herramientas"}
            </Link>
          </Button>
        }
      />

      <section className="mt-6 overflow-hidden rounded-[14px] border border-border bg-[var(--surface)]">
        <PapeleraDocumentosPanel tipo={tipo} />
      </section>
    </div>
  );
}
