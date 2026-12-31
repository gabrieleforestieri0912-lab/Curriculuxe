"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { CV_LANGUAGES } from "@/lib/cvDoc";

/** Crea una copia tradotta del CV (1 credito) e la apre. */
export default function CvTranslateButton({ cvId, language, disabled }: { cvId: string; language: string; disabled?: boolean }) {
  const tE = useLanguage().t.cvEditor as Record<string, string>;
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const translate = async (target: string) => {
    if (!target || !window.confirm(`${tE.translateConfirm} ${CV_LANGUAGES[target].label}?`)) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/cv/${cvId}/translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: target }),
      });
      const data = (await res.json().catch(() => ({}))) as { id?: string; error?: string };
      if (res.ok && data.id) {
        router.push(`/dashboard/cv/${data.id}`);
        return;
      }
      setError(data.error || tE.translateError);
    } catch {
      setError(tE.translateError);
    }
    setBusy(false);
  };

  return (
    <span className="inline-flex flex-col">
      <select
        value=""
        onChange={(e) => translate(e.target.value)}
        disabled={busy || disabled}
        aria-label={tE.translateLabel}
        className="px-4 py-2.5 rounded-full font-semibold text-sm text-white border border-white/15 bg-white/5 hover:bg-white/10 disabled:opacity-50"
      >
        <option value="" className="bg-zinc-900">
          {busy ? tE.translating : tE.translate}
        </option>
        {Object.entries(CV_LANGUAGES)
          .filter(([code]) => code !== language)
          .map(([code, l]) => (
            <option key={code} value={code} className="bg-zinc-900">
              {l.label}
            </option>
          ))}
      </select>
      {error && (
        <span role="alert" className="mt-1 text-xs text-red-400">
          {error}
        </span>
      )}
    </span>
  );
}
