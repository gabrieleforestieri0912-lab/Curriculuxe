import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/client";
import { getRequestUser } from "@/lib/apiAuth";
import { pickEditable } from "@/lib/cvDoc";

const MAX_SNAPSHOTS = 30;

interface Snapshot {
  id: string;
  label: string;
  createdAt: string;
  data: Record<string, unknown>;
}

async function loadOwned(request: NextRequest, cvId: string) {
  const user = getRequestUser(request);
  if (!user) return { error: NextResponse.json({ error: "Non autorizzato" }, { status: 401 }) };
  const { data: cv, error } = await supabase.from("cvs").select("userId, snapshots").eq("id", cvId).single();
  if (error?.message?.includes("snapshots")) {
    console.error("Storico non attivo: esegui supabase-migration-cv-builder.sql");
    return { error: NextResponse.json({ error: "Storico non disponibile al momento" }, { status: 503 }) };
  }
  if (!cv) return { error: NextResponse.json({ error: "CV non trovato" }, { status: 404 }) };
  if ((cv as { userId?: string }).userId !== user.id) {
    return { error: NextResponse.json({ error: "Non autorizzato" }, { status: 403 }) };
  }
  return { snapshots: ((cv as { snapshots?: Snapshot[] }).snapshots || []) as Snapshot[] };
}

/** Elenco versioni salvate, dalla piu' recente. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await loadOwned(request, id);
  if (res.error) return res.error;
  return NextResponse.json({ snapshots: res.snapshots });
}

/** Salva una versione: body { label?, data } con i campi del CV. */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const res = await loadOwned(request, id);
  if (res.error) return res.error;

  const body = (await request.json().catch(() => ({}))) as { label?: unknown; data?: unknown };
  const data = pickEditable(body.data);
  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Dati mancanti" }, { status: 400 });
  }

  const snapshot: Snapshot = {
    id: crypto.randomUUID(),
    label: typeof body.label === "string" && body.label.trim() ? body.label.trim().slice(0, 80) : "Versione salvata",
    createdAt: new Date().toISOString(),
    data,
  };
  const snapshots = [snapshot, ...res.snapshots].slice(0, MAX_SNAPSHOTS);

  const { error } = await supabase.from("cvs").update({ snapshots }).eq("id", id);
  if (error) {
    console.error("Salvataggio versione fallito:", error.message);
    return NextResponse.json({ error: "Salvataggio versione non riuscito" }, { status: 500 });
  }
  return NextResponse.json({ snapshot });
}
