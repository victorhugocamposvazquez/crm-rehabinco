'use client';
/**
 * Exporta una creatividad a PNG a tamaño real (1080×1080, 1080×1350, 1080×1920, 1200×628).
 * Requiere `npm i html-to-image`. Las fotos tienen que venir de un origen con CORS (bucket público de
 * Supabase Storage o una ruta propia que haga de proxy); si no, el lienzo queda «tainted» y falla.
 */
import { toBlob } from 'html-to-image';
import { FORMATS, type FormatId } from "./config";

async function waitFonts() {
  if (typeof document === "undefined" || !document.fonts?.ready) return;
  await Promise.race([
    document.fonts.ready,
    new Promise<void>((resolve) => setTimeout(resolve, 2000)),
  ]);
}

/** Espera a que el navegador pinte los lienzos fuera de pantalla antes de exportar. */
export function waitExportPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

/** `node` es el elemento raíz que pinta <Creative> (lleva `data-estudio-creative`). */
export async function exportCreativePng(node: HTMLElement, format: FormatId): Promise<Blob> {
  await waitFonts();
  const ancho = node.offsetWidth || node.clientWidth;
  if (!ancho) throw new Error('El lienzo de exportación no está listo');
  const blob = await toBlob(node, {
    pixelRatio: FORMATS[format].w / ancho,
    cacheBust: true,
    fetchRequestInit: { mode: 'cors', credentials: 'omit' },
  });
  if (!blob) throw new Error('No se pudo generar la imagen');
  return blob;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** «RHB-2026-0014_galeria_post.png» */
export const creativeFilename = (ref: string, template: string, format: FormatId) => `${ref}_${template}_${format}.png`;

/** Todas las pantallas en orden. `nodes[i]` es la raíz de la pantalla i. */
export async function exportSlides(nodes: HTMLElement[], format: FormatId): Promise<Blob[]> {
  if (!nodes.length) throw new Error('No hay pantallas para exportar');
  const out: Blob[] = [];
  for (const node of nodes) out.push(await exportCreativePng(node, format));
  return out;
}

/** «RHB-214_feed_01.png»: el número mantiene el orden del carrusel. */
export const slideFilename = (ref: string, format: FormatId, index: number) => `${ref}_${format}_${String(index + 1).padStart(2, "0")}.png`;
