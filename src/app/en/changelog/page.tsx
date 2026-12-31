import type { Metadata } from "next";
import ChangelogSheet from "@/components/ChangelogSheet";
import { changelogText } from "@/content/changelog";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  lang: "en",
  title: changelogText.en.metaTitle,
  description: changelogText.en.description,
  path: "/changelog",
});

export default function EnglishChangelogPage() {
  return <ChangelogSheet lang="en" />;
}
