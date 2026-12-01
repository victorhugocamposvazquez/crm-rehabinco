"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { PapeleraInmuebles } from "@/components/inmuebles/PapeleraInmuebles";

export default function PapeleraInmueblesPage() {
  return (
    <div className="pb-20">
      <PageHeader
        breadcrumb={[{ label: "Inmuebles", href: "/propiedades" }, { label: "Papelera" }]}
        title="Papelera"
        description="Inmuebles quitados del stock. Entra aquí para verlos, recuperarlos o, si eres superadministrador, borrarlos del todo."
        actions={
          <Button asChild size="sm" variant="secondary">
            <Link href="/propiedades" className="gap-2">
              <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
              Volver al stock
            </Link>
          </Button>
        }
      />
      <PapeleraInmuebles enPagina />
    </div>
  );
}
