"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const INTERVAL_MS = 75_000;

/** Envía señal de sesión CRM mientras la pestaña está visible. */
export function useActividadHeartbeat(enabled: boolean) {
  const pathname = usePathname();
  const pathRef = useRef(pathname ?? "/");
  pathRef.current = pathname ?? "/";

  useEffect(() => {
    if (!enabled) return;

    const enviar = () => {
      if (typeof document === "undefined") return;
      const focused = document.visibilityState === "visible";
      if (!focused) return;
      void fetch("/api/actividad/heartbeat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ path: pathRef.current, focused: true, client: "web" }),
        keepalive: true,
      }).catch(() => undefined);
    };

    enviar();
    const id = window.setInterval(enviar, INTERVAL_MS);
    const onVis = () => {
      if (document.visibilityState === "visible") enviar();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [enabled]);
}
