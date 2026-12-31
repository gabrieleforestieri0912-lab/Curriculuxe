import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { getConnection, revokeKey } from "@/lib/agentcloud";
import { getRequestUser } from "@/lib/apiAuth";
import { STRIPE } from "@/lib/stripe";

/** Tabelle con dati personali legati a "userId". Quelle non ancora migrate vengono saltate. */
const USER_TABLES = [
  "cvs",
  "analyses",
  "feedbacks",
  "target_companies",
  "onboarding_profiles",
  "resource_progress",
  "usage_counters",
  "mock_sessions",
  "mcp_connections",
  "daily_digests",
] as const;

/** GDPR art. 20: tutti i dati dell'utente in un unico JSON. */
export async function GET(request: NextRequest) {
  const user = getRequestUser(request);
  if (!user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });

  const { data: account } = await supabase.from("users").select("*").eq("id", user.id).maybeSingle();
  if (!account) return NextResponse.json({ error: "Account non trovato" }, { status: 404 });
  delete account.password;

  const data: Record<string, unknown> = { account };
  for (const table of [...USER_TABLES, "payments"]) {
    const { data: rows, error } = await supabase.from(table).select("*").eq("userId", user.id);
    if (!error) data[table] = rows;
  }
  // Solo l'account collegato: la chiave non si esporta.
  const agentcloud = await getConnection(user.id);
  if (agentcloud) data.agentcloud = { email: agentcloud.email };

  return new NextResponse(JSON.stringify({ exportedAt: new Date().toISOString(), ...data }, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="curriculuxe-dati.json"',
      "Cache-Control": "no-store",
    },
  });
}

/** GDPR art. 17: cancella account e dati. Body: { confirm: <email dell'account> }. */
export async function DELETE(request: NextRequest) {
  const user = getRequestUser(request);
  if (!user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });

  const { data: account } = await supabase
    .from("users")
    .select("id, email, stripe_customer_id")
    .eq("id", user.id)
    .maybeSingle();
  if (!account) return NextResponse.json({ error: "Account non trovato" }, { status: 404 });

  const body = (await request.json().catch(() => ({}))) as { confirm?: unknown };
  const confirm = typeof body.confirm === "string" ? body.confirm.trim().toLowerCase() : "";
  if (!confirm || confirm !== String(account.email).toLowerCase()) {
    return NextResponse.json({ error: "Scrivi l'email del tuo account per confermare" }, { status: 400 });
  }

  // Prima Stripe: se fallisce non cancelliamo nulla, altrimenti l'abbonamento resterebbe attivo senza account.
  // Eliminare il customer annulla subito i suoi abbonamenti.
  if (account.stripe_customer_id && process.env.STRIPE_SECRET_KEY) {
    try {
      await STRIPE.customers.del(account.stripe_customer_id);
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code !== "resource_missing") {
        console.error("Cancellazione cliente Stripe fallita:", error);
        return NextResponse.json(
          { error: "Non riesco ad annullare l'abbonamento. Riprova tra poco." },
          { status: 502 }
        );
      }
    }
  }

  // La riga del collegamento sparisce con l'utente; la chiave va spenta anche su AgentCloud.
  const agentcloud = await getConnection(user.id);
  if (agentcloud && !(await revokeKey(agentcloud.key))) console.warn("Chiave AgentCloud non revocata alla cancellazione");

  for (const table of USER_TABLES) {
    const { error } = await supabase.from(table).delete().eq("userId", user.id);
    if (error) console.warn(`Cancellazione ${table} saltata:`, error.message);
  }
  // I pagamenti restano per obbligo fiscale, ma senza legame con la persona.
  await supabase.from("payments").update({ userId: null }).eq("userId", user.id);

  const { error } = await supabase.from("users").delete().eq("id", user.id);
  if (error) {
    console.error("Cancellazione utente fallita:", error.message);
    return NextResponse.json({ error: "Cancellazione non riuscita. Riprova o contattaci." }, { status: 500 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set("user", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
  });
  return response;
}
