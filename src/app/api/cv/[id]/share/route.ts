import { randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { getRequestUser } from "@/lib/apiAuth";

/**
 * Attiva/disattiva il link pubblico del CV.
 * Body: { isPublic: boolean, regenerate?: boolean } — regenerate crea un
 * nuovo link e rende inutilizzabile quello vecchio.
 */
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = getRequestUser(request);
  if (!user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });

  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as { isPublic?: unknown; regenerate?: unknown };
  if (typeof body.isPublic !== "boolean") {
    return NextResponse.json({ error: "isPublic deve essere true o false" }, { status: 400 });
  }

  const { data: cv, error: readError } = await supabase.from("cvs").select("userId, publicSlug").eq("id", id).single();
  if (readError?.message?.includes("publicSlug")) {
    console.error("Condivisione non attiva: esegui supabase-migration-cv-builder.sql");
    return NextResponse.json({ error: "Condivisione non disponibile al momento" }, { status: 503 });
  }
  if (!cv) return NextResponse.json({ error: "CV non trovato" }, { status: 404 });
  if ((cv as { userId?: string }).userId !== user.id) {
    return NextResponse.json({ error: "Non autorizzato" }, { status: 403 });
  }

  const current = (cv as { publicSlug?: string | null }).publicSlug;
  // 12 byte casuali = 16 caratteri base64url: non enumerabile.
  const publicSlug = !current || body.regenerate === true ? randomBytes(12).toString("base64url") : current;

  const { error } = await supabase.from("cvs").update({ isPublic: body.isPublic, publicSlug }).eq("id", id);
  if (error) {
    console.error("Aggiornamento condivisione fallito:", error.message);
    return NextResponse.json({ error: "Aggiornamento non riuscito" }, { status: 500 });
  }
  return NextResponse.json({ isPublic: body.isPublic, publicSlug });
}
