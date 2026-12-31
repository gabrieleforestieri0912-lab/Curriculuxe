import { describe, expect, it } from "vitest";
import { basicCvFromText } from "@/lib/cvImport";

const linkedIn = `Giulia Verdi
giulia.verdi@example.com
+39 340 1234567
Riepilogo
Product designer con 7 anni di esperienza in app consumer.
Experience
Senior Product Designer
Acme Spa
2021 - Present
Ridisegnato il checkout: +18% conversioni.
Formazione
Laurea Magistrale in Design
Politecnico di Milano
Top Skills
Figma
Design Systems
Languages
Inglese (Professional Working)`;

describe("import base (senza AI)", () => {
  it("riconosce le sezioni dell'export LinkedIn", () => {
    const cv = basicCvFromText(linkedIn) as Record<string, any>;
    expect(cv.personalInfo.name).toBe("Giulia Verdi");
    expect(cv.personalInfo.email).toBe("giulia.verdi@example.com");
    expect(cv.summary).toContain("Product designer");
    expect(cv.experience[0].description).toContain("+18% conversioni");
    expect(cv.education[0]).toMatchObject({ degree: "Laurea Magistrale in Design", school: "Politecnico di Milano" });
    expect(cv.skills).toBe("Figma, Design Systems");
    expect(cv.languages).toContain("Inglese");
  });
});
