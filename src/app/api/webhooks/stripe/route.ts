import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { STRIPE, CREDITS_PER_PLAN, CREDITS_PER_PACK } from "@/lib/stripe";
import { changeCredits } from "@/lib/credits";
import { supabase } from "@/lib/supabase/client";

interface Grant {
  /** Sessione o fattura Stripe: identifica il pagamento. */
  key: string;
  userId: string;
  plan: string;
  credits: number;
  amount: number | null;
  currency: string | null;
  /** Campi dell'utente da aggiornare insieme ai crediti. */
  user?: Record<string, unknown>;
}

/**
 * Registra il pagamento e accredita, una volta sola anche se Stripe rimanda
 * l'evento. Se l'accredito fallisce toglie la registrazione e lancia: la
 * risposta 500 fa riprovare Stripe invece di perdere l'acquisto.
 */
async function grantPurchase({ key, userId, plan, credits, amount, currency, user }: Grant) {
  const { data: seen, error: seenError } = await supabase
    .from("payments")
    .select("id")
    .eq("stripeSessionId", key)
    .eq("status", "completed")
    .limit(1);
  if (seenError) throw seenError;
  if (seen.length > 0) return;

  const { data: payment, error } = await supabase
    .from("payments")
    .insert({ userId, plan, amount, currency, stripeSessionId: key, status: "completed", createdAt: new Date() })
    .select("id")
    .single();
  if (error?.code === "23505") return; // consegna simultanea dello stesso evento
  if (error) throw error;

  try {
    await changeCredits(userId, credits, user);
  } catch (grantError) {
    await supabase.from("payments").delete().eq("id", payment.id);
    throw grantError;
  }
}

function creditsFor(plan: string, interval?: string): number {
  if (plan in CREDITS_PER_PACK) return CREDITS_PER_PACK[plan];
  return (CREDITS_PER_PLAN[plan] ?? 0) * (interval === "year" ? 12 : 1);
}

async function handleEvent(event: Stripe.Event) {
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      const { userId, plan, interval } = session.metadata ?? {};
      if (!userId || !plan || session.payment_status === "unpaid") break;

      await grantPurchase({
        key: session.id,
        userId,
        plan,
        credits: creditsFor(plan, interval),
        amount: session.amount_total,
        currency: session.currency,
        // La ricarica singola non ha un cliente Stripe: non deve cancellare quello dell'abbonamento.
        user: plan in CREDITS_PER_PLAN ? { plan, stripe_customer_id: session.customer } : undefined,
      });
      break;
    }

    case "invoice.paid": {
      // La prima fattura e' gia' gestita da checkout.session.completed.
      const invoice = event.data.object;
      if (invoice.billing_reason !== "subscription_cycle") break;

      const metadata = invoice.parent?.subscription_details?.metadata ?? {};
      let { userId, plan } = metadata;
      if (!userId || !plan) {
        // Abbonamenti nati prima dei metadata: si risale all'utente dal cliente Stripe.
        const { data, error } = await supabase
          .from("users")
          .select("id, plan")
          .eq("stripe_customer_id", invoice.customer)
          .limit(1);
        if (error) throw error;
        if (!data[0]?.plan) {
          console.error("Rinnovo senza utente riconoscibile:", invoice.id);
          break;
        }
        userId = String(data[0].id);
        plan = String(data[0].plan);
      }

      await grantPurchase({
        key: invoice.id!,
        userId,
        plan,
        credits: creditsFor(plan, metadata.interval),
        amount: invoice.amount_paid,
        currency: invoice.currency,
      });
      break;
    }

    case "customer.subscription.deleted": {
      // Disdetta abbonamento: riporta l'utente al piano free.
      const { error } = await supabase
        .from("users")
        .update({ plan: null })
        .eq("stripe_customer_id", event.data.object.customer);
      if (error) throw error;
      break;
    }
  }
}

export async function POST(request: Request) {
  const body = await request.text();

  let event: Stripe.Event;
  try {
    event = STRIPE.webhooks.constructEvent(
      body,
      request.headers.get("stripe-signature") || "",
      process.env.STRIPE_WEBHOOK_SECRET || ""
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", (err as Error).message);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    await handleEvent(event);
  } catch (error) {
    console.error("Evento Stripe non elaborato:", event.id, event.type, error);
    return NextResponse.json({ error: "Evento non elaborato" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
