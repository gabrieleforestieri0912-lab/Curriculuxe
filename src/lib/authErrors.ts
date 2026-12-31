/** Messaggi delle API auth (sempre in italiano) -> chiave del dizionario. */
const API_ERRORS: Record<string, string> = {
  "Credenziali non valide": "errorCredentials",
  "Email già registrata": "errorEmail",
  "Troppi tentativi. Riprova più tardi.": "errorTooMany",
  "Troppe richieste. Riprova più tardi.": "errorTooMany",
};

/** Traduce un errore di login/registrazione (API o Google) nella lingua attiva. */
export function friendlyAuthError(message: string, tAuth: Record<string, string>): string {
  const known = API_ERRORS[message];
  if (known) return tAuth[known];

  const m = message.toLowerCase();
  if (m.includes("provider") && m.includes("not enabled")) return tAuth.googleNotEnabled;
  if (m.includes("redirect")) return tAuth.googleRedirect;
  if (m.includes("popup closed") || m.includes("cancelled") || m.includes("access_denied"))
    return tAuth.googleCancelled;
  if (/missing[ _]code|code verifier|pkce/.test(m)) return tAuth.googleExpired;
  if (m.includes("configurazione supabase mancante")) return tAuth.googleConfig;
  return message || tAuth.googleFailed;
}
