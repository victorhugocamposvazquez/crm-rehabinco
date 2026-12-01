import { redirect } from "next/navigation";

export default function PapeleraArrendamientoRedirect() {
  redirect("/herramientas/papelera?tipo=contrato_arrendamiento");
}
