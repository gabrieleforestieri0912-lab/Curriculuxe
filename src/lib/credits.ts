import { supabase } from "@/lib/supabase/client";

/** Crediti AI gratuiti assegnati alla registrazione di un nuovo utente. */
export const SIGNUP_CREDITS = 3;

export async function getCreditsInfo(userId: string) {
  const { data } = await supabase
    .from("users")
    .select("credits, plan")
    .eq("id", userId)
    .single();

  const row = data as { credits?: number; plan?: string | null } | null;

  return {
    credits: row?.credits ?? 0,
    plan: row?.plan ?? null,
  };
}

/**
 * Somma `delta` ai crediti (piu' eventuali altri campi) solo se nel frattempo
 * nessun altro li ha cambiati; altrimenti rilegge e riprova. Restituisce il
 * nuovo saldo, oppure null se diventerebbe negativo. Lancia se il DB fallisce.
 */
export async function changeCredits(
  userId: string,
  delta: number,
  extra: Record<string, unknown> = {}
): Promise<number | null> {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const { data: row, error } = await supabase.from("users").select("credits").eq("id", userId).single();
    if (error) throw error;

    const current = (row as { credits: number | null }).credits;
    const next = (current ?? 0) + delta;
    if (next < 0) return null;

    const update = supabase.from("users").update({ ...extra, credits: next }).eq("id", userId);
    const { data, error: updateError } = await (
      current === null ? update.is("credits", null) : update.eq("credits", current)
    ).select("id");
    if (updateError) throw updateError;
    if (data?.length) return next;
  }
  throw new Error("Saldo crediti conteso: aggiornamento non riuscito");
}

/** Consuma 1 credito AI (tutti i piani sono a crediti). ok = false se esauriti. */
export async function consumeCredit(userId: string) {
  const credits = await changeCredits(userId, -1);
  return { ok: credits !== null, credits: credits ?? 0 };
}

/** Restituisce il credito quando l'AI non ha prodotto nulla. */
export async function refundCredit(userId: string) {
  try {
    await changeCredits(userId, 1);
  } catch (error) {
    console.error("Rimborso credito non riuscito:", error);
  }
}
