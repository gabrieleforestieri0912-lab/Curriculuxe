"use client";

import Link from "next/link";
import { cvTemplates } from "@/lib/templates/cvTemplates";
import { useLanguage } from "@/context/LanguageContext";
import ShellSwitch from "@/components/ShellSwitch";

export default function TemplatesContent() {
  const { t, lang } = useLanguage();
  const tTemplates = t.templates as Record<string, string>;
  const isEn = lang === "en";

  return (
    <ShellSwitch>
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-white">{tTemplates.title}</h1>
        <p className="text-zinc-400 mt-2">{tTemplates.subtitle}</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          {cvTemplates.map((template) => (
            <div key={template.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <span className="text-[11px] px-2 py-1 rounded-full border border-fuchsia-500/20 bg-fuchsia-500/10 text-fuchsia-300">{template.layout === "single-column" ? tTemplates.singleColumn : tTemplates.twoColumns}</span>
              <h2 className="text-white font-bold mt-3">{template.name}</h2>
              <p className="text-zinc-500 text-sm mt-1">{isEn ? template.descriptionEn : template.description}</p>
              <Link href="/dashboard/create" className="inline-block mt-4 text-sm font-semibold text-fuchsia-400 hover:text-fuchsia-300">{tTemplates.useTemplate}</Link>
            </div>
          ))}
        </div>
      </div>
    </ShellSwitch>
  );
}
