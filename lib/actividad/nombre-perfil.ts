/** Nombre visible de un perfil: nombre completo, si no email, si no “Sin nombre”. */
export function nombrePerfilVisible(input: {
  nombre_completo?: string | null;
  email?: string | null;
}): string {
  const nombre = (input.nombre_completo ?? "").trim();
  if (nombre) return nombre;
  const email = (input.email ?? "").trim();
  if (email) return email;
  return "Sin nombre";
}
