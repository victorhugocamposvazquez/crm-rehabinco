import { redirect } from "next/navigation";

export default function PapeleraEncargoExclusivaRedirect() {
  redirect("/herramientas/papelera?tipo=hoja_encargo_exclusiva");
}
