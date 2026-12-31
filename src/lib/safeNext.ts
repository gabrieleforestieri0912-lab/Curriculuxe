/**
 * Destinazione dopo il login: solo percorsi interni. I browser leggono "\\" come
 * "/", quindi "/\\sito.com" porterebbe fuori dal sito come "//sito.com".
 */
export function safeNext(raw: string | null): string {
  return raw && /^\/(?![/\\])/.test(raw) && !/[\t\n\r]/.test(raw) ? raw : "/dashboard";
}
