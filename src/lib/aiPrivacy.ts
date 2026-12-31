/**
 * Pseudonimizzazione dei contatti prima di inviare testo al fornitore AI:
 * email e numeri di telefono diventano segnaposto ([EMAIL_1], [TEL_1]) e
 * vengono rimessi al loro posto nella risposta. Il fornitore non vede mai i
 * contatti, ma CV, lettere e import restano completi.
 */
const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
// Sequenze di cifre con spazi, punti, trattini o parentesi (niente "/" delle date).
const PHONE_CANDIDATE = /\+?\d[\d\s().-]{7,}\d/g;
const AMOUNT = /\d[.,]\d{3}(?!\d)/; // 30.000, 1,500: importi, non telefoni
const YEAR = /^(19|20)\d{2}$/;

function isPhone(match: string): boolean {
  const digits = match.replace(/\D/g, "");
  if (digits.length < 9 || digits.length > 15) return false;
  if (AMOUNT.test(match)) return false;
  // "2015-2019-2021": solo anni, e' un intervallo di date.
  const groups = match.split(/\D+/).filter(Boolean);
  return !groups.every((g) => YEAR.test(g));
}

export function pseudonymize(text: string): { text: string; restore: (output: string) => string } {
  const originals = new Map<string, string>();
  const tokenFor = (prefix: string, value: string) => {
    for (const [token, original] of originals) if (original === value) return token;
    const token = `[${prefix}_${[...originals.keys()].filter((k) => k.startsWith(`[${prefix}_`)).length + 1}]`;
    originals.set(token, value);
    return token;
  };

  const masked = text
    .replace(EMAIL, (m) => tokenFor("EMAIL", m))
    .replace(PHONE_CANDIDATE, (m) => {
      // Spazi o punti ai bordi fanno parte del testo, non del numero.
      const core = m.trim();
      if (!isPhone(core)) return m;
      return m.replace(core, tokenFor("TEL", core));
    });

  return {
    text: masked,
    restore: (output) => {
      let out = output;
      for (const [token, original] of originals) out = out.split(token).join(original);
      return out;
    },
  };
}
