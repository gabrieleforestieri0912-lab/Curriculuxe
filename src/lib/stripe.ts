import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "dummy", {
  apiVersion: "2026-03-25.dahlia",
});

export const STRIPE = stripe;
export const PRICES: Record<string, number> = {
  credits10: 999,
  starter: 499,
  pro: 699,
  enterprise: 999,
};

/** Prezzi annuali (in centesimi) per i piani in abbonamento. */
export const YEARLY_PRICES: Record<string, number> = {
  starter: 399,
  pro: 499,
  enterprise: 699,
};

/** Crediti AI erogati al mese per ogni piano in abbonamento (l'annuale ne riceve 12 mesi insieme). */
export const CREDITS_PER_PLAN: Record<string, number> = {
  starter: 50,
  pro: 500,
  enterprise: 2000,
};

/** Crediti AI inclusi in un pagamento one-time. */
export const CREDITS_PER_PACK: Record<string, number> = {
  credits10: 10,
};

export async function createCheckoutSession(amount: number, userId: string, userEmail: string, plan: string) {
  try {
    if (!process.env.NEXT_PUBLIC_URL) {
      throw new Error("NEXT_PUBLIC_URL is not defined");
    }
    
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: {
              name: plan === "enterprise" ? "Curriculuxe Enterprise" : plan === "credits10" ? "Ricarica 10 Crediti AI" : "Curriculuxe Pro",
              description: plan === "credits10" ? "Crediti per analisi AI complete e generazione di cover letter" : "Accesso Premium a Curriculuxe",
            },
            unit_amount: amount,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: plan === "credits10" ? `${process.env.NEXT_PUBLIC_URL}/dashboard?checkout_success=true` : `${process.env.NEXT_PUBLIC_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: plan === "credits10" ? `${process.env.NEXT_PUBLIC_URL}/dashboard` : `${process.env.NEXT_PUBLIC_URL}/#pricing`,
      customer_email: userEmail,
      metadata: {
        userId: String(userId),
        plan,
      },
    });
    
    return session;
  } catch (error: any) {
    console.error("Stripe Checkout Session error:", error.message, error.type, error.statusCode);
    throw error;
  }
}

/**
 * Crea una sessione Checkout in abbonamento ricorrente (es. piano Starter
 * con crediti AI che si rinnovano ogni mese/anno).
 */
export async function createSubscriptionCheckout(
  amount: number,
  userId: string,
  userEmail: string,
  plan: string,
  interval: "month" | "year"
) {
  try {
    if (!process.env.NEXT_PUBLIC_URL) {
      throw new Error("NEXT_PUBLIC_URL is not defined");
    }

    const credits = CREDITS_PER_PLAN[plan] ?? 50;
    const planLabel =
      plan === "enterprise" ? "Enterprise" : plan === "pro" ? "Pro" : "Starter";

    // Copiati sull'abbonamento: le fatture di rinnovo li riportano al webhook.
    const metadata = { userId: String(userId), plan, interval };

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "subscription",
      subscription_data: { metadata },
      line_items: [
        {
          price_data: {
            currency: "eur",
            recurring: { interval },
            product_data: {
              name: `Curriculuxe ${planLabel}`,
              description: interval === "year"
                ? `${credits} crediti AI al mese, ${credits * 12} accreditati subito per tutto l'anno`
                : `${credits} crediti AI al mese - si rinnovano automaticamente`,
            },
            unit_amount: amount,
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXT_PUBLIC_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_URL}/#pricing`,
      customer_email: userEmail,
      metadata,
    });

    return session;
  } catch (error: any) {
    console.error("Stripe Subscription Checkout error:", error.message, error.type, error.statusCode);
    throw error;
  }
}
