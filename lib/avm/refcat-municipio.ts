/**
 * En referencias rústicas el INE del municipio van los 5 primeros dígitos
 * (ej. 27013A047… → Cervo). En urbanas el prefijo son 7 dígitos de parcela
 * y no sirve como código INE.
 */
export function municipioIneDesdeRefcat(ref: string | null | undefined): string | null {
  const rc = (ref ?? "").trim().toUpperCase();
  if (!rc) return null;
  if (/^\d{7}[A-Z]{2}/.test(rc)) return null;
  const rustica = rc.match(/^(\d{5})[A-Z]\d/);
  return rustica?.[1] ?? null;
}
