import { NextRequest, NextResponse } from "next/server";
import { verifyUserToken } from "@/lib/auth";
import { supabase } from "@/lib/supabase/client";
import { Resend } from "resend";

const SUPPORT_EMAIL = "gabriele.forestieri0912@gmail.com";

// Lazy: se RESEND_API_KEY non è configurata non blocchiamo il modulo
// (evita errori in fase di build/collecting page data su Vercel).
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

async function sendFeedbackEmail(feedback: { userEmail: string; type: string; userName: string; message: string }) {
  if (!resend) return;
  try {
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM || "onboarding@resend.dev",
      to: SUPPORT_EMAIL,
      subject: `[Curriculuxe Feedback] ${feedback.type} - ${feedback.userName}`,
      // Testo semplice: il messaggio arriva dall'utente e non deve diventare HTML.
      text: `Da: ${feedback.userName} (${feedback.userEmail})\nTipo: ${feedback.type}\n\n${feedback.message}`,
    });
    if (error) throw error;
  } catch (err) {
    console.error("Failed to send feedback email:", err);
  }
}

export async function POST(request: NextRequest) {
  try {
    const userCookie = request.cookies.get("user");
    if (!userCookie || !userCookie.value) {
      return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
    }
    const user = verifyUserToken(userCookie.value);
    if (!user) {
      return NextResponse.json({ error: "Token non valido" }, { status: 401 });
    }

    const { type, message } = await request.json() as { type: string; message: string };

    if (!type || !message) {
      return NextResponse.json({ error: "Dati incompleti" }, { status: 400 });
    }

    const { error: dbError } = await supabase
      .from("feedbacks")
      .insert({
        userId: user.id as string,
        userEmail: user.email as string,
        userName: user.name as string,
        type,
        message,
        createdAt: new Date(),
      });

    if (dbError) throw dbError;

    await sendFeedbackEmail({ type, message, userName: user.name as string, userEmail: user.email as string });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Feedback error:", error);
    return NextResponse.json(
      { error: "Errore durante il salvataggio del feedback" },
      { status: 500 }
    );
  }
}
