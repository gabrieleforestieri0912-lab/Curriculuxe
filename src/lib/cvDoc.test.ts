import { describe, expect, it } from "vitest";
import { cvFileName, splitItems, toCvDoc } from "@/lib/cvDoc";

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
