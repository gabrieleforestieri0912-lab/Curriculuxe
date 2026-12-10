import { parseResumeText } from "@/lib/cvAnalysis";

/**
 * Import senza AI: sezioni riconosciute dai titoli. Esperienza e istruzione
 * finiscono in una voce unica da rifinire nell'editor (meglio che perderle).
 */
export function basicCvFromText(text: string): Record<string, unknown> {
  const p = parseResumeText(text);
  const eduLines = p.education.split("\n").filter(Boolean);
  return {
    personalInfo: { name: p.personalInfo.name, email: p.personalInfo.email, phone: p.personalInfo.phone.trim(), city: "" },
    summary: p.summary,
    experience: p.experience ? [{ role: "", company: "", period: "", description: p.experience }] : [],
    education: eduLines.length ? [{ degree: eduLines[0], school: eduLines.slice(1).join(" "), year: "" }] : [],
    skills: p.skills,
    languages: p.languages,
    certifications: p.certifications,
  };
}

/**
 * Scrittura su `cvs` che sopravvive a una migrazione non ancora eseguita:
 * se PostgREST segnala una colonna mancante la toglie e riprova (max 3).
 */
export async function writeWithColumnFallback<T extends { error: { message?: string } | null }>(
  payload: Record<string, unknown>,
  op: (payload: Record<string, unknown>) => PromiseLike<T>
): Promise<{ result: T; skipped: string[] }> {
  let result = await op(payload);
  const skipped: string[] = [];
  while (result.error && skipped.length < 3) {
    const column = /Could not find the '([^']+)' column/.exec(result.error.message || "")?.[1];
    if (!column || !(column in payload)) break;
    delete payload[column];
    skipped.push(column);
    result = await op(payload);
  }
  if (skipped.length) console.warn("Colonne cvs mancanti (eseguire supabase-migration-cv-builder.sql):", skipped);
  return { result, skipped };
}
