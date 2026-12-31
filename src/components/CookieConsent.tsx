"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { useLanguage } from "@/context/LanguageContext";
import { navHref } from "@/lib/seo";

const KEY = "curriculuxe:cookie-consent";
const EVENT = "curriculuxe:cookie-consent";
type Choice = "all" | "necessary";

function readChoice(): Choice | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === "all" || value === "necessary" ? value : null;
  } catch {
    return "necessary"; // storage bloccato: niente banner insistente, niente statistiche
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function saveChoice(choice: Choice | null) {
  try {
    if (choice) localStorage.setItem(KEY, choice);
    else localStorage.removeItem(KEY);
  } catch {
    // storage bloccato: la scelta vale solo per questa pagina
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Riapre il banner per cambiare la scelta (link "Preferenze cookie"). */
export function openCookiePreferences() {
  saveChoice(null);
}

const copy = {
  it: {
    label: "Preferenze cookie",
    title: "Cookie e statistiche",
    body: "Usiamo solo cookie tecnici, necessari per login e pagamenti. Con il tuo consenso attiviamo anche statistiche anonime di Vercel su visite e prestazioni, senza profilazione né pubblicità.",
    more: "Cookie policy",
    necessary: "Solo necessari",
    accept: "Accetta statistiche",
    close: "Chiudi: solo cookie necessari",
  },
  en: {
    label: "Cookie preferences",
    title: "Cookies and statistics",
    body: "We only use technical cookies, needed for sign-in and payments. With your consent we also enable anonymous Vercel statistics on visits and performance, with no profiling or advertising.",
    more: "Cookie policy",
    necessary: "Necessary only",
    accept: "Accept statistics",
    close: "Close: necessary cookies only",
  },
};

/**
 * Banner cookie + caricamento condizionato delle statistiche: Analytics e
 * Speed Insights partono solo dopo "Accetta". Chiudere con la X vale come rifiuto.
 */
export default function CookieConsent() {
  const lang = useLanguage().lang === "en" ? "en" : "it";
  // Sul server e al primo render "necessary": niente banner nell'HTML statico, niente flash.
  const choice = useSyncExternalStore(subscribe, readChoice, () => "necessary" as Choice);
  const t = copy[lang];

  if (choice === "all") {
    return (
      <>
        <Analytics />
        <SpeedInsights />
      </>
    );
  }
  if (choice === "necessary") return null;

  return (
    <section
      role="region"
      aria-label={t.label}
      className="fixed inset-x-0 bottom-0 z-[150] p-3 sm:p-5 pointer-events-none"
    >
      <div className="glow-border pointer-events-auto mx-auto max-w-3xl rounded-2xl border border-fuchsia-400/20 bg-[#0b0a12]/95 backdrop-blur-xl p-4 sm:p-6 shadow-2xl relative">
        <button
          type="button"
          onClick={() => saveChoice("necessary")}
          aria-label={t.close}
          className="absolute top-3 right-3 w-8 h-8 rounded-lg text-zinc-500 hover:text-white hover:bg-white/10 transition-colors"
        >
          <span aria-hidden="true">✕</span>
        </button>
        <h2 className="text-base font-semibold text-white pr-8">
          <span className="bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-transparent">{t.title}</span>
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-zinc-400 leading-relaxed">
          {t.body}{" "}
          <Link href={navHref(lang, "/privacy#cookie")} className="text-fuchsia-400 hover:text-fuchsia-300 underline underline-offset-2">
            {t.more}
          </Link>
        </p>
        {/* Due scelte con lo stesso peso visivo, come chiede il Garante Privacy. */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => saveChoice("necessary")}
            className="px-3 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white border border-fuchsia-400/40 bg-white/5 hover:bg-white/10 transition-colors"
          >
            {t.necessary}
          </button>
          <button
            type="button"
            onClick={() => saveChoice("all")}
            className="px-3 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white border border-fuchsia-400/40 bg-white/5 hover:bg-white/10 transition-colors"
          >
            {t.accept}
          </button>
        </div>
      </div>
    </section>
  );
}
