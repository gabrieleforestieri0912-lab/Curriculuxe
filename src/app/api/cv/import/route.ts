import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { getRequestUser } from "@/lib/apiAuth";
import { extractCVWithAI } from "@/lib/ai";
import { consumeCredit, getCreditsInfo, refundCredit } from "@/lib/credits";
import { normalizeText } from "@/lib/cvAnalysis";
import { pickEditable, toCvDoc } from "@/lib/cvDoc";
import { basicCvFromText, writeWithColumnFallback } from "@/lib/cvImport";
import { extractTextFromFile } from "@/lib/extractText";

export const runtime = "nodejs";

const MAX_BYTES = 4 * 1024 * 1024; // sotto il limite di 4,5 MB delle Vercel Functions

/**
 * Crea un CV da un file esistente (PDF, DOCX, TXT o export PDF di LinkedIn).
 * Con crediti: estrazione AI fedele (1 credito, rimborsato se fallisce).
 * Senza: parser per sezioni, gratuito.
 */
export async function POST(request: NextRequest) {
  const user = getRequestUser(request);
  if (!user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Carica un file" }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "File troppo grande (max 4 MB)" }, { status: 413 });

  const text = normalizeText(await extractTextFromFile(file).catch(() => ""));
  if (text.length < 80) {
    return NextResponse.json(
      { error: "Non riesco a leggere il testo del file. Se è un PDF scansionato, esportalo come DOCX o PDF testuale." },
      { status: 422 }
    );
  }

  let fields: Record<string, unknown> | null = null;
  let parsedWith: "ai" | "basic" = "basic";
  const { credits } = await getCreditsInfo(user.id);
  if (credits > 0 && (await consumeCredit(user.id)).ok) {
    fields = await extractCVWithAI(text);
    if (fields) parsedWith = "ai";
    else await refundCredit(user.id);
  }
  if (!fields) fields = basicCvFromText(text);

  // toCvDoc ripulisce l'output (tipi, foto, ordine sezioni) prima di salvarlo.
  const now = new Date();
  const {
    result: { data, error },
  } = await writeWithColumnFallback(
    { ...pickEditable(toCvDoc({ ...fields, template: "moderno", personalInfo: { ...(fields.personalInfo as object), photo: "" } })), userId: user.id, status: "draft", createdAt: now, updatedAt: now },
    (payload) => supabase.from("cvs").insert(payload).select("id").single()
  );

  if (error || !data) {
    console.error("Import CV fallito:", error?.message);
    return NextResponse.json({ error: "Import non riuscito" }, { status: 500 });
  }
  return NextResponse.json({ id: (data as { id: string }).id, parsedWith });
}
