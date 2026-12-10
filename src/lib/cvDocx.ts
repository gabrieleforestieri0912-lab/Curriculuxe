import { BorderStyle, Document, ImageRun, Packer, Paragraph, TabStopType, TextRun } from "docx";
import { getTemplateById } from "@/lib/templates/cvTemplates";
import { cvFileName, sectionTitle, showsPhoto, splitItems, type CvDoc } from "@/lib/cvDoc";

// A4 con margini di 2 cm: larghezza utile in twip per il tab a destra delle date.
const RIGHT_TAB = 11906 - 2 * 1134;

/**
 * DOCX a colonna singola con stili Word veri (titoli, elenchi): e' il
 * formato che agenzie e ATS leggono meglio. Colore e font dal template.
 */
export function buildCvDocx(doc: CvDoc): Document {
  const t = getTemplateById(doc.template);
  const accent = t.accentColor.replace("#", "");
  const font = t.fontFamily.split(",")[0].replace(/["']/g, "").trim();
  const { name, email, phone, city } = doc.personalInfo;

  const heading = (text: string) =>
    new Paragraph({
      spacing: { before: 240, after: 80 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: accent, space: 2 } },
      children: [new TextRun({ text: text.toUpperCase(), bold: true, color: accent, size: 22 })],
    });

  const titleRow = (left: string, right: string) =>
    new Paragraph({
      tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
      children: [new TextRun({ text: left, bold: true }), ...(right ? [new TextRun({ text: `\t${right}`, color: "666666" })] : [])],
    });

  const lines = (text: string) => text.split("\n").filter(Boolean).map((l) => new Paragraph({ children: [new TextRun(l)] }));
  const bullets = (text: string) => splitItems(text).map((s) => new Paragraph({ text: s, bullet: { level: 0 } }));

  const children: Paragraph[] = [];
  if (showsPhoto(doc)) {
    const [meta, b64] = doc.personalInfo.photo.split(",");
    const type = meta.includes("png") ? "png" : "jpg"; // webp non supportato da Word: si salta
    if (!meta.includes("webp")) {
      const data = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      children.push(new Paragraph({ children: [new ImageRun({ type, data, transformation: { width: 90, height: 90 } })] }));
    }
  }
  children.push(
    new Paragraph({ children: [new TextRun({ text: name || "Nome Cognome", bold: true, size: 40, color: accent })] }),
    new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: [email, phone, city].filter(Boolean).join("  •  "), color: "666666" })] })
  );

  const entry = (title: string, period: string, subtitle: string, description: string) => {
    children.push(titleRow(title, period));
    if (subtitle) children.push(new Paragraph({ children: [new TextRun({ text: subtitle, italics: true, color: "666666" })] }));
    if (description) children.push(...lines(description));
    children.push(new Paragraph({ spacing: { after: 60 }, children: [] }));
  };

  // Stesso ordine scelto nell'editor (in DOCX sempre a colonna singola).
  for (const id of doc.sectionOrder) {
    if (id === "summary" && doc.summary) children.push(heading(sectionTitle(doc, "summary")), ...lines(doc.summary));
    else if (id === "experience" && doc.experience.length) {
      children.push(heading(sectionTitle(doc, "experience")));
      doc.experience.forEach((e) => entry(e.role, e.period, e.company, e.description));
    } else if (id === "education" && doc.education.length) {
      children.push(heading(sectionTitle(doc, "education")));
      doc.education.forEach((e) => entry(e.degree, e.year, e.school, ""));
    } else if (id === "skills" && doc.skills) children.push(heading(sectionTitle(doc, "skills")), ...bullets(doc.skills));
    else if (id === "languages" && doc.languages) children.push(heading(sectionTitle(doc, "languages")), ...bullets(doc.languages));
    else if (id === "certifications" && doc.certifications) children.push(heading(sectionTitle(doc, "certifications")), ...bullets(doc.certifications));
    else {
      const custom = doc.customSections.find((c) => `custom:${c.id}` === id);
      if (custom && (custom.title || custom.entries.length)) {
        children.push(heading(custom.title || sectionTitle(doc, "other")));
        custom.entries.forEach((e) => entry(e.title, e.period, e.subtitle, e.description));
      }
    }
  }

  return new Document({
    creator: "Curriculuxe",
    title: name ? `CV ${name}` : "Curriculum",
    styles: { default: { document: { run: { font, size: 21 } } } },
    sections: [
      {
        properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
        children,
      },
    ],
  });
}

export async function downloadCvDocx(doc: CvDoc) {
  const blob = await Packer.toBlob(buildCvDocx(doc));
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${cvFileName(doc)}.docx`;
  a.click();
  URL.revokeObjectURL(url);
}
