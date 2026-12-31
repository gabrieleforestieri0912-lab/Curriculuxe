import type { NextRequest } from "next/server";
import { supabase } from "@/lib/supabase/client";

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

/** Contatore di ripiego, per istanza: usato solo se il database non risponde. */
function memoryHit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  bucket.count += 1;
  return bucket.count <= limit;
}

/**
 * Rate limit condiviso tra tutte le istanze (funzione rate_limit_hit su Postgres,
 * vedi supabase/supabase-migration-security.sql). Se il database non risponde o la
 * migrazione manca, ripiega sul contatore in memoria invece di bloccare login e form.
 */
export async function checkRateLimit(key: string, limit: number, windowMs: number): Promise<{ allowed: boolean }> {
  try {
    const { data, error } = await supabase.rpc("rate_limit_hit", {
      p_key: key,
      p_limit: limit,
      p_window_seconds: Math.ceil(windowMs / 1000),
    });
    if (!error && typeof data === "boolean") return { allowed: data };
    console.warn("Rate limit su database non disponibile:", error?.message);
  } catch (error) {
    console.warn("Rate limit su database non disponibile:", error);
  }
  return { allowed: memoryHit(key, limit, windowMs) };
}

/** Estrae l'IP client (primo hop di x-forwarded-for). */
export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}
