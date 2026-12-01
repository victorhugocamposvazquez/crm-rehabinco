import { redirect } from "next/navigation";

export default function PapeleraHojaEncargoRedirect() {
  redirect("/herramientas/papelera?tipo=hoja_encargo_honorarios");
}
