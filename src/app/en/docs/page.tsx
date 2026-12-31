import type { Metadata } from "next";
import DocsGuide from "@/components/DocsGuide";
import { docs } from "@/content/docs";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  lang: "en",
  title: docs.en.metaTitle,
  description: docs.en.metaDescription,
  path: "/docs",
});

export default function EnglishDocsPage() {
  return <DocsGuide lang="en" />;
}
