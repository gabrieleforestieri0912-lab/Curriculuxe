import { describe, expect, it } from "vitest";
import { cvFileName, splitItems, hasPlaceholders, toCvDoc } from "@/lib/cvDoc";

describe("toCvDoc", () => {
  it("unifica le varianti storiche dei campi", () => {
    const doc = toCvDoc({
      experience: [{ role: "Dev", startDate: "2020", endDate: "2023" }, { role: "PM", period: "2024 - oggi" }],
      education: [{ degree: "Laurea", institution: "PoliMi" }],
    });
    expect(doc.experience.map((e) => e.period)).toEqual(["2020 – 2023", "2024 - oggi"]);
    expect(doc.education[0].school).toBe("PoliMi");
    expect(doc.template).toBe("moderno");
  });

  it("regge righe vuote o malformate", () => {
    expect(toCvDoc(null).experience).toEqual([]);
    expect(toCvDoc({ experience: "x", personalInfo: null }).personalInfo.name).toBe("");
  });
});

describe("helper", () => {
  it("divide le skill per riga, virgola o punto elenco", () => {
    expect(splitItems("React, Node\n- SQL • Git")).toEqual(["React", "Node", "SQL", "Git"]);
  });
  it("crea un nome file senza accenti", () => {
    expect(cvFileName(toCvDoc({ personalInfo: { name: "Niccolò D'Amato" } }))).toBe("CV-Niccolo-D-Amato");
  });
});

describe("ordine sezioni", () => {
  it("scarta id sconosciuti/doppi e accoda le sezioni mancanti", async () => {
    const { normalizeOrder } = await import("@/lib/cvDoc");
    const order = normalizeOrder(["skills", "bogus", "skills", "custom:p1"], [{ id: "p1", title: "Progetti", entries: [] }]);
    expect(order).toEqual(["skills", "custom:p1", "summary", "experience", "education", "languages", "certifications"]);
  });
  it("sposta un elemento e ignora indici fuori range", async () => {
    const { moveItem } = await import("@/lib/cvDoc");
    expect(moveItem(["a", "b", "c"], 0, 2)).toEqual(["b", "c", "a"]);
    expect(moveItem(["a", "b"], 0, 5)).toEqual(["a", "b"]);
  });
});

describe("foto profilo", () => {
  it("accetta solo immagini inline base64", async () => {
    const { isValidPhoto } = await import("@/lib/cvDoc");
    expect(isValidPhoto("data:image/jpeg;base64,/9j/4AAQ==")).toBe(true);
    expect(isValidPhoto("javascript:alert(1)")).toBe(false);
    expect(isValidPhoto("https://evil.example/x.jpg")).toBe(false);
    expect(isValidPhoto('data:image/svg+xml;base64,PHN2Zz4=')).toBe(false);
    expect(isValidPhoto("data:image/png;base64," + "A".repeat(500_000))).toBe(false);
  });
  it("toCvDoc scarta foto non valide e il template ATS la nasconde", async () => {
    const { toCvDoc, showsPhoto } = await import("@/lib/cvDoc");
    expect(toCvDoc({ personalInfo: { photo: "javascript:x" } }).personalInfo.photo).toBe("");
    const doc = toCvDoc({ template: "moderno", personalInfo: { photo: "data:image/png;base64,iVBO" } });
    expect(showsPhoto(doc)).toBe(true);
    expect(showsPhoto({ ...doc, template: "ats" })).toBe(false);
    expect(showsPhoto({ ...doc, personalInfo: { ...doc.personalInfo, showPhoto: false } })).toBe(false);
  });
});

describe("hasPlaceholders", () => {
  it("riconosce le parti da completare e ignora le liste", () => {
    const doc = (company: string) => toCvDoc({ summary: "Test", skills: "React, CSS", experience: [{ role: "Dev", company, period: "", description: "" }] });
    expect(hasPlaceholders(doc("[Nome azienda]"))).toBe(true);
    expect(hasPlaceholders(doc("Negozio Alfa"))).toBe(false);
  });
});
