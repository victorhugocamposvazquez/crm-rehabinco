export type Role = "superadmin" | "admin" | "comercial" | "editor" | "catastro_user" | "marketing";

export const ROLE_LABELS: Record<Role, string> = {
  superadmin: "Superadministrador",
  admin: "Administrador",
  comercial: "Comercial",
  editor: "Editor Garal",
  catastro_user: "CatastroUser",
  marketing: "Editor de marketing",
};

export const ROLES_CREABLES: readonly Role[] = ["comercial", "editor", "marketing", "admin", "catastro_user"];

export const ROLES_EQUIPO = ["superadmin", "admin", "comercial", "agente"] as const;

export function parseRole(value: unknown): Role {
  if (value === "superadmin" || value === "admin" || value === "editor" || value === "catastro_user" || value === "marketing") return value;
  if (value === "comercial" || value === "agente") return "comercial";
  return "comercial";
}

export function roleLabel(role: Role | null | undefined): string {
  if (!role) return "—";
  return ROLE_LABELS[role] ?? role;
}

/** Dirección: admin operativo y superadmin. */
export function isAdmin(role: Role | null | undefined): boolean {
  return role === "admin" || role === "superadmin";
}

/** El administrador prueba diseños. No los descarga, no los guarda y no los publica. */
export function estudioEnPrueba(role: Role | string | null | undefined): boolean {
  return role === "admin";
}

export function isSuperAdmin(role: Role | null | undefined): boolean {
  return role === "superadmin";
}

export function isEditor(role: Role | null | undefined): boolean {
  return role === "editor";
}

export function isComercial(role: Role | null | undefined): boolean {
  return role === "comercial";
}

export function isCatastroUser(role: Role | null | undefined): boolean {
  return role === "catastro_user";
}

export function isMarketing(role: Role | null | undefined): boolean {
  return role === "marketing";
}

export function puedeCrearPropiedad(role: Role | null | undefined): boolean {
  return isAdmin(role) || role === "comercial";
}

/** Dirección y CatastroUser rastrean y ven el archivo del equipo. */
export function puedeRastrearCatastro(role: Role | null | undefined): boolean {
  return isAdmin(role) || isCatastroUser(role);
}

export function puedeAsignarFincas(role: Role | null | undefined): boolean {
  return isAdmin(role) || isCatastroUser(role);
}

export function puedeVerApisPortales(role: Role | null | undefined): boolean {
  return isSuperAdmin(role);
}

/** Crear o solicitar baja de usuarios (admin → papelera; superadmin directo). */
export function puedeSolicitarUsuarios(role: Role | null | undefined): boolean {
  return isAdmin(role);
}

export function puedeGestionarUsuarios(role: Role | null | undefined): boolean {
  return isSuperAdmin(role);
}

export function puedeVerPapelera(role: Role | null | undefined): boolean {
  return isSuperAdmin(role);
}

const EDITOR_HOME = "/presupuestos";

const EDITOR_BLOCKED_PREFIXES = [
  "/clientes",
  "/buscar",
  "/catastro",
  "/propiedades",
  "/estudio",
  "/valoraciones",
  "/inmuebles",
  "/partes-visita",
  "/visitas",
  "/herramientas",
  "/contratos-arras",
  "/hojas-encargo-honorarios",
  "/hojas-encargo-exclusiva",
  "/contratos-pago-aplazado",
  "/contratos-arrendamiento",
  "/demandas",
  "/captacion",
  "/seguimiento",
  "/calendario",
  "/tareas",
  "/informes",
  "/facturas",
  "/settings/empresa",
  "/settings/emisores-presupuesto",
  "/settings/portales",
  "/web",
];

export function editorHomePath(): string {
  return EDITOR_HOME;
}

/** Rutas que un editor no puede usar (se redirige a presupuestos). */
export function isEditorBlockedPath(pathname: string): boolean {
  if (pathname === "/") return true;
  return EDITOR_BLOCKED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

const COMERCIAL_BLOCKED_PREFIXES = [
  "/buscar",
  "/catastro/searches",
  "/catastro/equipo",
  "/catastro/cobertura",
  "/facturas",
  "/presupuestos",
  "/settings/empresa",
  "/settings/emisores-presupuesto",
  "/settings/portales",
  "/web",
];

export function comercialHomePath(): string {
  return "/";
}

/** El comercial no rastrea, no factura ni abre el histórico de búsquedas del equipo. */
export function isComercialBlockedPath(pathname: string): boolean {
  return COMERCIAL_BLOCKED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

const CATASTRO_USER_ALLOWED_PREFIXES = ["/catastro", "/clientes", "/tareas", "/calendario", "/settings", "/soporte"] as const;

export function catastroUserHomePath(): string {
  return "/catastro";
}

/** Solo catastro, contactos, tareas, calendario y ajustes de cuenta. */
export function isCatastroUserBlockedPath(pathname: string): boolean {
  return !CATASTRO_USER_ALLOWED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

/** El admin operativo no ve claves de portales. El superadmin sí. */
export function isAdminBlockedPath(pathname: string): boolean {
  return pathname === "/settings/portales" || pathname.startsWith("/settings/portales/");
}

/** Menú completo por rol. El hamburguesa muestra esta lista entera. */
const NAV_DIRECCION = [
  "/",
  "/fichaje",
  "/captacion",
  "/catastro",
  "/propiedades",
  "/estudio",
  "/web/gestionar",
  "/valoraciones",
  "/demandas",
  "/calendario",
  "/tareas",
  "/seguimiento",
  "/informes",
  "/actividad",
  "/herramientas",
  "/clientes",
  "/presupuestos",
  "/facturas",
  "/equipo/jornada",
  "/equipo/actividad",
  "/settings",
] as const;

export const NAV_DESKTOP_BY_ROLE: Record<Role, readonly string[]> = {
  superadmin: NAV_DIRECCION,
  admin: NAV_DIRECCION,
  comercial: [
    "/",
    "/fichaje",
    "/tareas",
    "/calendario",
    "/captacion",
    "/herramientas",
    "/propiedades",
    "/estudio",
    "/valoraciones",
    "/demandas",
    "/seguimiento",
    "/informes",
    "/actividad",
    "/catastro",
    "/clientes",
    "/settings",
  ],
  editor: ["/fichaje", "/actividad", "/presupuestos", "/settings"],
  catastro_user: ["/fichaje", "/actividad", "/catastro", "/clientes", "/tareas", "/calendario", "/settings"],
  marketing: ["/estudio", "/fichaje", "/actividad", "/settings"],
};

/** Atajos de la barra: lo del día a día. El resto vive en el menú lateral. */
const NAV_TOP_DIRECCION = ["/", "/fichaje", "/captacion", "/catastro", "/propiedades", "/valoraciones", "/demandas"] as const;

export const NAV_TOP_BY_ROLE: Record<Role, readonly string[]> = {
  superadmin: NAV_TOP_DIRECCION,
  admin: NAV_TOP_DIRECCION,
  comercial: ["/", "/fichaje", "/tareas", "/calendario", "/captacion"],
  editor: ["/fichaje", "/presupuestos"],
  catastro_user: ["/fichaje", "/catastro", "/clientes", "/tareas", "/calendario"],
  marketing: ["/estudio", "/fichaje"],
};

export const NAV_MOBILE_BY_ROLE: Record<Role, readonly string[]> = {
  superadmin: ["/", "/fichaje", "/propiedades", "/calendario", "/settings"],
  admin: ["/", "/fichaje", "/propiedades", "/calendario", "/settings"],
  comercial: ["/", "/fichaje", "/propiedades", "/calendario", "/settings"],
  editor: ["/fichaje", "/presupuestos", "/settings"],
  catastro_user: ["/fichaje", "/catastro", "/clientes", "/calendario", "/tareas", "/settings"],
  marketing: ["/estudio", "/fichaje", "/settings"],
};

export function navHrefsForRole(
  role: Role | null | undefined,
  variant: "desktop" | "mobile" | "top"
): readonly string[] {
  const resolved: Role = role ?? "comercial";
  if (variant === "mobile") return NAV_MOBILE_BY_ROLE[resolved];
  if (variant === "top") {
    const permitidos = new Set(NAV_DESKTOP_BY_ROLE[resolved]);
    return NAV_TOP_BY_ROLE[resolved].filter((href) => permitidos.has(href));
  }
  return NAV_DESKTOP_BY_ROLE[resolved];
}
