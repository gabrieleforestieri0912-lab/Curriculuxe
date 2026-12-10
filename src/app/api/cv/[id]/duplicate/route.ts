import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { getRequestUser } from "@/lib/apiAuth";
import { pickEditable } from "@/lib/cvDoc";

/** Copia del CV (solo contenuto): base per una nuova candidatura. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = getRequestUser(request);
  if (!user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });

  const { id } = await params;
  const { data: cv } = await supabase.from("cvs").select("*").eq("id", id).single();
  if (!cv) return NextResponse.json({ error: "CV non trovato" }, { status: 404 });
  if ((cv as { userId?: string }).userId !== user.id) {
    return NextResponse.json({ error: "Non autorizzato" }, { status: 403 });
  }

  const now = new Date();
  const { data, error } = await supabase
    .from("cvs")
    .insert({ ...pickEditable(cv), userId: user.id, status: "draft", createdAt: now, updatedAt: now })
    .select()
    .single();

  if (error || !data) {
    console.error("Duplicazione CV fallita:", error?.message);
    return NextResponse.json({ error: "Duplicazione non riuscita" }, { status: 500 });
  }
  return NextResponse.json(data);
}
