import { BorderStyle, Document, Packer, Paragraph, TabStopType, TextRun } from "docx";
import { getTemplateById } from "@/lib/templates/cvTemplates";
import { cvFileName, splitItems, type CvDoc } from "@/lib/cvDoc";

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

  const children: Paragraph[] = [
    new Paragraph({ children: [new TextRun({ text: name || "Nome Cognome", bold: true, size: 40, color: accent })] }),
    new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: [email, phone, city].filter(Boolean).join("  •  "), color: "666666" })] }),
  ];

  if (doc.summary) children.push(heading("Profilo professionale"), ...lines(doc.summary));
  if (doc.experience.length) {
    children.push(heading("Esperienza lavorativa"));
    for (const e of doc.experience) {
      children.push(titleRow(e.role, e.period));
      if (e.company) children.push(new Paragraph({ children: [new TextRun({ text: e.company, italics: true, color: "666666" })] }));
      children.push(...lines(e.description), new Paragraph({ spacing: { after: 80 }, children: [] }));
    }
  }
  if (doc.education.length) {
    children.push(heading("Istruzione"));
    for (const e of doc.education) {
      children.push(titleRow(e.degree, e.year));
      if (e.school) children.push(new Paragraph({ children: [new TextRun({ text: e.school, italics: true, color: "666666" })] }));
    }
  }
  if (doc.skills) children.push(heading("Competenze"), ...bullets(doc.skills));
  if (doc.languages) children.push(heading("Lingue"), ...bullets(doc.languages));
  if (doc.certifications) children.push(heading("Certificazioni"), ...bullets(doc.certifications));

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
