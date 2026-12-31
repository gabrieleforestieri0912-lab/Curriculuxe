"use client";

import { useEffect, useRef, useState } from "react";
import CvDocument from "@/components/CvDocument";
import { useLanguage } from "@/context/LanguageContext";
import { type CvDoc } from "@/lib/cvDoc";

// A4 a 96 dpi: 794 x 1123 px, la stessa larghezza usata in stampa.
const A4_WIDTH = 794;
const A4_HEIGHT = 1123;

const avoidsBreak = (el: Element) => (el as HTMLElement).style.breakInside === "avoid";

/**
 * Simula l'impaginazione di stampa: un blocco con break-inside: avoid che scavalca
 * il fondo pagina passa alla pagina dopo; se e' piu' alto di una pagina si spezza tra i suoi blocchi interni.
 */
export function estimatePages(root: HTMLElement, pageHeight = A4_HEIGHT): number {
  const origin = root.getBoundingClientRect().top;
  let extra = 0;
  // Ogni colonna si impagina per conto suo: conta quella che si allunga di piu'.
  const columns = new Map<Element | null, Element[]>();
  for (const section of root.querySelectorAll("section")) {
    if (!avoidsBreak(section)) continue;
    const list = columns.get(section.parentElement) || [];
    list.push(section);
    columns.set(section.parentElement, list);
  }
  for (const sections of columns.values()) {
    let shift = 0;
    const place = (el: Element) => {
      const rect = el.getBoundingClientRect();
      const top = rect.top - origin + shift;
      const pageStart = Math.floor(top / pageHeight) * pageHeight;
      if (top + rect.height <= pageStart + pageHeight) return;
      // Come Chrome: il blocco va a capo pagina anche se e' piu' alto di una pagina...
      if (top > pageStart) shift += pageStart + pageHeight - top;
      // ...e solo li' si spezza tra i blocchi interni.
      if (rect.height > pageHeight) for (const child of el.children) if (avoidsBreak(child)) place(child);
    };
    sections.forEach(place);
    extra = Math.max(extra, shift);
  }
  // Tolleranza di 2px: arrotondamenti dei font non devono contare come pagina in piu'.
  return Math.max(1, Math.ceil((root.scrollHeight + extra - 2) / pageHeight));
}

/** Pagine stimate dal CV renderizzato a larghezza A4 fuori schermo, aggiornate mentre si scrive. */
export default function CvLengthMeter({ doc }: { doc: CvDoc }) {
  const tE = useLanguage().t.cvEditor as Record<string, string>;
  const ref = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Altezza 0 = nascosto (es. durante la stampa): tieni l'ultima stima.
    const observer = new ResizeObserver(() => el.scrollHeight > 0 && setPages(estimatePages(el)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const words = [doc.summary, ...doc.experience.map((e) => e.description), ...doc.customSections.flatMap((c) => c.entries.map((e) => e.description))]
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;

  const [tone, message] =
    pages === 1
      ? ["text-emerald-300 border-emerald-500/30 bg-emerald-500/10", tE.onePage]
      : pages === 2
        ? ["text-sky-300 border-sky-500/30 bg-sky-500/10", tE.twoPages]
        : ["text-amber-300 border-amber-500/30 bg-amber-500/10", `${pages} ${tE.manyPages}`];

  return (
    <>
      {pages > 0 && (
        <p className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs ${tone}`} role="status" aria-live="polite">
          {message} · {words} {tE.words}
        </p>
      )}
      <div ref={ref} aria-hidden="true" inert style={{ position: "absolute", left: -10000, top: 0, width: A4_WIDTH, visibility: "hidden", pointerEvents: "none" }}>
        <CvDocument doc={doc} />
      </div>
    </>
  );
}
