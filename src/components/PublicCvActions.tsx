"use client";

import { CvPrintPortal, printCv } from "@/components/CvPrint";
import type { CvDoc } from "@/lib/cvDoc";

export default function PublicCvActions({ doc }: { doc: CvDoc }) {
  return (
    <>
      <button type="button" onClick={() => printCv(doc)} className="px-4 py-2 rounded-full bg-zinc-900 text-white text-sm font-semibold hover:bg-zinc-700">
        Scarica PDF
      </button>
      <CvPrintPortal doc={doc} />
    </>
  );
}
