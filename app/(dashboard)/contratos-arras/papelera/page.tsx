import { redirect } from "next/navigation";

export default function PapeleraArrasRedirect() {
  redirect("/herramientas/papelera?tipo=contrato_arras");
}
