import { redirect } from "next/navigation";

export default function PapeleraPartesRedirect() {
  redirect("/herramientas/papelera?tipo=parte_visita");
}
