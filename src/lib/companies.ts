export type CompanyType = "bigtech" | "scaleup" | "enterprise" | "startup";

export interface CompanyMeta {
  type: CompanyType;
  hq: string;
}

const META: Record<string, CompanyMeta> = {
  "Bending Spoons": { type: "scaleup", hq: "Milano" },
  "Facile.it": { type: "scaleup", hq: "Milano" },
  "Remote.com Italia": { type: "scaleup", hq: "Remoto" },
  EssilorLuxottica: { type: "enterprise", hq: "Milano" },
  Reply: { type: "enterprise", hq: "Torino" },
  Docebo: { type: "scaleup", hq: "Biella" },
  "Prima Assicurazioni": { type: "scaleup", hq: "Milano" },
  Satispay: { type: "scaleup", hq: "Milano" },
  Leonardo: { type: "enterprise", hq: "Roma" },
  Privalia: { type: "scaleup", hq: "Milano" },
  "Salesforce Italia": { type: "bigtech", hq: "Milano" },
  iGenius: { type: "scaleup", hq: "Milano" },
  Bitpanda: { type: "scaleup", hq: "Vienna" },
  Zalando: { type: "bigtech", hq: "Berlino" },
  Miro: { type: "scaleup", hq: "Amsterdam" },
  "Booking.com": { type: "bigtech", hq: "Amsterdam" },
  Revolut: { type: "scaleup", hq: "Londra" },
  Deezer: { type: "scaleup", hq: "Parigi" },
  Spotify: { type: "bigtech", hq: "Stoccolma" },
  Typeform: { type: "scaleup", hq: "Barcellona" },
  Shopify: { type: "bigtech", hq: "Ottawa" },
  Stripe: { type: "bigtech", hq: "San Francisco" },
  Bloomberg: { type: "enterprise", hq: "New York" },
  Databricks: { type: "scaleup", hq: "San Francisco" },
  Figma: { type: "scaleup", hq: "San Francisco" },
  HubSpot: { type: "scaleup", hq: "Boston" },
  "Mia-Platform": { type: "startup", hq: "Milano" },
  "Enel X": { type: "enterprise", hq: "Roma" },
  Celonis: { type: "scaleup", hq: "Monaco" },
  Nexi: { type: "enterprise", hq: "Milano" },
  "Sistemi Informativi": { type: "enterprise", hq: "Roma" },
  GitHub: { type: "bigtech", hq: "San Francisco" },
  Scalapay: { type: "scaleup", hq: "Milano" },
  "Engineering Group": { type: "enterprise", hq: "Roma" },
};

const PROCESS_BY_TYPE: Record<CompanyType, { it: string[]; en: string[] }> = {
  bigtech: {
    it: ["Screening con recruiter", "Test tecnico online / phone screen", "Onsite: coding, system design, comportamentale", "Comitato assunzioni e offerta"],
    en: ["Recruiter screening", "Online tech test / phone screen", "Onsite: coding, system design, behavioral", "Hiring committee and offer"],
  },
  scaleup: {
    it: ["Colloquio conoscitivo", "Prova tecnica o take-home", "Colloquio con team e founder", "Offerta e negoziazione"],
    en: ["Intro call", "Technical test or take-home", "Team and founder interview", "Offer and negotiation"],
  },
  enterprise: {
    it: ["Candidatura e screening HR", "Colloqui tecnici (1-2 round)", "Colloquio manageriale", "Proposta e tempi di inserimento"],
    en: ["Application and HR screening", "Technical interviews (1-2 rounds)", "Managerial interview", "Proposal and onboarding timeline"],
  },
  startup: {
    it: ["Chiamata con founder", "Prova pratica sul prodotto", "Fit culturale e offerta"],
    en: ["Founder call", "Hands-on product task", "Culture fit and offer"],
  },
};

export interface CompanyContext {
  name: string;
  type: CompanyType | null;
  hq: string;
  process: string[];
  careersUrl: string;
}

export function listCatalogCompanies(): string[] {
  return Object.keys(META).sort((a, b) => a.localeCompare(b));
}

/** Profilo generale di un'azienda: tipologia, sede e processo di selezione tipico. Ruoli e stipendi non li conosciamo. */
export function getCompanyContext(name: string, lang: string): CompanyContext {
  const en = lang === "en";
  const trimmed = name.trim();
  const meta = META[trimmed];
  const type = meta?.type || null;

  return {
    name: trimmed,
    type,
    hq: meta?.hq || "",
    process: type ? PROCESS_BY_TYPE[type][en ? "en" : "it"] : [],
    careersUrl: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(trimmed + " careers")}`,
  };
}

/** Limiti target per piano: il free ne permette 1 sola. */
export const TARGET_LIMITS: Record<string, number> = {
  free: 1,
  starter: 3,
  pro: 10,
  enterprise: 50,
};
