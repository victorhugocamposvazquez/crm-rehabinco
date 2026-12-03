export function inmuebleAvisableAMarketing(publicarRedes: boolean | null | undefined): boolean {
  return publicarRedes !== false;
}

export function textoAvisoInmuebleNuevo(input: {
  referencia?: string | null;
  titulo?: string | null;
  direccion?: string | null;
  localidad?: string | null;
}): { titulo: string; cuerpo: string } {
  const nombre = input.titulo?.trim() || input.direccion?.trim() || input.localidad?.trim() || "";
  const cuerpo = [input.referencia?.trim(), nombre].filter(Boolean).join(" · ") || "Hay un inmueble nuevo en el Estudio.";
  return { titulo: "Nuevo inmueble", cuerpo };
}
