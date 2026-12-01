import { redirect } from "next/navigation";

export default function PapeleraPagoAplazadoRedirect() {
  redirect("/herramientas/papelera?tipo=contrato_pago_aplazado");
}
