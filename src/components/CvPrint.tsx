"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import CvDocument from "@/components/CvDocument";
import { cvFileName, type CvDoc } from "@/lib/cvDoc";

const noop = () => () => {};

/**
 * Copia del CV figlia diretta di <body>: in stampa il CSS nasconde tutto
 * il resto (vedi globals.css), cosi' il PDF contiene solo il CV.
 */
export function CvPrintPortal({ doc }: { doc: CvDoc }) {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  if (!mounted) return null;
  return createPortal(
    <div id="cv-print-root">
      <CvDocument doc={doc} />
    </div>,
    document.body
  );
}

/** Apre la stampa del browser; il titolo diventa il nome file del PDF. */
export function printCv(doc: CvDoc) {
  const previous = document.title;
  document.title = cvFileName(doc);
  window.addEventListener("afterprint", () => (document.title = previous), { once: true });
  window.print();
}
