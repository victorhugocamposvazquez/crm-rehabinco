import type { LucideIcon } from "lucide-react";
import {
  Home,
  Users,
  FileText,
  ClipboardList,
  ClipboardPenLine,
  Building2,
  Globe,
  Search,
  Settings,
  CalendarDays,
  BarChart3,
  Activity,
  Scale,
  Sparkles,
  ListTodo,
  Columns3,
  Radar,
  Wrench,
  Clock3,
} from "lucide-react";
import { type Role } from "@/lib/auth/roles";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "Hoy", icon: Home },
  { href: "/fichaje", label: "Fichaje", icon: Clock3 },
  { href: "/calendario", label: "Calendario", icon: CalendarDays },
  { href: "/tareas", label: "Tareas", icon: ListTodo },
  { href: "/seguimiento", label: "Seguimiento", icon: Columns3 },
  { href: "/captacion", label: "Captación", icon: Radar },
  { href: "/catastro", label: "Catastro", icon: Search },
  { href: "/propiedades", label: "Inmuebles", icon: Building2 },
  { href: "/estudio", label: "Estudio", icon: Sparkles },
  { href: "/web/gestionar", label: "Diseño Web", icon: Globe },
  { href: "/valoraciones", label: "Valoraciones", icon: Scale },
  { href: "/demandas", label: "Demandas", icon: Users },
  { href: "/clientes", label: "Contactos", icon: Users },
  { href: "/herramientas", label: "Herramientas", icon: Wrench },
  { href: "/partes-visita", label: "Visitas", icon: ClipboardPenLine },
  { href: "/contratos-arras", label: "Arras", icon: FileText },
  { href: "/presupuestos", label: "Presupuestos", icon: ClipboardList },
  { href: "/facturas", label: "Facturas", icon: FileText },
  { href: "/informes", label: "Estadísticas", icon: BarChart3 },
  { href: "/actividad", label: "Mi actividad", icon: Activity },
  { href: "/equipo/jornada", label: "Registro de jornada", icon: Clock3 },
  { href: "/equipo/actividad", label: "Actividad del equipo", icon: Activity },
  { href: "/settings", label: "Ajustes", icon: Settings },
];

export const NAV_GROUPS: { label: string; adminOnly?: boolean; hrefs: readonly string[] }[] = [
  { label: "Día a día", hrefs: ["/", "/fichaje", "/calendario", "/tareas", "/actividad", "/informes"] },
  { label: "Captación", hrefs: ["/captacion", "/catastro", "/seguimiento", "/propiedades", "/estudio", "/web/gestionar", "/valoraciones", "/demandas", "/clientes"] },
  { label: "Herramientas", hrefs: ["/herramientas"] },
  { label: "Equipo", adminOnly: true, hrefs: ["/equipo/jornada", "/equipo/actividad"] },
  { label: "Obra y facturación", adminOnly: true, hrefs: ["/presupuestos", "/facturas"] },
];

export const NAV_MOBILE_LABEL: Record<string, string> = {
  "/calendario": "Agenda",
  "/fichaje": "Fichar",
  "/settings": "Más",
};

export function itemsDesdeHrefs(hrefs: readonly string[]): NavItem[] {
  return hrefs
    .map((href) => NAV_ITEMS.find((item) => item.href === href))
    .filter((item): item is NavItem => Boolean(item));
}

export function esRutaHerramientas(pathname: string): boolean {
  return (
    pathname === "/herramientas" ||
    pathname.startsWith("/herramientas/") ||
    pathname.startsWith("/partes-visita") ||
    pathname.startsWith("/contratos-arras") ||
    pathname.startsWith("/hojas-encargo-honorarios") ||
    pathname.startsWith("/hojas-encargo-exclusiva") ||
    pathname.startsWith("/contratos-pago-aplazado") ||
    pathname.startsWith("/contratos-arrendamiento") ||
    pathname.startsWith("/visitas")
  );
}

export function navItemActivo(pathname: string, href: string): boolean {
  if (pathname === href) return true;
  if (href === "/catastro" && pathname.startsWith("/buscar")) return true;
  if (href === "/settings") return pathname.startsWith("/settings");
  if (href === "/propiedades" && pathname.startsWith("/inmuebles")) return true;
  if (href === "/herramientas") {
    return (
      pathname === "/herramientas" ||
      pathname.startsWith("/partes-visita") ||
      pathname.startsWith("/contratos-arras") ||
      pathname.startsWith("/hojas-encargo-honorarios") ||
      pathname.startsWith("/hojas-encargo-exclusiva") ||
      pathname.startsWith("/contratos-pago-aplazado") ||
      pathname.startsWith("/contratos-arrendamiento") ||
      pathname.startsWith("/visitas")
    );
  }
  if (href === "/partes-visita" && pathname.startsWith("/visitas")) return true;
  if (href !== "/") return pathname.startsWith(href);
  return false;
}

export function breadcrumbDeRuta(pathname: string): { seccion: string; detalle?: string } {
  if (pathname === "/equipo/jornada" || pathname.startsWith("/equipo/jornada/")) {
    return { seccion: "Equipo", detalle: "Registro de jornada" };
  }
  if (pathname === "/equipo/actividad" || pathname.startsWith("/equipo/actividad/")) {
    return { seccion: "Equipo", detalle: "Actividad del equipo" };
  }
  if (pathname === "/actividad" || pathname.startsWith("/actividad/")) {
    return { seccion: "Mi actividad" };
  }
  if (pathname === "/fichaje" || pathname.startsWith("/fichaje/")) {
    return { seccion: "Fichaje" };
  }
  if (pathname === "/soporte" || pathname.startsWith("/soporte/")) {
    return { seccion: "Soporte", detalle: "Mis consultas" };
  }
  if (pathname === "/settings/soporte" || pathname.startsWith("/settings/soporte/")) {
    return { seccion: "Ajustes", detalle: "Consola de soporte" };
  }
  const item = NAV_ITEMS.find((nav) => navItemActivo(pathname, nav.href) && nav.href !== "/") 
    ?? NAV_ITEMS.find((nav) => nav.href === pathname);
  if (pathname === "/") return { seccion: "Hoy" };
  const seccion = item?.label ?? "CRM";
  const partes = pathname.split("/").filter(Boolean);
  if (partes.length > 1 && !["nuevo", "nueva", "editar"].includes(partes[1])) {
    return { seccion, detalle: "Detalle" };
  }
  if (partes.includes("nuevo") || partes.includes("nueva")) return { seccion, detalle: "Nuevo" };
  if (partes.includes("editar")) return { seccion, detalle: "Editar" };
  return { seccion };
}

export function gruposNavParaRol(role: Role | null | undefined, permitidos: readonly string[]): {
  label: string;
  items: NavItem[];
}[] {
  const set = new Set(permitidos);
  const grupos = NAV_GROUPS.filter((grupo) => grupo.hrefs.some((href) => set.has(href))).map((grupo) => ({
    label: grupo.label,
    items: itemsDesdeHrefs(grupo.hrefs.filter((href) => set.has(href))),
  }));
  if (role === "editor") {
    const sueltos = permitidos.filter((href) => href !== "/settings" && !grupos.some((grupo) => grupo.items.some((item) => item.href === href)));
    if (sueltos.length) grupos.push({ label: "Menú", items: itemsDesdeHrefs(sueltos) });
  }
  return grupos.filter((grupo) => grupo.items.length > 0);
}
