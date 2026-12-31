import TemplatesContent from "@/app/(it)/templates/content";
import { breadcrumbSchema, buildMetadata, collectionPageSchema, jsonLd } from "@/lib/seo";
import { cvTemplates } from "@/lib/templates/cvTemplates";

export const metadata = buildMetadata({
  lang: "en",
  title: "Resume Templates: 15 Formats to Fill In",
  description:
    "15 resume templates to fill in with AI: 9 single-column, the easiest for ATS software to read, and 6 two-column. Download your CV as PDF or Word.",
  path: "/templates",
  keywords: [
    "ATS resume templates",
    "ATS friendly resume template",
    "free resume templates",
    "modern resume template",
    "executive resume template",
    "academic CV template",
  ],
});

export default function EnglishTemplatesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            breadcrumbSchema("en", "/templates", [
              { name: "Home", path: "/" },
              { name: "Templates", path: "/templates" },
            ])
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            collectionPageSchema(
              "en",
              "/templates",
              "ATS-Friendly Resume Templates",
              "Resume templates designed to pass automated tracking systems.",
              cvTemplates.map((t) => ({ name: t.name, path: "/templates" }))
            )
          ),
        }}
      />
      <TemplatesContent />
    </>
  );
}
