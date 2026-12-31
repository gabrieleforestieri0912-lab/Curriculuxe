import type { Metadata } from "next";
import TemplatesContent from "./content";
import { breadcrumbSchema, buildMetadata, collectionPageSchema, jsonLd } from "@/lib/seo";
import { cvTemplates } from "@/lib/templates/cvTemplates";

export const metadata = buildMetadata({
  lang: "it",
  title: "Template curriculum: 15 modelli da compilare",
  description:
    "15 template di curriculum da compilare con l'AI: 9 a colonna singola, i più leggibili per gli ATS, e 6 a due colonne. Scarichi il CV in PDF o Word.",
  path: "/templates",
  keywords: [
    "template CV",
    "modello curriculum",
    "template ATS",
    "curriculum europass alternativo",
    "modello CV da compilare",
  ],
});

export default function TemplatesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            breadcrumbSchema("it", "/templates", [
              { name: "Home", path: "/" },
              { name: "Template", path: "/templates" },
            ])
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            collectionPageSchema(
              "it",
              "/templates",
              "Template CV ATS-friendly",
              "15 modelli di curriculum da compilare con l'AI, a una o due colonne.",
              cvTemplates.map((t) => ({ name: t.name, path: "/templates" }))
            )
          ),
        }}
      />
      <TemplatesContent />
    </>
  );
}
