import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { getRequestUser } from "@/lib/apiAuth";
import { translateCVWithAI } from "@/lib/ai";
import { consumeCredit, refundCredit } from "@/lib/credits";
import { CV_LANGUAGES, pickEditable, toCvDoc } from "@/lib/cvDoc";
import { writeWithColumnFallback } from "@/lib/cvImport";
import { applyTranslation, translatableContent } from "@/lib/cvTranslate";

/** Crea una copia tradotta del CV. Body: { language }. 1 credito, rimborsato se la traduzione fallisce. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = getRequestUser(request);
  if (!user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });

  const { language } = (await request.json().catch(() => ({}))) as { language?: unknown };
  if (typeof language !== "string" || !CV_LANGUAGES[language]) {
    return NextResponse.json({ error: "Lingua non supportata" }, { status: 400 });
  }

  const { id } = await params;
  const { data: cv } = await supabase.from("cvs").select("*").eq("id", id).single();
  if (!cv) return NextResponse.json({ error: "CV non trovato" }, { status: 404 });
  if ((cv as { userId?: string }).userId !== user.id) {
    return NextResponse.json({ error: "Non autorizzato" }, { status: 403 });
  }

  const doc = toCvDoc(cv);
  if (doc.language === language) {
    return NextResponse.json({ error: "Il CV è già in questa lingua" }, { status: 400 });
  }

  const credit = await consumeCredit(user.id);
  if (!credit.ok) return NextResponse.json({ error: "Crediti esauriti" }, { status: 402 });

  const raw = await translateCVWithAI(translatableContent(doc), CV_LANGUAGES[language].label);
  const translated = raw && applyTranslation(doc, raw, language);
  if (!translated) {
    await refundCredit(user.id);
    return NextResponse.json({ error: "Traduzione non riuscita, credito restituito. Riprova." }, { status: 502 });
  }

  const now = new Date();
  const {
    result: { data, error },
  } = await writeWithColumnFallback(
    { ...pickEditable(translated), userId: user.id, status: "draft", createdAt: now, updatedAt: now },
    (payload) => supabase.from("cvs").insert(payload).select("id").single()
  );
  if (error || !data) {
    await refundCredit(user.id);
    console.error("Salvataggio CV tradotto fallito:", error?.message);
    return NextResponse.json({ error: "Salvataggio non riuscito, credito restituito." }, { status: 500 });
  }
  return NextResponse.json({ id: (data as { id: string }).id });
}
