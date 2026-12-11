"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";
import { SettingsAdminNav } from "@/components/settings/SettingsAdminNav";
import { useAuth } from "@/lib/auth/auth-context";
import { isSuperAdmin, roleLabel, type Role } from "@/lib/auth/roles";
import {
  ACTIVIDAD_ACCESO_LABELS,
  type ActividadAcceso,
  parseActividadAcceso,
} from "@/lib/actividad/acceso";
import { createClient } from "@/lib/supabase/client";

type Fila = {
  id: string;
  nombre_completo: string | null;
  email: string | null;
  role: string;
  color: string;
  activo: boolean;
  actividad_acceso: ActividadAcceso;
};

export default function SettingsActividadPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [filas, setFilas] = useState<Fila[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (user && !isSuperAdmin(user.role)) router.replace("/settings");
  }, [user, router]);

  const cargar = () => {
    setCargando(true);
    const supabase = createClient();
    void supabase
      .from("profiles")
      .select("id, nombre_completo, email, role, color, activo, actividad_acceso")
      .order("nombre_completo")
      .then(({ data, error }) => {
        setCargando(false);
        if (error) {
          toast.error("No se ha podido cargar el equipo.");
          setFilas([]);
          return;
        }
        setFilas(
          ((data ?? []) as Array<Record<string, unknown>>).map((row) => ({
            id: String(row.id),
            nombre_completo: (row.nombre_completo as string | null) ?? null,
            email: (row.email as string | null) ?? null,
            role: String(row.role ?? "comercial"),
            color: String(row.color || "#3A6A82"),
            activo: row.activo !== false,
            actividad_acceso: parseActividadAcceso(row.actividad_acceso) ?? "propia",
          }))
        );
      });
  };

  useEffect(() => {
    if (!user || !isSuperAdmin(user.role)) return;
    cargar();
  }, [user?.id, user?.role]);

  const guardar = async (id: string, acceso: ActividadAcceso) => {
    setBusyId(id);
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({ actividad_acceso: acceso, updated_at: new Date().toISOString() })
      .eq("id", id);
    setBusyId(null);
    if (error) {
      toast.error(error.message || "No se ha podido guardar.");
      return;
    }
    setFilas((prev) => prev.map((f) => (f.id === id ? { ...f, actividad_acceso: acceso } : f)));
    toast.success("Acceso de actividad actualizado.");
  };

  if (!isSuperAdmin(user?.role)) return null;

  return (
    <div>
      <PageHeader
        breadcrumb={[{ label: "Ajustes", href: "/settings" }, { label: "Actividad" }]}
        title="Acceso a informes de actividad"
        description="Decide por perfil quién ve solo su informe, quién ve el de todo el equipo, o quién no ve nada (ni lo suyo)."
      />
      <SettingsAdminNav role={user?.role} />

      <div className="mt-6 space-y-3">
        <p className="max-w-2xl text-[13px] text-[var(--text-2)]">
          El superadministrador siempre puede ver el equipo. El resto depende de esta tabla. Los
          heartbeats y eventos siguen registrándose aunque alguien no tenga acceso a mirarlos.
        </p>

        {cargando ? <p className="text-[14px] text-[var(--text-2)]">Cargando…</p> : null}

        <div className="overflow-x-auto rounded-[14px] border border-[var(--border)] bg-[var(--surface)]">
          <table className="w-full min-w-[720px] text-left text-[13px]">
            <thead className="border-b border-[var(--border)] bg-[var(--surface-soft)] text-[var(--text-2)]">
              <tr>
                <th className="px-4 py-3 font-semibold">Perfil</th>
                <th className="px-4 py-3 font-semibold">Rol</th>
                <th className="px-4 py-3 font-semibold">Acceso a actividad</th>
              </tr>
            </thead>
            <tbody>
              {filas.map((f) => {
                const esSuper = f.role === "superadmin";
                return (
                  <tr key={f.id} className="border-b border-[var(--border)] last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white"
                          style={{ background: f.color }}
                        >
                          {(f.nombre_completo || f.email || "?")
                            .split(/\s+/)
                            .slice(0, 2)
                            .map((p) => p[0]?.toUpperCase() ?? "")
                            .join("")}
                        </span>
                        <div>
                          <div className="font-semibold">
                            {f.nombre_completo || f.email || "Sin nombre"}
                            {!f.activo ? (
                              <span className="ml-2 text-[12px] font-medium text-[var(--text-2)]">sin acceso</span>
                            ) : null}
                          </div>
                          <div className="text-[12px] text-[var(--text-2)]">{f.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{roleLabel(f.role as Role)}</td>
                    <td className="px-4 py-3">
                      {esSuper ? (
                        <span className="text-[13px] font-semibold">Todo el equipo (siempre)</span>
                      ) : (
                        <select
                          value={f.actividad_acceso}
                          disabled={busyId === f.id}
                          onChange={(e) => {
                            const v = parseActividadAcceso(e.target.value);
                            if (v) void guardar(f.id, v);
                          }}
                          className="h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[13px] font-medium"
                        >
                          {(Object.keys(ACTIVIDAD_ACCESO_LABELS) as ActividadAcceso[]).map((k) => (
                            <option key={k} value={k}>
                              {ACTIVIDAD_ACCESO_LABELS[k]}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!cargando && filas.length === 0 ? (
            <p className="p-6 text-[14px] text-[var(--text-2)]">No hay perfiles.</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
