import type { Metadata } from "next";
import DocsGuide from "@/components/DocsGuide";
import { docs } from "@/content/docs";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  lang: "it",
  title: docs.it.metaTitle,
  description: docs.it.metaDescription,
  path: "/docs",
});

export default function DocsPage() {
  return <DocsGuide lang="it" />;
}
