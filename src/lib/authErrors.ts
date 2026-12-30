/**
 * Traduce nella lingua della pagina gli errori di accesso: le nostre API
 * rispondono in italiano, Supabase e Google in inglese.
 */
const rules: [RegExp, string][] = [
  [/provider.*not enabled/, "errorGoogleDisabled"],
  [/redirect/, "errorGoogleRedirect"],
  [/popup closed|cancelled|access_denied/, "errorGoogleCancelled"],
  [/missing[ _]code|code verifier|pkce/, "errorSessionExpired"],
  [/configurazione supabase mancante/, "errorConfig"],
  [/credenziali non valide/, "errorCredentials"],
  [/registrata con altro metodo/, "errorOtherMethod"],
  [/email già registrata/, "errorEmail"],
  [/tropp[ei] (tentativi|richieste)/, "errorRateLimit"],
];

export function authErrorMessage(message: string, tAuth: Record<string, string>): string {
  const rule = rules.find(([pattern]) => pattern.test(message.toLowerCase()));
  return rule ? tAuth[rule[1]] : message || tAuth.errorGeneric;
}
