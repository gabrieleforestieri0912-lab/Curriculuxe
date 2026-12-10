/**
 * Forma unica del CV per anteprima, PDF, DOCX e link pubblico.
 * Le righe in DB hanno varianti storiche (period vs startDate/endDate,
 * school vs institution): qui si normalizza una volta sola.
 */
export interface CvDocExperience {
  role: string;
  company: string;
  period: string;
  description: string;
}

export interface CvDocEducation {
  degree: string;
  school: string;
  year: string;
}

export interface CvDoc {
  template: string;
  personalInfo: { name: string; email: string; phone: string; city: string };
  summary: string;
  experience: CvDocExperience[];
  education: CvDocEducation[];
  skills: string;
  languages: string;
  certifications: string;
}

// Niente trim: l'editor passa di qui a ogni tasto e mangerebbe gli spazi.
const str = (v: unknown): string => (typeof v === "string" ? v : "");
const list = (v: unknown): Record<string, unknown>[] =>
  Array.isArray(v) ? v.filter((x): x is Record<string, unknown> => !!x && typeof x === "object") : [];

export function toCvDoc(row: Record<string, unknown> | null | undefined): CvDoc {
  const r = row || {};
  const pi = (r.personalInfo && typeof r.personalInfo === "object" ? r.personalInfo : {}) as Record<string, unknown>;
  return {
    template: str(r.template) || "moderno",
    personalInfo: { name: str(pi.name), email: str(pi.email), phone: str(pi.phone), city: str(pi.city) },
    summary: str(r.summary),
    experience: list(r.experience).map((e) => ({
      role: str(e.role),
      company: str(e.company),
      period: str(e.period) || [str(e.startDate), str(e.endDate)].filter(Boolean).join(" – "),
      description: str(e.description),
    })),
    education: list(r.education).map((e) => ({
      degree: str(e.degree),
      school: str(e.school) || str(e.institution),
      year: str(e.year),
    })),
    skills: str(r.skills),
    languages: str(r.languages),
    certifications: str(r.certifications),
  };
}

/** Unici campi del CV che l'utente puo' scrivere via API (niente score, userId, ...). */
export const EDITABLE_CV_FIELDS = [
  "template",
  "personalInfo",
  "summary",
  "experience",
  "education",
  "skills",
  "languages",
  "certifications",
] as const;

export function pickEditable(input: unknown): Record<string, unknown> {
  const src = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const key of EDITABLE_CV_FIELDS) if (src[key] !== undefined) out[key] = src[key];
  return out;
}

/** Elenco da testo libero: una voce per riga o separata da virgola. */
export function splitItems(text: string): string[] {
  return text
    .split(/\n|,|;|•/)
    .map((s) => s.replace(/^[-*]\s*/, "").trim())
    .filter(Boolean);
}

/** Nome file sicuro per download: "CV-Mario-Rossi". */
export function cvFileName(doc: CvDoc): string {
  const base = doc.personalInfo.name.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `CV-${base || "Curriculum"}`;
}
