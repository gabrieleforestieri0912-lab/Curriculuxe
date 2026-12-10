import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { STRIPE, CREDITS_PER_PLAN, CREDITS_PER_PACK } from "@/lib/stripe";
import { supabase } from "@/lib/supabase/client";

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(request: Request) {
  const body = await request.text();
  const headersList = await headers();
  const signature = headersList.get("stripe-signature");

  let event: { type: string; data: { object: Record<string, unknown> } };

  try {
    event = STRIPE.webhooks.constructEvent(body, signature || "", endpointSecret) as unknown as { type: string; data: { object: Record<string, unknown> } };
  } catch (err) {
    console.error("Webhook signature verification failed:", (err as Error).message);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Record<string, unknown>;
      const metadata = session.metadata as Record<string, unknown> | undefined;
      const userId = metadata?.userId as string | undefined;
      const plan = metadata?.plan as string | undefined;

      // Idempotenza: Stripe ritenta i webhook; una sessione gia' registrata
      // non deve accreditare i crediti una seconda volta.
      const { data: already } = await supabase
        .from("payments")
        .select("id")
        .eq("stripeSessionId", session.id as string)
        .eq("status", "completed")
        .limit(1);
      if (already?.length) break;

      if (userId) {
        // Solo colonne esistenti: prima scriveva `paidPlan_<piano>`/`paidAt_<piano>`,
        // assenti nello schema, e PostgREST rifiutava l'intero update
        // (niente piano, niente crediti dopo il pagamento).
        const updateData: Record<string, unknown> = {};
        // Un acquisto one-time senza customer non deve cancellare l'id
        // dell'abbonamento (servirebbe ai rinnovi e alla disdetta).
        if (session.customer) updateData.stripe_customer_id = session.customer;

        const extraCredits =
          plan === "pro" || plan === "enterprise" || plan === "starter"
            ? CREDITS_PER_PLAN[plan] ?? 0
            : plan === "credits10"
              ? CREDITS_PER_PACK[plan] ?? 10
              : 0;
        if (plan === "pro" || plan === "enterprise" || plan === "starter") updateData.plan = plan;

        const { data: currentUser } = await supabase
          .from("users")
          .select("credits")
          .eq("id", userId)
          .single();
        updateData.credits = ((currentUser as { credits?: number } | null)?.credits || 0) + extraCredits;

        const { error: updateError } = await supabase
          .from("users")
          .update(updateData)
          .eq("id", userId);
        if (updateError) {
          // 500 = Stripe ritenta: meglio che perdere un pagamento in silenzio.
          console.error("Webhook: aggiornamento utente fallito:", updateError.message);
          return NextResponse.json({ error: "User update failed" }, { status: 500 });
        }
      }

      await supabase
        .from("payments")
        .insert({
          userId,
          plan,
          amount: session.amount_total,
          currency: session.currency,
          stripeSessionId: session.id,
          status: "completed",
          createdAt: new Date(),
        });
      break;
    }

    case "checkout.session.expired": {
      const session = event.data.object as Record<string, unknown>;
      await supabase
        .from("payments")
        .insert({
          stripeSessionId: session.id,
          status: "expired",
          createdAt: new Date(),
        });
      break;
    }

    case "payment_intent.succeeded": {
      const paymentIntent = event.data.object as Record<string, unknown>;
      await supabase
        .from("payments")
        .update({ status: "succeeded" })
        .eq("paymentIntentId", paymentIntent.id);
      break;
    }

    case "payment_intent.payment_failed": {
      const paymentIntent = event.data.object as Record<string, unknown>;
      await supabase
        .from("payments")
        .insert({
          paymentIntentId: paymentIntent.id,
          status: "failed",
          error: (paymentIntent.last_payment_error as Record<string, string>)?.message,
          createdAt: new Date(),
        });
      break;
    }

    case "invoice.paid": {
      // Rinnovo abbonamento: accredita i crediti mensili del piano.
      const invoice = event.data.object as Record<string, unknown>;
      // La prima fattura (subscription_create) è già gestita da checkout.session.completed.
      if (invoice.billing_reason === "subscription_create") {
        break;
      }

      const customer = invoice.customer as string | undefined;
      const { data: subscriber } = await supabase
        .from("users")
        .select("id, plan, credits")
        .eq("stripe_customer_id", customer)
        .single();

      if (subscriber) {
        const plan = (subscriber as Record<string, unknown>).plan as string | undefined;
        const monthlyCredits = CREDITS_PER_PLAN[plan as string] ?? 0;

        if (monthlyCredits > 0) {
          await supabase
            .from("users")
            .update({ credits: ((subscriber as Record<string, unknown>).credits as number || 0) + monthlyCredits })
            .eq("id", (subscriber as Record<string, unknown>).id);
        }
      }
      break;
    }

    case "customer.subscription.deleted": {
      // Disdetta abbonamento: riporta l'utente al piano free.
      const subscription = event.data.object as Record<string, unknown>;
      const customer = subscription.customer as string | undefined;

      await supabase
        .from("users")
        .update({ plan: null })
        .eq("stripe_customer_id", customer);
      break;
    }
  }

  return NextResponse.json({ received: true });
}
