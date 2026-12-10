import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { getRequestUser } from "@/lib/apiAuth";
import { isValidPhoto, pickEditable } from "@/lib/cvDoc";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = getRequestUser(request);
    if (!user) {
      return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const { id: cvId } = await params;

    const { data: cv, error } = await supabase
      .from("cvs")
      .select("*")
      .eq("id", cvId)
      .single();

    if (error || !cv) {
      return NextResponse.json(
        { error: "CV non trovato" },
        { status: 404 }
      );
    }

    if ((cv as { userId?: string }).userId !== user.id) {
      return NextResponse.json(
        { error: "Non autorizzato" },
        { status: 403 }
      );
    }

    return NextResponse.json(cv);
  } catch (error) {
    console.error("Error fetching CV:", error);
    return NextResponse.json(
      { error: "Errore durante il recupero del CV" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = getRequestUser(request);
    if (!user) {
      return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const { id: cvId } = await params;

    const { data: existing } = await supabase
      .from("cvs")
      .select("id, userId")
      .eq("id", cvId)
      .single();

    if (!existing) {
      return NextResponse.json(
        { error: "CV non trovato" },
        { status: 404 }
      );
    }

    if ((existing as { userId?: string }).userId !== user.id) {
      return NextResponse.json(
        { error: "Non autorizzato" },
        { status: 403 }
      );
    }

    // Solo campi di contenuto: prima si potevano scrivere score, userId, ecc.
    const updates = pickEditable(await request.json());
    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "Nessun campo da aggiornare" }, { status: 400 });
    }
    const photo = (updates.personalInfo as Record<string, unknown> | undefined)?.photo;
    if (photo && !isValidPhoto(photo)) {
      return NextResponse.json({ error: "Foto non valida: usa JPG, PNG o WebP sotto i 300 KB" }, { status: 400 });
    }

    const payload: Record<string, unknown> = { ...updates, updatedAt: new Date() };
    const save = () => supabase.from("cvs").update(payload).eq("id", cvId);
    let { error } = await save();
    // Migrazione non ancora eseguita: si salva il resto senza le colonne nuove.
    const skipped: string[] = [];
    while (error && skipped.length < 3) {
      const column = /Could not find the '([^']+)' column/.exec(error.message || "")?.[1];
      if (!column || !(column in payload)) break;
      delete payload[column];
      skipped.push(column);
      ({ error } = await save());
    }
    if (skipped.length) console.warn("Colonne cvs mancanti (eseguire supabase-migration-cv-builder.sql):", skipped);

    if (error) throw error;

    return NextResponse.json({ success: true, ...(skipped.length ? { skipped } : {}) });
  } catch (error) {
    console.error("Error updating CV:", error);
    return NextResponse.json(
      { error: "Errore durante l'aggiornamento del CV" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = getRequestUser(request);
    if (!user) {
      return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
    }

    const { id: cvId } = await params;

    const { data: existing } = await supabase
      .from("cvs")
      .select("id, userId")
      .eq("id", cvId)
      .single();

    if (!existing) {
      return NextResponse.json(
        { error: "CV non trovato" },
        { status: 404 }
      );
    }

    if ((existing as { userId?: string }).userId !== user.id) {
      return NextResponse.json(
        { error: "Non autorizzato" },
        { status: 403 }
      );
    }

    const { error } = await supabase
      .from("cvs")
      .delete()
      .eq("id", cvId);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting CV:", error);
    return NextResponse.json(
      { error: "Errore durante l'eliminazione del CV" },
      { status: 500 }
    );
  }
}
