"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

type Payload = {
  tipo: string;
  path?: string;
  detalle?: string;
  meta?: Record<string, unknown>;
};

function enviar(payload: Payload) {
  try {
    void fetch("/api/actividad/evento", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    /* ignore */
  }
}

/** Detecta formularios, guardados (fetch write) y cambios de ruta en el CRM. */
export function useActividadTracker(enabled: boolean) {
  const pathname = usePathname();
  const pathRef = useRef(pathname ?? "/");
  const prevPath = useRef<string | null>(null);

  useEffect(() => {
    pathRef.current = pathname ?? "/";
  }, [pathname]);

  useEffect(() => {
    if (!enabled) return;
    const path = pathname ?? "/";
    if (prevPath.current && prevPath.current !== path) {
      enviar({ tipo: "navegacion", path, detalle: `Desde ${prevPath.current}` });
    }
    prevPath.current = path;
  }, [enabled, pathname]);

  useEffect(() => {
    if (!enabled) return;

    const onSubmit = (event: Event) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      const name = form.getAttribute("name") || form.id || form.getAttribute("action") || "form";
      enviar({
        tipo: "formulario",
        path: pathRef.current,
        detalle: String(name).slice(0, 120),
        meta: { method: (form.getAttribute("method") || "get").toLowerCase() },
      });
    };

    const onClick = (event: MouseEvent) => {
      const el = event.target;
      if (!(el instanceof Element)) return;
      const btn = el.closest("button, [role='button'], input[type='submit']");
      if (!btn) return;
      const texto = (btn.textContent || btn.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim();
      if (!texto) return;
      const lower = texto.toLowerCase();
      if (
        !/(guardar|crear|enviar|publicar|fichar|confirmar|añadir|agregar|actualizar|firmar|buscar|aplicar)/i.test(
          lower
        )
      ) {
        return;
      }
      enviar({
        tipo: "click",
        path: pathRef.current,
        detalle: texto.slice(0, 120),
      });
    };

    const originalFetch = window.fetch.bind(window);
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const method = (init?.method || (input instanceof Request ? input.method : "GET") || "GET").toUpperCase();
      let url = "";
      try {
        url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      } catch {
        url = "";
      }
      const mismaOrigen = url.startsWith("/") || url.startsWith(window.location.origin);
      const esWrite = method === "POST" || method === "PUT" || method === "PATCH" || method === "DELETE";
      const esActividad =
        url.includes("/api/actividad/heartbeat") || url.includes("/api/actividad/evento");
      if (mismaOrigen && esWrite && !esActividad) {
        let pathApi = url;
        try {
          pathApi = new URL(url, window.location.origin).pathname;
        } catch {
          /* keep */
        }
        enviar({
          tipo: pathApi.startsWith("/api/") ? "api_write" : "guardado",
          path: pathRef.current,
          detalle: `${method} ${pathApi}`.slice(0, 160),
          meta: { method, api: pathApi },
        });
      }
      return originalFetch(input, init);
    };

    document.addEventListener("submit", onSubmit, true);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("submit", onSubmit, true);
      document.removeEventListener("click", onClick, true);
      window.fetch = originalFetch;
    };
  }, [enabled]);
}
