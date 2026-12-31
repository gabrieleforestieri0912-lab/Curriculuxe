import { toCvDoc, type CvDoc } from "@/lib/cvDoc";

/** Solo i testi da tradurre: niente foto (base64), contatti, template o ordine. */
export function translatableContent(doc: CvDoc) {
  return {
    city: doc.personalInfo.city,
    summary: doc.summary,
    experience: doc.experience,
    education: doc.education,
    skills: doc.skills,
    languages: doc.languages,
    certifications: doc.certifications,
    customSections: doc.customSections,
  };
}

/**
 * Applica la risposta dell'AI al CV originale. null se la struttura non torna
 * (voci perse o aggiunte): meglio fallire e rimborsare che salvare un CV monco.
 */
export function applyTranslation(doc: CvDoc, raw: Record<string, unknown>, language: string): CvDoc | null {
  const t = toCvDoc({ ...raw, personalInfo: { city: raw.city } });
  const sameShape =
    t.experience.length === doc.experience.length &&
    t.education.length === doc.education.length &&
    t.customSections.length === doc.customSections.length &&
    t.customSections.every((c, i) => c.entries.length === doc.customSections[i].entries.length);
  if (!sameShape) return null;

  return {
    ...doc,
    language,
    personalInfo: { ...doc.personalInfo, city: t.personalInfo.city || doc.personalInfo.city },
    summary: t.summary,
    experience: t.experience,
    education: t.education,
    skills: t.skills,
    languages: t.languages,
    certifications: t.certifications,
    // Id originali: l'ordine delle sezioni li referenzia.
    customSections: t.customSections.map((c, i) => ({ ...c, id: doc.customSections[i].id })),
  };
}
