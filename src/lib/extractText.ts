import mammoth from "mammoth";

async function extractPdfText(buffer: Buffer) {
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: buffer });

  try {
    const result = await parser.getText();
    return result.text || "";
  } finally {
    await parser.destroy();
  }
}

/** Testo grezzo da un CV caricato (PDF, DOCX o TXT). "" se il formato non e' supportato. */
export async function extractTextFromFile(file: File) {
  if (!file) return "";

  const buffer = Buffer.from(await file.arrayBuffer());
  const fileName = file.name.toLowerCase();

  if (file.type === "application/pdf" || fileName.endsWith(".pdf")) {
    return extractPdfText(buffer);
  }

  if (
    file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    fileName.endsWith(".docx")
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value || "";
  }

  if (file.type.startsWith("text/") || fileName.endsWith(".txt")) {
    return buffer.toString("utf-8");
  }

  return "";
}
