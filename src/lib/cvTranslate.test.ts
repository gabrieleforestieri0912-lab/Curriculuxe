import { describe, expect, it } from "vitest";
import { toCvDoc } from "./cvDoc";
import { applyTranslation, translatableContent } from "./cvTranslate";

const doc = toCvDoc({
  personalInfo: { name: "Mario Rossi", email: "m@example.com", city: "Milano", photo: "" },
  summary: "Sviluppatore",
  experience: [{ role: "Sviluppatore", company: "Acme", period: "2021 – Oggi", description: "Migrazione" }],
  customSections: [{ id: "abc", title: "Progetti", entries: [{ title: "Curriculuxe", subtitle: "", period: "", description: "" }] }],
});

describe("applyTranslation", () => {
  it("non manda all'AI contatti e foto", () => {
    const c = translatableContent(doc);
    expect(JSON.stringify(c)).not.toContain("m@example.com");
    expect(c).not.toHaveProperty("personalInfo");
  });

  it("applica i testi tradotti e conserva contatti, id e ordine", () => {
    const raw = {
      ...translatableContent(doc),
      city: "Milan",
      summary: "Developer",
      experience: [{ role: "Developer", company: "Acme", period: "2021 – Present", description: "Migration" }],
      customSections: [{ id: "zzz", title: "Projects", entries: [{ title: "Curriculuxe", subtitle: "", period: "", description: "" }] }],
    };
    const out = applyTranslation(doc, raw, "en")!;
    expect(out.language).toBe("en");
    expect(out.personalInfo).toEqual({ ...doc.personalInfo, city: "Milan" });
    expect(out.experience[0].period).toBe("2021 – Present");
    expect(out.customSections[0]).toMatchObject({ id: "abc", title: "Projects" });
    expect(out.sectionOrder).toEqual(doc.sectionOrder);
  });

  it("rifiuta una risposta con voci perse", () => {
    expect(applyTranslation(doc, { ...translatableContent(doc), experience: [] }, "en")).toBeNull();
  });
});
