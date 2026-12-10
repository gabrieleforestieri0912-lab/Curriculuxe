import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { getCreditsInfo } from "@/lib/credits";

export type UsageFeature = "tailoring" | "cover_letter" | "review" | "atlas_turn" | "behavioral" | "system_design" | "negotiation";
export type UsagePeriod = "daily" | "monthly";

// Limiti mensili (atlas_turn: giornalieri) per piano. Il piano free è
// volutamente stretto: pochi utilizzi di assaggio, poi upgrade o ricarica.
const LIMITS: Record<string, Record<UsageFeature, number>> = {
  free: { tailoring: 2, cover_letter: 1, review: 3, atlas_turn: 0, behavioral: 0, system_design: 0, negotiation: 1 },
  starter: { tailoring: 30, cover_letter: 30, review: 25, atlas_turn: 50, behavioral: 50, system_design: 8, negotiation: 10 },
  pro: { tailoring: 150, cover_letter: 150, review: 100, atlas_turn: 200, behavioral: 200, system_design: 30, negotiation: 50 },
  enterprise: { tailoring: 500, cover_letter: 500, review: 300, atlas_turn: 500, behavioral: 500, system_design: 100, negotiation: 200 },
};

function periodOf(feature: UsageFeature): UsagePeriod {
  return feature === "atlas_turn" ? "daily" : "monthly";
}

/** Inizio del periodo corrente (UTC): giorno per i limiti daily, mese per i monthly. */
export function periodStart(period: UsagePeriod, now = new Date()): Date {
  return period === "daily"
    ? new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
    : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

/** Conteggio valido nel periodo corrente: un contatore di un periodo passato vale 0. */
export function currentCount(row: { count?: number | null; resetAt?: string | null } | null, period: UsagePeriod, now = new Date()): number {
  if (!row?.resetAt || new Date(row.resetAt) < periodStart(period, now)) return 0;
  return row.count ?? 0;
}

async function readCounter(userId: string, feature: UsageFeature, period: UsagePeriod) {
  const { data } = await supabase
    .from("usage_counters")
    .select("count, resetAt")
    .eq("userId", userId)
    .eq("feature", feature)
    .eq("period", period)
    .maybeSingle();
  return data as { count: number; resetAt: string } | null;
}

export async function checkUsage(userId: string, feature: UsageFeature, plan: string): Promise<{ allowed: boolean; remaining: number; limit: number }> {
  const period = periodOf(feature);
  const limit = LIMITS[plan]?.[feature] ?? LIMITS.free[feature] ?? 0;
  if (limit === 0) return { allowed: false, remaining: 0, limit };

  try {
    const count = currentCount(await readCounter(userId, feature, period), period);
    return { allowed: count < limit, remaining: Math.max(0, limit - count), limit };
  } catch {
    return { allowed: true, remaining: limit, limit };
  }
}

/**
 * Prima chiamava una RPC `increment_usage` che non esiste in nessuna
 * migrazione: supabase.rpc non lancia eccezioni, quindi i contatori non
 * salivano mai e i limiti dei piani non erano mai applicati.
 * shortcut: read-then-upsert, due richieste simultanee possono contare 1 invece di 2; se serve precisione, una funzione SQL atomica.
 */
export async function incrementUsage(userId: string, feature: UsageFeature) {
  const period = periodOf(feature);
  const now = new Date();
  const row = await readCounter(userId, feature, period);
  const current = currentCount(row, period, now);
  // Periodo nuovo: si riparte da 1 e resetAt segna quando e' iniziato il conteggio.
  const count = current + 1;
  const resetAt = current === 0 || !row ? now.toISOString() : row.resetAt;
  const { error } = await supabase
    .from("usage_counters")
    .upsert({ userId, feature, period, count, resetAt }, { onConflict: "userId,feature,period" });
  if (error) console.error("incrementUsage fallito:", error.message);
}

export interface PlanLimitCheck {
  allowed: boolean;
  remaining: number;
  limit: number;
  plan: string;
  feature: UsageFeature;
}

/** Legge il piano dell'account e verifica il limite mensile della feature. */
export async function checkPlanLimit(userId: string, feature: UsageFeature): Promise<PlanLimitCheck> {
  let plan = "free";
  try {
    const info = await getCreditsInfo(userId);
    plan = info.plan || "free";
  } catch {
    // piano sconosciuto: si applicano i limiti free
  }
  const check = await checkUsage(userId, feature, plan);
  return { ...check, plan, feature };
}

/** Risposta 402 standard quando il piano ha esaurito la quota mensile. */
export function planLimitResponse(check: PlanLimitCheck): NextResponse {
  const periodLabel = periodOf(check.feature) === "daily" ? "giornalieri" : "mensili";
  return NextResponse.json(
    {
      error: `Hai raggiunto il limite ${periodLabel} di questa funzione per il piano ${check.plan} (${check.limit}/${periodOf(check.feature) === "daily" ? "giorno" : "mese"}). Passa a un piano superiore o attendi il rinnovo.`,
      upgradeRequired: true,
      remaining: 0,
      limit: check.limit,
      plan: check.plan,
    },
    { status: 402 }
  );
}
