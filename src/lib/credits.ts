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
 * Consuma 1 credito AI per l'utente (tutti i piani sono a crediti).
 * Update condizionale sul valore letto (compare-and-set): due richieste
 * concorrenti non possono spendere lo stesso credito. Se un'altra richiesta
 * ha cambiato il saldo nel frattempo, si rilegge e si riprova.
 */
export async function consumeCredit(userId: string) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const info = await getCreditsInfo(userId);
    if (info.credits <= 0) return { ok: false, credits: 0 };

    const { data } = await supabase
      .from("users")
      .update({ credits: info.credits - 1 })
      .eq("id", userId)
      .eq("credits", info.credits)
      .select("credits");

    const row = (data as { credits: number }[] | null)?.[0];
    if (row) return { ok: true, credits: row.credits };
  }
  return { ok: false, credits: 0 };
}

/** Restituisce il credito quando la chiamata AI pagata fallisce. */
export async function refundCredit(userId: string) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const info = await getCreditsInfo(userId);
    const { data } = await supabase
      .from("users")
      .update({ credits: info.credits + 1 })
      .eq("id", userId)
      .eq("credits", info.credits)
      .select("credits");
    if ((data as unknown[] | null)?.length) return;
  }
}
