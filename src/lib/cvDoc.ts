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

export interface CvDocEntry {
  title: string;
  subtitle: string;
  period: string;
  description: string;
}

/** Sezione libera (progetti, volontariato, pubblicazioni...). */
export interface CvDocCustomSection {
  id: string;
  title: string;
  entries: CvDocEntry[];
}

export const BUILTIN_SECTIONS = ["summary", "experience", "education", "skills", "languages", "certifications"] as const;
export const SIDEBAR_SECTIONS = new Set<string>(["skills", "languages", "certifications"]);

/** Lingue del CV: titoli delle sezioni stampati nella lingua del contenuto. */
export const CV_LANGUAGES: Record<string, { label: string; titles: Record<(typeof BUILTIN_SECTIONS)[number] | "other", string> }> = {
  it: { label: "Italiano", titles: { summary: "Profilo professionale", experience: "Esperienza lavorativa", education: "Istruzione", skills: "Competenze", languages: "Lingue", certifications: "Certificazioni", other: "Altro" } },
  en: { label: "English", titles: { summary: "Professional summary", experience: "Work experience", education: "Education", skills: "Skills", languages: "Languages", certifications: "Certifications", other: "Other" } },
  es: { label: "Español", titles: { summary: "Perfil profesional", experience: "Experiencia laboral", education: "Formación", skills: "Competencias", languages: "Idiomas", certifications: "Certificaciones", other: "Otros" } },
  fr: { label: "Français", titles: { summary: "Profil professionnel", experience: "Expérience professionnelle", education: "Formation", skills: "Compétences", languages: "Langues", certifications: "Certifications", other: "Autre" } },
  de: { label: "Deutsch", titles: { summary: "Profil", experience: "Berufserfahrung", education: "Ausbildung", skills: "Kenntnisse", languages: "Sprachen", certifications: "Zertifikate", other: "Sonstiges" } },
  pt: { label: "Português", titles: { summary: "Perfil profissional", experience: "Experiência profissional", education: "Formação", skills: "Competências", languages: "Idiomas", certifications: "Certificações", other: "Outros" } },
};

/** Titolo stampato di una sezione standard nella lingua del CV. */
export const sectionTitle = (doc: Pick<CvDoc, "language">, id: keyof (typeof CV_LANGUAGES)["it"]["titles"]) =>
  (CV_LANGUAGES[doc.language] || CV_LANGUAGES.it).titles[id];

export interface CvDoc {
  template: string;
  /** Codice di CV_LANGUAGES; decide i titoli delle sezioni e il lang per il correttore. */
  language: string;
  personalInfo: { name: string; email: string; phone: string; city: string; photo: string; showPhoto: boolean };
  summary: string;
  experience: CvDocExperience[];
  education: CvDocEducation[];
  skills: string;
  languages: string;
  certifications: string;
  customSections: CvDocCustomSection[];
  /** Ordine di stampa: id delle sezioni standard e "custom:<id>". */
  sectionOrder: string[];
}

// Niente trim: l'editor passa di qui a ogni tasto e mangerebbe gli spazi.
const str = (v: unknown): string => (typeof v === "string" ? v : "");
const list = (v: unknown): Record<string, unknown>[] =>
  Array.isArray(v) ? v.filter((x): x is Record<string, unknown> => !!x && typeof x === "object") : [];

export function toCvDoc(row: Record<string, unknown> | null | undefined): CvDoc {
  const r = row || {};
  const customSections = list(r.customSections).map((c, i) => ({
    id: str(c.id) || `s${i + 1}`,
    title: str(c.title),
    entries: list(c.entries).map((e) => ({
      title: str(e.title),
      subtitle: str(e.subtitle),
      period: str(e.period),
      description: str(e.description),
    })),
  }));
  const pi = (r.personalInfo && typeof r.personalInfo === "object" ? r.personalInfo : {}) as Record<string, unknown>;
  return {
    template: str(r.template) || "moderno",
    language: CV_LANGUAGES[str(r.language)] ? str(r.language) : "it",
    personalInfo: {
      name: str(pi.name),
      email: str(pi.email),
      phone: str(pi.phone),
      city: str(pi.city),
      photo: isValidPhoto(pi.photo) ? (pi.photo as string) : "",
      showPhoto: pi.showPhoto !== false,
    },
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
    customSections,
    sectionOrder: normalizeOrder(r.sectionOrder, customSections),
  };
}

/** Ordine valido: niente id sconosciuti o doppi, sezioni mancanti in coda. */
export function normalizeOrder(order: unknown, customSections: CvDocCustomSection[]): string[] {
  const all = [...BUILTIN_SECTIONS, ...customSections.map((c) => `custom:${c.id}`)];
  const valid = new Set(all);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of Array.isArray(order) ? order : []) {
    if (typeof id === "string" && valid.has(id) && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  return [...out, ...all.filter((id) => !seen.has(id))];
}

/** Sposta un elemento da una posizione all'altra (drag & drop, frecce). */
export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** Foto ammessa: solo immagine inline (mai URL esterni o javascript:), max ~300 KB. */
export const MAX_PHOTO_CHARS = 400_000;
export function isValidPhoto(v: unknown): boolean {
  return typeof v === "string" && v.length <= MAX_PHOTO_CHARS && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
}

/** Il template ATS non stampa mai la foto: i sistemi ATS la scartano o sbagliano il parsing. */
export const photoAllowed = (template: string) => template !== "ats";
export const showsPhoto = (doc: CvDoc) => !!doc.personalInfo.photo && doc.personalInfo.showPhoto && photoAllowed(doc.template);

/** Unici campi del CV che l'utente puo' scrivere via API (niente score, userId, ...). */
export const EDITABLE_CV_FIELDS = [
  "template",
  "language",
  "personalInfo",
  "summary",
  "experience",
  "education",
  "skills",
  "languages",
  "certifications",
  "customSections",
  "sectionOrder",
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
/** Vero se restano parti da completare tra parentesi quadre, es. "[Nome azienda]". */
export const hasPlaceholders = (doc: CvDoc) => /\[\p{L}[^\]"{}]*\]/u.test(JSON.stringify(doc));

export function cvFileName(doc: CvDoc): string {
  const base = doc.personalInfo.name.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `CV-${base || "Curriculum"}`;
}
