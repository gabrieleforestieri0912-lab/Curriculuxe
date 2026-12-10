import { describe, expect, it } from "vitest";
import { Packer } from "docx";
import { buildCvDocx } from "@/lib/cvDocx";
import { toCvDoc } from "@/lib/cvDoc";

describe("export DOCX", () => {
  it("produce un docx che contiene i dati del CV", async () => {
    const doc = toCvDoc({
      personalInfo: { name: "Mario Rossi", email: "m@x.it" },
      experience: [{ role: "Developer", company: "Acme", period: "2020 - 2024", description: "Riga 1\nRiga 2" }],
      skills: "React, SQL",
    });
    const buf = await Packer.toBuffer(buildCvDocx(doc));
    expect(buf.subarray(0, 2).toString()).toBe("PK"); // zip valido
    const { default: mammoth } = await import("mammoth");
    const { value } = await mammoth.extractRawText({ buffer: buf });
    for (const text of ["Mario Rossi", "Developer", "Acme", "Riga 2", "React", "SQL"]) expect(value).toContain(text);
  });
});
