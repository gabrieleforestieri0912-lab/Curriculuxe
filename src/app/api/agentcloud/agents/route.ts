import { NextRequest, NextResponse } from "next/server";
import { getRequestUser } from "@/lib/apiAuth";
import {
  deleteConnection,
  getConnection,
  listAgents,
  runAgent,
  MAX_INSTRUCTION_CHARS,
  type AgentCloudFailure,
} from "@/lib/agentcloud";
import { pseudonymize } from "@/lib/aiPrivacy";
import { toCvDoc } from "@/lib/cvDoc";
import { translatableContent } from "@/lib/cvTranslate";
import { checkRateLimit } from "@/lib/rateLimit";
import { supabase } from "@/lib/supabase/client";

// Un agente può lavorare qualche minuto prima di rispondere.
export const maxDuration = 300;

const langOf = (request: NextRequest) => (request.cookies.get("curriculuxe-lang")?.value === "en" ? "en" : "it");
const tr = (request: NextRequest, it: string, en: string) => (langOf(request) === "en" ? en : it);

const notConnected = (request: NextRequest) =>
  NextResponse.json(
    { connected: false, error: tr(request, "Collega AgentCloud per usare gli agenti.", "Link AgentCloud to use its agents.") },
    { status: 409 }
  );

async function failure(userId: string, result: AgentCloudFailure) {
  if (result.status !== 401) return NextResponse.json({ error: result.message }, { status: 502 });
  // Chiave revocata da AgentCloud: il collegamento non esiste più.
  await deleteConnection(userId);
  return NextResponse.json({ connected: false, error: result.message }, { status: 409 });
}

export async function GET(request: NextRequest) {
  const user = getRequestUser(request);
  if (!user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });
  const connection = await getConnection(user.id);
  if (!connection) return notConnected(request);
  const result = await listAgents(connection.key, langOf(request));
  if (result.ok === false) return failure(user.id, result);
  return NextResponse.json({ agents: result.data });
}

/** `{ agent, instruction, cvId }` → `{ reply }`. Consuma i crediti di AgentCloud, non quelli di Curriculuxe. */
export async function POST(request: NextRequest) {
  const user = getRequestUser(request);
  if (!user) return NextResponse.json({ error: "Non autorizzato" }, { status: 401 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  const agent = text(body?.agent);
  const instruction = text(body?.instruction);
  const cvId = text(body?.cvId);
  if (!agent || !cvId || !instruction || instruction.length > MAX_INSTRUCTION_CHARS) {
    return NextResponse.json(
      { error: tr(request, "Scegli un agente e scrivi cosa deve fare.", "Pick an agent and write what it should do.") },
      { status: 400 }
    );
  }
  if (!(await checkRateLimit(`agentcloud:${user.id}`, 10, 60_000)).allowed) {
    return NextResponse.json(
      { error: tr(request, "Troppe richieste: riprova tra un minuto.", "Too many requests: try again in a minute.") },
      { status: 429 }
    );
  }

  const connection = await getConnection(user.id);
  if (!connection) return notConnected(request);

  const { data: cv } = await supabase.from("cvs").select("*").eq("id", cvId).eq("userId", user.id).maybeSingle();
  if (!cv) return NextResponse.json({ error: tr(request, "CV non trovato", "CV not found") }, { status: 404 });

  // Solo il contenuto: nome, contatti e foto non lasciano Curriculuxe, nemmeno se scritti nei testi.
  const doc = toCvDoc(cv);
  const masked = pseudonymize(JSON.stringify(translatableContent(doc), null, 1));
  const name = doc.personalInfo.name.trim();
  const content = name ? masked.text.replaceAll(name, "[NOME]") : masked.text;
  const result = await runAgent(connection.key, langOf(request), agent, instruction, content);
  if (result.ok === false) return failure(user.id, result);
  return NextResponse.json({ reply: masked.restore(result.data).replaceAll("[NOME]", () => name || "[NOME]") });
}
