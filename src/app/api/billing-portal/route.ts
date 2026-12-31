import { NextRequest, NextResponse } from "next/server";
import { getRequestUser } from "@/lib/apiAuth";
import { STRIPE } from "@/lib/stripe";
import { supabase } from "@/lib/supabase/client";

/** Apre il portale Stripe per disdire, cambiare carta e scaricare le fatture. */
export async function POST(request: NextRequest) {
  const user = getRequestUser(request);
  if (!user) {
    return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  }

  try {
    const { data, error } = await supabase.from("users").select("stripe_customer_id").eq("id", user.id).single();
    if (error) throw error;
    if (!data.stripe_customer_id) {
      return NextResponse.json({ error: "Nessun abbonamento attivo" }, { status: 404 });
    }

    const session = await STRIPE.billingPortal.sessions.create({
      customer: data.stripe_customer_id,
      return_url: `${process.env.NEXT_PUBLIC_URL}/dashboard/settings`,
    });
    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Portale Stripe non disponibile:", (error as Error).message);
    return NextResponse.json({ error: "Portale non disponibile" }, { status: 500 });
  }
}
