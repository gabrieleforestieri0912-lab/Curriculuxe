import type { Metadata } from "next";
import ShellSwitch from "@/components/ShellSwitch";
import ResourceHub from "@/components/resources/ResourceHub";
import SalaryExplorer from "@/components/resources/SalaryExplorer";
import { buildSalaryBands, formatBandValue } from "@/content/salaries";
import { breadcrumbSchema, buildMetadata, jsonLd } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  lang: "it",
  title: "Stipendi tech: fasce indicative per ruolo",
  description:
    "Fasce salariali indicative per ruolo, seniority e mercato, ricavate da annunci di esempio. Non sono dati rilevati sul mercato.",
  path: "/salaries",
  noindex: true,
});

export default function SalariesPage() {
  const bands = buildSalaryBands();
  const totalPostings = bands.reduce((total, band) => total + band.postings, 0);
  const highestBand = bands.reduce((top, band) => (band.max > top.max ? band : top), bands[0]);

  return (
    <ShellSwitch>
      <ResourceHub
        title="Stipendi"
        highlight="tech"
        description="Fasce indicative ricavate da annunci di esempio, non da dati rilevati sul mercato. Prima di trattare, confrontale con fonti aggiornate."
        meta={`${bands.length} fasce · ${totalPostings} annunci di esempio`}
        cta={{
          label: "Prepara la negoziazione",
          href: "/guides/negoziazione-ral",
          hint: "Qui trovi quando chiedere, come farlo e dove cercare cifre affidabili.",
        }}
        trail={[{ label: "Home", href: "/" }, { label: "Stipendi tech" }]}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@context": "https://schema.org",
              "@graph": [
                breadcrumbSchema("it", "/salaries", [
                  { name: "Risorse", path: "/salaries" },
                  { name: "Stipendi tech", path: "/salaries" },
                ]),
              ],
            }),
          }}
        />

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 mb-6">
          <h2 className="text-white font-bold">Nota metodologica</h2>
          <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
            Le cifre vengono da {totalPostings} annunci di esempio scritti da noi: aziende e
            stipendi non sono reali. Servono a farti un&apos;idea della struttura di una fascia, non a
            stabilire quanto chiedere. Per una trattativa usa gli stipendi indicati negli annunci
            veri del tuo ruolo.
          </p>
        </div>

        <SalaryExplorer bands={bands} />

        <p className="text-xs text-zinc-700 mt-8">
          I trattamenti sono espressi in {bands.some((band) => band.currency === "USD") ? "EUR e USD" : "EUR"}{" "}
          annuali lordi e indicativi: la cifra pi&ugrave; alta tra gli esempi &egrave;{" "}
          {formatBandValue(highestBand.max, highestBand.currency)}
          . Nessuna di queste informazioni e&apos; consulenza fiscale o retributiva.
        </p>
      </ResourceHub>
    </ShellSwitch>
  );
}