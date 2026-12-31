import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { getRequestUser } from "@/lib/apiAuth";
import { STRIPE } from "@/lib/stripe";

/** Apre il portale clienti Stripe: cambio piano, disdetta, metodo di pagamento, fatture. */
export async function POST(request: NextRequest) {
  const user = getRequestUser(request);
  if (!user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });

  const { data: account } = await supabase.from("users").select("stripe_customer_id").eq("id", user.id).maybeSingle();
  if (!account?.stripe_customer_id) {
    return NextResponse.json({ error: "Nessun abbonamento o pagamento collegato all'account" }, { status: 404 });
  }

  try {
    const session = await STRIPE.billingPortal.sessions.create({
      customer: account.stripe_customer_id,
      return_url: `${process.env.NEXT_PUBLIC_URL || request.nextUrl.origin}/dashboard/settings`,
    });
    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Portale Stripe non disponibile:", error);
    return NextResponse.json({ error: "Portale di fatturazione non disponibile. Riprova tra poco." }, { status: 502 });
  }
}
