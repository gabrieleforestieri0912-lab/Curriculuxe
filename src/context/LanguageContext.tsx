"use client";

import { createContext, useContext, useCallback, useEffect, useSyncExternalStore, ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getTranslations, supportedLanguages } from "@/lib/i18n";
import { hasEnglishVersion } from "@/lib/seo";

export const LANG_COOKIE = "curriculuxe-lang";
const LANG_STORAGE_KEY = "curriculuxe:lang";

interface LanguageContextValue {
  lang: string;
  changeLanguage: (newLang: string) => void;
  t: Record<string, unknown>;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function isSupportedLanguage(lang: unknown): lang is string {
  return typeof lang === "string" && (supportedLanguages as string[]).includes(lang);
}

/** Lingua salvata in precedenza (cookie -> localStorage -> oggetto utente). */
export function getSavedLanguage(): string | null {
  if (typeof window === "undefined" || typeof document === "undefined") return null;
  try {
    const match = document.cookie.match(/(?:^|;\s*)curriculuxe-lang=([a-z]{2})/i);
    if (match && isSupportedLanguage(match[1])) return match[1];
  } catch (_e) {
    // ignore
  }
  try {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (isSupportedLanguage(stored)) return stored;
  } catch (_e) {
    // ignore
  }
  try {
    const userData = localStorage.getItem("user");
    if (userData) {
      const user = JSON.parse(userData);
      if (isSupportedLanguage(user.language)) return user.language;
    }
  } catch (_e) {
    // ignore
  }
  return null;
}

function persistLanguage(newLang: string) {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, newLang);
  } catch (_e) {
    // ignore
  }
  try {
    const userData = localStorage.getItem("user");
    if (userData) {
      const user = JSON.parse(userData);
      user.language = newLang;
      localStorage.setItem("user", JSON.stringify(user));
    }
  } catch (_e) {
    // ignore
  }
  try {
    document.cookie = `${LANG_COOKIE}=${newLang}; path=/; max-age=31536000; SameSite=Lax`;
  } catch (_e) {
    // ignore
  }
  // Dopo il cookie: chi ascolta rilegge la lingua da li'.
  window.dispatchEvent(new Event("user-updated"));
}

function subscribeToLanguage(onChange: () => void) {
  window.addEventListener("user-updated", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("user-updated", onChange);
    window.removeEventListener("storage", onChange);
  };
}

function withoutLangPrefix(pathname: string): string {
  return pathname.replace(/^\/en(?=\/|$)/, "") || "/";
}

/**
 * Porta alla pagina equivalente nell'altra lingua: `/en/pricing` <-> `/pricing`.
 * Le pagine senza versione inglese (dashboard, guide, ...) restano dove sono:
 * `/en/dashboard` non esiste e darebbe 404.
 */
export function swapLanguagePath(pathname: string, targetLang: string): string {
  const path = withoutLangPrefix(pathname);
  if (targetLang !== "en" || !hasEnglishVersion(path)) return path;
  return path === "/" ? "/en" : `/en${path}`;
}

export function LanguageProvider({
  children,
  lang: urlLang,
}: {
  children: ReactNode;
  lang: string;
}) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const savedLang = useSyncExternalStore(subscribeToLanguage, getSavedLanguage, () => null);
  // Se la pagina esiste in entrambe le lingue decide l'URL, cosi' il crawler
  // vede l'HTML giusto; altrimenti vale la lingua scelta dall'utente.
  const lang = hasEnglishVersion(withoutLangPrefix(pathname)) ? urlLang : savedLang || urlLang;

  useEffect(() => {
    try {
      // Applica la preferenza "Riduci animazioni" salvata nelle impostazioni.
      if (localStorage.getItem("curriculuxe:reduce-motion") === "1") {
        document.documentElement.classList.add("reduce-motion");
      }
    } catch (_e) {
      // ignore
    }
    // Chi arriva da /en senza una scelta salvata trova in inglese anche la dashboard.
    if (urlLang === "en" && !getSavedLanguage()) persistLanguage("en");
  }, [urlLang]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const changeLanguage = useCallback(
    (newLang: string) => {
      if (!isSupportedLanguage(newLang)) return;
      persistLanguage(newLang);
      fetch("/api/auth/language", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: newLang }),
        keepalive: true,
      }).catch(() => {});
      const target = swapLanguagePath(pathname, newLang);
      if (target !== pathname) {
        router.push(target + window.location.search + window.location.hash);
      }
    },
    [pathname, router]
  );

  const t = getTranslations(lang);

  return (
    <LanguageContext.Provider value={{ lang, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
