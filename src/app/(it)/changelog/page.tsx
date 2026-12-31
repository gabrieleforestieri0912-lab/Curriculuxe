import type { Metadata } from "next";
import ChangelogSheet from "@/components/ChangelogSheet";
import { changelogText } from "@/content/changelog";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  lang: "it",
  title: changelogText.it.metaTitle,
  description: changelogText.it.description,
  path: "/changelog",
});

export default function ChangelogPage() {
  return <ChangelogSheet lang="it" />;
}
