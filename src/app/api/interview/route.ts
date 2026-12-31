import { NextRequest, NextResponse } from "next/server";
import { getInterviewFeedback } from "@/lib/ai";
import { getRequestUser } from "@/lib/apiAuth";
import { consumeCredit, refundCredit } from "@/lib/credits";
import { checkPlanLimit, incrementUsage, planLimitResponse } from "@/lib/usage";

export async function POST(request: NextRequest) {
  try {
    // Richiede autenticazione: l'AI non è disponibile per utenti anonimi.
    const user = getRequestUser(request);
    if (!user) {
      return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const { question, answer, role, lang } = await request.json() as {
      question: string;
      answer: string;
      role: string;
      lang?: string;
    };

    if (!question || !answer || !role) {
      return NextResponse.json(
        { error: "Domanda, risposta e ruolo sono richiesti" },
        { status: 400 }
      );
    }

    // Il feedback colloquio consuma 1 credito e conta nella quota mensile piano.
    const limit = await checkPlanLimit(user.id, "behavioral");
    if (!limit.allowed) return planLimitResponse(limit);

    const credit = await consumeCredit(user.id);
    if (!credit.ok) {
      return NextResponse.json(
        { error: "Crediti insufficienti. Sottoscrivi un piano o ricarica per usare l'AI." },
        { status: 402 }
      );
    }

    const feedback = await getInterviewFeedback(question, answer, role, lang);

    // Nessun voto inventato: senza AI si restituisce il credito e si dice che non ha risposto.
    if (!feedback) {
      await refundCredit(user.id);
      return NextResponse.json({ error: "AI non disponibile, riprova." }, { status: 502 });
    }

    await incrementUsage(user.id, "behavioral");
    return NextResponse.json(feedback);
  } catch (error) {
    console.error("Interview feedback error:", error);
    return NextResponse.json(
      { error: "Errore durante l'analisi della risposta" },
      { status: 500 }
    );
  }
}
