import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { getCreditsInfo } from "@/lib/credits";

export type UsageFeature = "tailoring" | "cover_letter" | "review" | "atlas_turn" | "behavioral" | "system_design" | "negotiation";
export type UsagePeriod = "daily" | "monthly";

// Limiti mensili (atlas_turn: giornalieri) per piano. Il piano free è
// volutamente stretto: pochi utilizzi di assaggio, poi upgrade o ricarica.
export const LIMITS: Record<string, Record<UsageFeature, number>> = {
  free: { tailoring: 2, cover_letter: 1, review: 3, atlas_turn: 0, behavioral: 0, system_design: 0, negotiation: 1 },
  starter: { tailoring: 30, cover_letter: 30, review: 25, atlas_turn: 50, behavioral: 50, system_design: 8, negotiation: 10 },
  pro: { tailoring: 150, cover_letter: 150, review: 100, atlas_turn: 200, behavioral: 200, system_design: 30, negotiation: 50 },
  enterprise: { tailoring: 500, cover_letter: 500, review: 300, atlas_turn: 500, behavioral: 500, system_design: 100, negotiation: 200 },
};

function periodOf(feature: UsageFeature): UsagePeriod {
  return feature === "atlas_turn" ? "daily" : "monthly";
}

/** Un contatore vale solo nel mese (o giorno) UTC in cui e' stato scritto. */
export function isCurrentPeriod(resetAt: string | null | undefined, period: UsagePeriod, now = new Date()): boolean {
  if (!resetAt) return false;
  const length = period === "daily" ? 10 : 7;
  return new Date(resetAt).toISOString().slice(0, length) === now.toISOString().slice(0, length);
}

async function currentCount(userId: string, feature: UsageFeature): Promise<number> {
  const period = periodOf(feature);
  const { data, error } = await supabase
    .from("usage_counters")
    .select("count, resetAt")
    .eq("userId", userId)
    .eq("feature", feature)
    .eq("period", period)
    .maybeSingle();
  if (error) throw error;
  return data && isCurrentPeriod(data.resetAt, period) ? data.count ?? 0 : 0;
}

export async function checkUsage(userId: string, feature: UsageFeature, plan: string): Promise<{ allowed: boolean; remaining: number; limit: number }> {
  const limit = LIMITS[plan]?.[feature] ?? LIMITS.free[feature] ?? 0;
  if (limit === 0) return { allowed: false, remaining: 0, limit };

  try {
    const count = await currentCount(userId, feature);
    return { allowed: count < limit, remaining: Math.max(0, limit - count), limit };
  } catch (error) {
    console.error("Lettura limiti non riuscita:", error);
    return { allowed: true, remaining: limit, limit };
  }
}

/**
 * Prima chiamava una RPC `increment_usage` che non esiste in nessuna
 * migrazione: supabase.rpc non lancia eccezioni, quindi i contatori non
 * salivano mai e i limiti dei piani non erano mai applicati.
 */
export async function incrementUsage(userId: string, feature: UsageFeature) {
  try {
    // shortcut: lettura e scrittura separate, due richieste simultanee contano 1; passare a una funzione SQL se i limiti diventano critici.
    const count = (await currentCount(userId, feature)) + 1;
    const { error } = await supabase
      .from("usage_counters")
      .upsert(
        { userId, feature, period: periodOf(feature), count, resetAt: new Date().toISOString() },
        { onConflict: "userId,feature,period" }
      );
    if (error) throw error;
  } catch (error) {
    console.error("Aggiornamento limiti non riuscito:", error);
  }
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
