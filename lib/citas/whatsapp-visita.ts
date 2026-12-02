export type ParteWhatsapp = {
  visitante?: string | null;
  direccion?: string | null;
  agente?: string | null;
};

export type DatosWhatsappVisita = {
  empieza: string;
  hoy: string;
  lugar?: string | null;
  direccion?: string | null;
  referencia?: string | null;
  titulo?: string | null;
  habitaciones?: number | null;
  metros?: number | null;
  precio?: number | null;
  alquiler?: boolean;
  cliente?: string | null;
  comercial?: string | null;
  parte?: ParteWhatsapp | null;
};

function limpio(valor: string | null | undefined): string {
  return valor?.replace(/\s+/g, " ").trim() ?? "";
}

function fechaDe(iso: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return new Date(`${iso}T12:00:00`);
  return new Date(iso);
}

/** Día de la visita en Madrid, en formato AAAA-MM-DD. */
export function diaDeVisita(iso: string): string {
  const fecha = fechaDe(iso);
  if (Number.isNaN(fecha.getTime())) return iso.slice(0, 10);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Madrid",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(fecha);
}

function fechaLarga(iso: string): string {
  const fecha = fechaDe(iso);
  if (Number.isNaN(fecha.getTime())) return iso.slice(0, 10);
  return new Intl.DateTimeFormat("es-ES", {
    timeZone: "Europe/Madrid",
    day: "numeric",
    month: "long",
  }).format(fecha);
}

export function lugarDeVisita(datos: Pick<DatosWhatsappVisita, "lugar" | "direccion">): string {
  return limpio(datos.lugar) || limpio(datos.direccion);
}

export function textoWhatsappVisitaHoy(datos: DatosWhatsappVisita): string {
  const cuando = diaDeVisita(datos.empieza) === datos.hoy.slice(0, 10) ? "hoy" : `el ${fechaLarga(datos.empieza)}`;
  const lugar = lugarDeVisita(datos);
  const sitio = lugar ? ` El lugar de la visita es ${lugar}.` : "";
  return `Hola, nos ponemos en contacto contigo porque tenemos una visita ${cuando}. Somos de Rehabinco.${sitio}`;
}

function euros(valor: number, alquiler: boolean): string {
  const base = `${valor.toLocaleString("es-ES", { maximumFractionDigits: 0 })} €`;
  return alquiler ? `${base}/mes` : base;
}

export function textoWhatsappParteVisita(datos: DatosWhatsappVisita): string {
  const vivienda = [limpio(datos.referencia), limpio(datos.titulo)].filter(Boolean).join(" ");
  const direccion = limpio(datos.parte?.direccion) || limpio(datos.direccion) || limpio(datos.lugar);
  const ficha = [
    datos.habitaciones != null && datos.habitaciones > 0 ? `${datos.habitaciones} hab.` : null,
    datos.metros != null && datos.metros > 0 ? `${datos.metros} m²` : null,
    datos.precio != null && datos.precio > 0 ? euros(datos.precio, Boolean(datos.alquiler)) : null,
  ].filter(Boolean);
  const visitante = limpio(datos.parte?.visitante) || limpio(datos.cliente);
  const comercial = limpio(datos.parte?.agente) || limpio(datos.comercial);
  const quien =
    visitante && comercial
      ? `Ha visitado ${visitante} con ${comercial}.`
      : visitante
        ? `Ha visitado ${visitante}.`
        : comercial
          ? `Visita con ${comercial}.`
          : "";
  const lineas = ["Parte de visita"];
  if (vivienda) lineas.push(`Vivienda: ${vivienda}`);
  if (direccion) lineas.push(`Dirección: ${direccion}`);
  if (ficha.length > 0) lineas.push(ficha.join(" · "));
  if (quien) lineas.push(quien);
  return lineas.join("\n");
}
