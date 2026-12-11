#!/usr/bin/env node
/**
 * Recupera crm_uso_diario de días pasados (fichaje + acciones CRM).
 * Uso: node scripts/backfill-actividad.mjs [dias=90]
 */
import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
for (const name of [".env.local", ".env", "crawler/.env"]) {
  const p = resolve(root, name);
  if (!existsSync(p)) continue;
  for (const line of readFileSync(p, "utf8").split("\n")) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!m || process.env[m[1]]) continue;
    process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Falta SUPABASE_URL / SERVICE_ROLE_KEY");
  process.exit(1);
}

const dias = Math.min(Math.max(Number(process.argv[2] || 90), 1), 366);
const { backfillUsoDiario } = await import("../lib/actividad/rollup.ts");
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const result = await backfillUsoDiario(db, { dias });
console.log(JSON.stringify({ ok: true, ...result }, null, 2));
