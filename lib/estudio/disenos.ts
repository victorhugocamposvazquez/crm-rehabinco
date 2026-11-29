const ORDEN_PORTADA = ["feed", "post", "reel", "story", "fb", "pieza_0"];

/** Ruta de la imagen que representa un diseño guardado. */
export function portadaDeArchivos(archivos: unknown): string | null {
  if (!archivos || typeof archivos !== "object" || Array.isArray(archivos)) return null;
  const mapa = archivos as Record<string, unknown>;
  for (const clave of ORDEN_PORTADA) {
    const valor = mapa[clave];
    if (typeof valor === "string" && valor.trim()) return valor;
  }
  const primera = Object.values(mapa).find((valor) => typeof valor === "string" && valor.trim());
  return typeof primera === "string" ? primera : null;
}
