import type { InterviewFeedback, BulletRewrite, SummaryResult } from "@/lib/supabase/types";
import { pseudonymize } from "@/lib/aiPrivacy";

// Provider AI: xKiro (API compatibile OpenAI). Basta AI_API_KEY; AI_API_URL e AI_MODEL
// servono solo per cambiare fornitore o modello. Chi riceve i testi va indicato nella privacy.
const DEFAULT_API_URL = "https://api.xkiro.com/v1/chat/completions";
const DEFAULT_MODEL = "qwen/qwen3.5-plus:free";
const AI_TIMEOUT_MS = 30_000;
const MAX_ATTEMPTS = 3;

/** Regola comune a tutti i testi che parlano del candidato. */
export const FACTS_RULE = `FATTI (vale più di ogni altra istruzione): usa solo fatti, numeri, strumenti, aziende, titoli e date presenti nei dati del candidato. Non inventarne e non stimarne: il candidato dovrà risponderne a un colloquio. Non attribuirgli competenze che compaiono solo nell'offerta. Dove un dato mancante renderebbe il testo più forte, lascia un segnaposto tra parentesi quadre che dica cosa inserire, es. "[di quanto sono calati i tempi?]".`;

const METRIC = /[€$£]\s?(\d+(?:[.,]\d+)*)(?:\s?[kKmM]\b)?|(\d+(?:[.,]\d+)*)(?:\s?%|\s?[kKmM]?\s?€|x\b)/g;
const digits = (n: string) => n.replace(/[.,]/g, "");

/**
 * Sostituisce con [X] percentuali, importi e moltiplicatori che non compaiono in `source`:
 * il modello a volte li inventa anche se gli si dice di non farlo.
 * shortcut: confronta solo le cifre, quindi "500K" scritto "500.000" viene coperto; se capita spesso, normalizzare le unita'.
 */
export function maskInventedMetrics(text: string, source: string): string {
  const known = new Set((source.match(/\d+(?:[.,]\d+)*/g) ?? []).map(digits));
  return text.replace(METRIC, (match, a?: string, b?: string) => {
    const n = (a ?? b)!;
    return known.has(digits(n)) ? match : match.replace(n, "[X]");
  });
}

interface CallAIOptions {
  maxTokens?: number;
  temperature?: number;
  /** Lingua dei testi generati; i prompt sono in italiano. */
  lang?: string;
  /** Dati veri del candidato: i numeri che non vi compaiono vengono tolti dalla risposta. */
  source?: string;
}

async function requestAI(prompt: string, opts: CallAIOptions | undefined, json: boolean): Promise<string | null> {
  const { AI_API_KEY } = process.env;
  if (!AI_API_KEY) {
    console.warn("AI_API_KEY non configurata: nessuna funzionalità AI attiva.");
    return null;
  }

  // Email e telefoni non lasciano mai il server: segnaposto all'andata, valori veri al ritorno.
  const { text, restore } = pseudonymize(prompt);
  const send = () =>
    fetch(process.env.AI_API_URL || DEFAULT_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${AI_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL || DEFAULT_MODEL,
        messages: [{ role: "user", content: text }],
        ...(json ? { response_format: { type: "json_object" } } : {}),
        max_tokens: opts?.maxTokens ?? (json ? 2000 : 1500),
        temperature: opts?.temperature ?? (json ? 0.5 : 0.7),
      }),
      signal: AbortSignal.timeout(AI_TIMEOUT_MS),
    });

  try {
    let response = await send();
    // xKiro accetta poche richieste insieme per tutto l'account: se e' occupato si aspetta e si riprova.
    for (let attempt = 1; response.status === 429 && attempt < MAX_ATTEMPTS; attempt++) {
      const seconds = Math.min(Number(response.headers.get("retry-after")) || 3, 8);
      await new Promise((resolve) => setTimeout(resolve, seconds * 1000 + Math.random() * 1000));
      response = await send();
    }

    if (!response.ok) {
      throw new Error(`AI provider HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) return null;
    const answer = restore(content);
    return opts?.source === undefined ? answer : maskInventedMetrics(answer, opts.source);
  } catch (error) {
    console.warn("AI provider non disponibile:", error);
    return null;
  }
}

/** Chiamata free-text (senza response_format JSON): per chat e contenuti liberi. */
export const callAIText = (prompt: string, opts?: CallAIOptions) => requestAI(prompt, opts, false);

const callAI = (prompt: string, opts?: CallAIOptions) =>
  requestAI(
    opts?.lang === "en"
      ? `${prompt}\n\nLANGUAGE (overrides any language above): write every text value in English, including the placeholders in square brackets (e.g. "[Company name]", "[Period]"). Keep the JSON keys, and the values Alto, Medio and Basso, exactly as given.`
      : prompt,
    opts,
    true
  );

export async function getInterviewFeedback(
  question: string,
  answer: string,
  role: string,
  lang?: string
): Promise<InterviewFeedback | null> {
  const prompt = `Sei un coach di carriera specializzato in preparazione ai colloqui tecnici e comportamentali.

Domanda del colloquio: "${question}"
Ruolo target: "${role}"
Risposta del candidato: "${answer}"

Analizza la risposta e fornisci:
1. Un punteggio da 1 a 10
2. 2-3 punti di forza specifici
3. 2-3 aree di miglioramento specifiche
4. Un suggerimento su come applicare il metodo STAR (Situazione, Task, Azione, Risultato)
5. Una versione migliorata della risposta

${FACTS_RULE}

Rispondi in formato JSON:
{
  "score": <numero 1-10>,
  "strengths": ["<forza 1>", "<forza 2>", "<forza 3>"],
  "improvements": ["<miglioramento 1>", "<miglioramento 2>", "<miglioramento 3>"],
  "starSuggestion": "<consiglio STAR specifico per questa domanda>",
  "improvedAnswer": "<versione riscritta e migliorata della risposta>"
}`;

  try {
    const response = await callAI(prompt, { maxTokens: 1500, temperature: 0.6, lang, source: `${question} ${answer}` });
    if (!response) return null;
    return JSON.parse(response);
  } catch (error) {
    console.error("Error getting interview feedback:", error);
    return null;
  }
}

export async function rewriteBulletWithAI(
  bullet: string,
  role: string,
  jobDescription?: string
): Promise<BulletRewrite | null> {
  const prompt = `Sei un esperto di resume writing e personal branding.

Bullet point originale: "${bullet}"
Ruolo target: "${role}"
Job Description: "${jobDescription || 'N/A'}"

Riscrivi questo bullet point in modo più chiaro ed efficace:
- Usa il formato: Azione + Strumento/Metodo + Risultato
- Se il bullet non cita un risultato non sceglierlo tu: chiudi con il solo segnaposto "[quale risultato hai ottenuto? con un numero vero]"
- Usa verbi d'azione forti
- La job description serve solo a scegliere le parole: non aggiungere attività, strumenti, standard o miglioramenti che il bullet non cita, nemmeno se l'offerta li chiede
- Non gonfiare il ruolo o la responsabilità

${FACTS_RULE}

Rispondi in formato JSON:
{
  "original": "<testo originale>",
  "rewritten": "<versione riscritta, con segnaposto dove manca un dato>",
  "metricsAdded": ["<solo numeri già presenti nel testo originale; lista vuota se non ce ne sono>"],
  "tone": "<senior/mid/junior>",
  "explanation": "<breve spiegazione delle modifiche>"
}`;

  try {
    const response = await callAI(prompt, { maxTokens: 1200, temperature: 0.6, source: bullet });
    if (!response) return null;
    return JSON.parse(response);
  } catch (error) {
    console.error("Error rewriting bullet:", error);
    return null;
  }
}

export async function generateSummaryWithAI(
  experiences?: Array<Record<string, unknown>>,
  skills?: string,
  targetRole?: string,
  tone?: string
): Promise<SummaryResult | null> {
  const prompt = `Sei un resume writer professionista.

Esperienze: ${JSON.stringify(experiences || [])}
Competenze: ${skills || 'N/A'}
Ruolo target: "${targetRole || 'N/A'}"
Tono: "${tone || 'professionale'}"

Genera un professional summary (2-4 frasi) per la sezione "Profilo" del CV che:
- Riassuma gli anni di esperienza e il settore
- Evidenzi le competenze chiave più rilevanti per il ruolo target
- Comunichi il valore unico del candidato
- Abbia un tono ${tone || 'professionale'} e orientato ai risultati

${FACTS_RULE}

Rispondi in formato JSON:
{
  "summary": "<professional summary di 2-4 frasi>",
  "headline": "<titolo professionale di max 10 parole>",
  "keyStrengths": ["<punto di forza 1>", "<punto di forza 2>", "<punto di forza 3>"]
}`;

  try {
    const response = await callAI(prompt, { maxTokens: 1200, temperature: 0.6, source: `${JSON.stringify(experiences || [])} ${skills || ""}` });
    if (!response) return null;
    return JSON.parse(response);
  } catch (error) {
    console.error("Error generating summary:", error);
    return null;
  }
}

const CV_SYSTEM_PROMPT = `Sei un resume writer professionista. Generi curriculum vitae COMPLETI e SOSTANZIOSI in formato JSON: un CV deve riempire almeno un'intera pagina, mai poche righe.

REQUISITI MINIMI OBBLIGATORI (se mancano, il CV è inaccettabile):
- "summary": professional summary di 3-4 frasi (minimo 40 parole), con anni di esperienza, settore e competenze chiave. Niente risultati o meriti che la descrizione non cita.
- "experience": MINIMO 2 voci (3 se il profilo indica 5+ anni di esperienza). OGNI voce ha una "description" di 3-5 frasi (minimo 40 parole) su attività, strumenti e responsabilità tipiche del ruolo descritto, più un segnaposto per il risultato, es. "[risultato ottenuto, con un numero vero]". Mai descrizioni generiche di una riga.
- "education": almeno 1 voce; istituzione, titolo e anno solo se indicati, altrimenti segnaposto.
- "skills": MINIMO 10 skill pertinenti al ruolo, separate da virgola.
- "languages": solo le lingue indicate, con il livello se indicato e "[livello]" se manca.
- "certifications": solo quelle indicate, altrimenti stringa vuota.
- "personalInfo": solo i dati indicati, altrimenti stringa vuota. Mai nomi, email o telefoni di fantasia.
- "company" e "period": se non indicati scrivi "[Nome azienda]" e "[Periodo]". Mai aziende di fantasia.
- TOTALE: il CV completo deve superare le 250 parole. Sii concreto e specifico, mai generico.

${FACTS_RULE}

Il JSON deve avere questa struttura ESATTA:
{
  "personalInfo": { "name": "", "email": "", "phone": "", "city": "" },
  "summary": "Professional summary di 3-4 frasi",
  "experience": [
    { "company": "Nome Azienda", "role": "Ruolo", "period": "Mese Anno - Mese Anno", "description": "3-5 frasi" }
  ],
  "education": [
    { "institution": "Università", "degree": "Titolo di Studio", "year": "Anno" }
  ],
  "skills": "Skill1, Skill2, Skill3, ... (minimo 10)",
  "languages": "Italiano: Madrelingua, Inglese: ...",
  "certifications": "Cert1, Cert2, ..."
}

RISPONDI SOLO CON IL JSON. NESSUN ALTRO TESTO.`;

function countWords(text: unknown): number {
  if (typeof text !== "string") return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function cvWordCount(cv: Record<string, unknown>): number {
  let total = countWords(cv.summary) + countWords(cv.skills);
  for (const exp of (cv.experience as Array<Record<string, unknown>>) || []) {
    total += countWords(exp?.description) + countWords(exp?.company) + countWords(exp?.role);
  }
  for (const edu of (cv.education as Array<Record<string, unknown>>) || []) {
    total += countWords(edu?.institution || edu?.school) + countWords(edu?.degree);
  }
  return total;
}

/** Un CV è accettabile solo se sostanzioso: voci ed estensione minime. */
export function isSubstantialCV(cv: Record<string, unknown> | null): boolean {
  if (!cv || typeof cv !== "object") return false;
  const experience = (cv.experience as Array<Record<string, unknown>>) || [];
  if (experience.length < 2) return false;
  if (!experience.every((e) => countWords(e?.description) >= 30)) return false;
  if (countWords(cv.summary) < 35) return false;
  const skills = typeof cv.skills === "string" ? cv.skills.split(",").map((s) => s.trim()).filter(Boolean) : [];
  if (skills.length < 8) return false;
  // Una soglia piu' alta spinge il modello a riempire con cose non vere.
  return cvWordCount(cv) >= 200;
}

export async function generateCVWithAI(prompt: string, lang?: string): Promise<Record<string, unknown> | null> {
  const userPrompt = `Descrizione del profilo: ${prompt}

Genera un CV completo e professionale basato su questa descrizione. Usa gli anni di esperienza citati. Se i ruoli indicati sono meno di 2, aggiungi una voce da completare con azienda e periodo come segnaposto. Includi:
- Esperienze lavorative dettagliate con descrizioni di 3-5 frasi
- Almeno 10 skill tecniche e soft skills pertinenti
- Un summary professionale convincente di 3-4 frasi
- Istruzione, con segnaposto per ciò che non è indicato`;

  try {
    const first = await callAI(`${CV_SYSTEM_PROMPT}\n\n${userPrompt}`, { maxTokens: 4000, temperature: 0.7, lang, source: prompt });
    if (first) {
      const parsed = JSON.parse(first) as Record<string, unknown>;
      if (isSubstantialCV(parsed)) return parsed;
    }
    // Retry: il primo tentativo era troppo stringato, chiedi esplicitamente di espandere.
    console.warn("CV generato troppo stringato, retry con richiesta di espansione.");
    const retry = await callAI(
      `${CV_SYSTEM_PROMPT}\n\n${userPrompt}\n\nIMPORTANTE: la bozza precedente era troppo corta. ESPANDI ogni sezione fino ai minimi richiesti (250+ parole totali, descrizioni da 3-5 frasi, minimo 10 skill), sempre senza inventare numeri, aziende o date.`,
      { maxTokens: 4000, temperature: 0.7, lang, source: prompt }
    );
    if (!retry) return null;
    const parsedRetry = JSON.parse(retry) as Record<string, unknown>;
    return isSubstantialCV(parsedRetry) ? parsedRetry : null;
  } catch (error) {
    console.error("Error generating CV with AI:", error);
    return null;
  }
}

/**
 * Estrae i campi di un CV esistente (PDF/DOCX/export LinkedIn) senza
 * inventare nulla: e' un import, non una riscrittura.
 */
export async function extractCVWithAI(text: string): Promise<Record<string, unknown> | null> {
  const prompt = `Sei un parser di curriculum. Dal testo qui sotto (un CV o l'export PDF di un profilo LinkedIn, in qualsiasi lingua) estrai i dati in JSON.

REGOLE:
- Copia FEDELMENTE: non inventare, non riassumere, non aggiungere risultati o metriche. Campo assente = stringa vuota o lista vuota.
- Mantieni la lingua originale del testo.
- Una voce di "experience" per ogni ruolo, dalla piu' recente. "description" = attivita' e risultati del ruolo, un punto per riga.
- "skills", "languages", "certifications": voci separate da virgola.
- Sezioni che non rientrano (progetti, volontariato, pubblicazioni, premi...) vanno in "customSections".

Struttura ESATTA:
{
  "personalInfo": { "name": "", "email": "", "phone": "", "city": "" },
  "summary": "",
  "experience": [{ "role": "", "company": "", "period": "", "description": "" }],
  "education": [{ "degree": "", "school": "", "year": "" }],
  "skills": "",
  "languages": "",
  "certifications": "",
  "customSections": [{ "title": "", "entries": [{ "title": "", "subtitle": "", "period": "", "description": "" }] }]
}

RISPONDI SOLO CON IL JSON.

=== TESTO DEL CV ===
${text.slice(0, 15000)}`;

  try {
    const raw = await callAI(prompt, { maxTokens: 4000, temperature: 0.1 });
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (error) {
    console.error("Error extracting CV with AI:", error);
    return null;
  }
}

/** Traduce i testi del CV (stessa struttura JSON in ingresso e in uscita). null se l'AI fallisce. */
export async function translateCVWithAI(content: Record<string, unknown>, targetLanguage: string): Promise<Record<string, unknown> | null> {
  const prompt = `Traduci in ${targetLanguage} questo curriculum in formato JSON.

REGOLE:
- Traduci solo i VALORI testuali, mai le chiavi. Stessa struttura e stesso numero di voci in ogni lista.
- Traduzione professionale e naturale, come la scriverebbe un recruiter madrelingua: niente calchi.
- NON tradurre nomi propri: persone, aziende, universita', prodotti, tecnologie. Lascia invariati email e "id".
- Nei periodi traduci solo le parole (es. "Oggi" -> "Present"), non le date.
- Non aggiungere, togliere o abbellire contenuti.

RISPONDI SOLO CON IL JSON.

${JSON.stringify(content)}`;

  try {
    const raw = await callAI(prompt, { maxTokens: 6000, temperature: 0.2 });
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (error) {
    console.error("Error translating CV with AI:", error);
    return null;
  }
}

export async function generateCoverLetterWithAI({
  cv,
  jobDescription,
  company = "",
  role = "",
  market = "italia",
  name = "",
  lang,
}: {
  cv: Record<string, unknown>;
  jobDescription?: string;
  company?: string;
  role?: string;
  market?: string;
  name?: string;
  lang?: string;
}): Promise<{ coverLetter: string; applicationEmail: string } | null> {
  const marketGuidance: Record<string, string> = {
    italia: "tono professionale, diretto e concreto; usa il Lei solo se l'azienda lo usa; firma con nome e recapiti.",
    europa: "tono internazionale, misurato e orientato alle competenze; lingua dell'offerta.",
    usa: "conciso, orientato ai risultati e sicuro; mai piu di una pagina; evidenzia impatto misurabile.",
  };

  const prompt = `Sei un esperto di candidature professionali. Scrivi una cover letter personalizzata e una email di candidatura ancorate ALL'ESPERIENZA REALE del candidato.

Dati del candidato:
Nome: ${name || "Il Candidato"}
Esperienze: ${JSON.stringify((cv.experience as Array<Record<string, unknown>>) || [])}
Competenze: ${(cv.skills as string) || "N/A"}
Istruzione: ${JSON.stringify((cv.education as Array<Record<string, unknown>>) || [])}
Profilo: ${(cv.summary as string) || "N/A"}

Offerta di lavoro:
Azienda: ${company || "l'azienda"}
Ruolo: ${role || "il ruolo"}
Job Description: ${jobDescription || "N/A"}
Mercato: ${market} (${marketGuidance[market] || marketGuidance.italia})

Requisiti della cover letter:
1. Deve citare 2-3 esperienze/risultati REALI del candidato, in modo specifico (azienda, ruolo, impatto), non generico.
2. Deve collegare ogni esperienza citata ai requisiti dell'offerta.
3. Massimo 200 parole, tono ${marketGuidance[market] || marketGuidance.italia}.
4. Non inventare: niente numeri, risultati, responsabilità o competenze che non siano nei dati del candidato. Se un requisito dell'offerta non è coperto, non dire che lo è. Niente segnaposto: ciò che manca si omette.

Rispondi SOLO in formato JSON:
{
  "coverLetter": "<cover letter completa, con saluto iniziale e firma con il nome del candidato>",
  "applicationEmail": "<email di candidatura breve: oggetto + corpo + firma>"
}`;

  try {
    const response = await callAI(prompt, { maxTokens: 1500, temperature: 0.6, lang, source: `${JSON.stringify(cv)} ${jobDescription || ""}` });
    if (!response) return null;
    const parsed = JSON.parse(response);
    if (!parsed.coverLetter || !parsed.applicationEmail) return null;
    return { coverLetter: parsed.coverLetter, applicationEmail: parsed.applicationEmail };
  } catch (error) {
    console.error("Error generating cover letter with AI:", error);
    return null;
  }
}

export interface NegotiationResult {
  emailSubject: string;
  emailBody: string;
  talkingPoints: string[];
  counterProposal: string;
  benchmarks: string[];
}

export async function negotiateOfferWithAI({
  company = "",
  role = "",
  salary = "",
  profile = "",
  points = "",
  market = "italia",
  lang,
}: {
  company?: string;
  role?: string;
  salary?: string;
  profile?: string;
  points?: string;
  market?: string;
  lang?: string;
}): Promise<NegotiationResult | null> {
  const benchmarkHints: Record<string, string> = {
    italia: "riferimenti a Glassdoor Italia, LinkedIn Salary, Levels.fyi per il ruolo, la seniority e la citta",
    europa: "benchmark di mercato europei per il ruolo e il paese (Glassdoor, Levels.fyi, LinkedIn Salary)",
    usa: "salary bands USA da Levels.fyi, Glassdoor e compensazioni di mercato per citta e seniority",
  };

  const prompt = `Sei un negoziatore di offerte di lavoro esperto, con una solida conoscenza dei benchmark di mercato (${benchmarkHints[market] || benchmarkHints.italia}).

Offerta ricevuta:
Azienda: ${company || "N/A"}
Ruolo: ${role || "N/A"}
Compenso offerto: ${salary || "N/A"}

Profilo del candidato (esperienze/skill rilevanti): ${profile || "N/A"}

Punti che il candidato vuole negoziare (es. RAL, bonus, equity, ferie, remote, budget formazione): ${points || "compenso complessivo e benefit"}

Genera:
1. Un'email di negoziazione professionale e assertiva (mai aggressiva) in italiano, che:
   - ringrazia e mostra entusiasmo per il ruolo
   - propone un range di compenso ragionevole rispetto a quello offerto e al profilo, senza citare statistiche o fonti
   - elenca 1-2 punti di negoziazione oltre alla RAL (bonus, equity, benefit, remote)
   - chiude con apertura al dialogo
2. 4-5 talking points da usare in una call di negoziazione.
3. Una proposta controfferta sintetica (una riga).
4. 2-3 dati di mercato da cercare prima della call, dicendo dove trovarli. Non scrivere cifre di mercato: non le conosci.

Rispondi SOLO in formato JSON:
{
  "emailSubject": "<oggetto email>",
  "emailBody": "<corpo email completo>",
  "talkingPoints": ["<punto 1>", "<punto 2>", "<punto 3>", "<punto 4>"],
  "counterProposal": "<proposta in una riga>",
  "benchmarks": ["<dato da cercare e dove 1>", "<dato da cercare e dove 2>"]
}`;

  try {
    const response = await callAI(prompt, { maxTokens: 2000, temperature: 0.6, lang });
    if (!response) return null;
    const parsed = JSON.parse(response);
    if (!parsed.emailSubject || !parsed.emailBody) return null;
    return {
      emailSubject: parsed.emailSubject,
      emailBody: parsed.emailBody,
      talkingPoints: Array.isArray(parsed.talkingPoints) ? parsed.talkingPoints : [],
      counterProposal: parsed.counterProposal || "",
      benchmarks: Array.isArray(parsed.benchmarks) ? parsed.benchmarks : [],
    };
  } catch (error) {
    console.error("Error negotiating offer with AI:", error);
    return null;
  }
}

export interface OnboardingPlan {
  headline: string;
  profileSummary: string;
  skillGap: Array<{ skill: string; action: string }>;
  roadmap: Array<{ phase: string; weeks: string; goal: string; actions: string[] }>;
  cvTips: string[];
  interviewPrep: string[];
  salaryBenchmark: string;
  nextActions: Array<{ label: string; href: string }>;
}

export async function generateOnboardingPlan({
  answers,
  lang = "it",
}: {
  answers: Record<string, unknown>;
  lang?: string;
}): Promise<OnboardingPlan | null> {
  const en = lang === "en";
  const prompt = en
    ? `You are a senior tech career coach specialized in IT hiring (frontend, backend, data, AI, DevOps, UX).
Candidate data (JSON): ${JSON.stringify(answers)}

Build a DETAILED, PERSONALIZED plan for tech/IT companies:
1. "headline": one motivating sentence naming target role and goal.
2. "profileSummary": 2-3 sentences assessing starting point vs goal.
3. "skillGap": 3-5 entries { skill, action } — missing skills for the target role with a concrete action each.
4. "roadmap": exactly 3 phases { phase, weeks (e.g. "1-2"), goal, actions (3-4 concrete actions each) }.
5. "cvTips": 3-4 specific CV fixes for this profile.
6. "interviewPrep": 3-4 interview preparation points (STAR, live coding, system design as relevant).
7. "salaryBenchmark": one realistic salary range line for role/market/seniority.
8. "nextActions": exactly 3 entries { label, href } using ONLY these hrefs: "/dashboard/create?mode=ai", "/analyze", "/dashboard/interview", "/dashboard/discover", "/dashboard/job-search", "/dashboard/assistant".

Be specific and grounded in the candidate's data. No generic filler.
Reply ONLY with JSON in this exact shape:
{
  "headline": "...",
  "profileSummary": "...",
  "skillGap": [{ "skill": "...", "action": "..." }],
  "roadmap": [{ "phase": "...", "weeks": "...", "goal": "...", "actions": ["...", "..."] }],
  "cvTips": ["...", "..."],
  "interviewPrep": ["...", "..."],
  "salaryBenchmark": "...",
  "nextActions": [{ "label": "...", "href": "..." }]
}`
    : `Sei un career coach senior specializzato in assunzioni tech/IT (frontend, backend, data, AI, DevOps, UX).
Dati del candidato (JSON): ${JSON.stringify(answers)}

Costruisci un piano DETTAGLIATO e PERSONALIZZATO per aziende tech/informatiche:
1. "headline": una frase motivante che nomina ruolo target e obiettivo.
2. "profileSummary": 2-3 frasi che valutano punto di partenza vs obiettivo.
3. "skillGap": 3-5 voci { skill, action } — skill mancanti per il ruolo con azione concreta ciascuna.
4. "roadmap": esattamente 3 fasi { phase, weeks (es. "1-2"), goal, actions (3-4 azioni concrete ciascuna) }.
5. "cvTips": 3-4 correzioni specifiche al CV per questo profilo.
6. "interviewPrep": 3-4 punti di preparazione colloqui (STAR, live coding, system design secondo il ruolo).
7. "salaryBenchmark": una riga con range salariale realistico per ruolo/mercato/seniority.
8. "nextActions": esattamente 3 voci { label, href } usando SOLO questi href: "/dashboard/create?mode=ai", "/analyze", "/dashboard/interview", "/dashboard/discover", "/dashboard/job-search", "/dashboard/assistant".

Sii specifico e ancorato ai dati del candidato. Niente riempitivo generico.
Rispondi SOLO con il JSON in questa forma esatta:
{
  "headline": "...",
  "profileSummary": "...",
  "skillGap": [{ "skill": "...", "action": "..." }],
  "roadmap": [{ "phase": "...", "weeks": "...", "goal": "...", "actions": ["...", "..."] }],
  "cvTips": ["...", "..."],
  "interviewPrep": ["...", "..."],
  "salaryBenchmark": "...",
  "nextActions": [{ "label": "...", "href": "..." }]
}`;

  try {
    const response = await callAI(prompt, { maxTokens: 3500, temperature: 0.6 });
    if (!response) return null;
    const parsed = JSON.parse(response) as OnboardingPlan;
    if (!parsed.headline || !Array.isArray(parsed.roadmap) || parsed.roadmap.length === 0) return null;
    return parsed;
  } catch (error) {
    console.error("Error generating onboarding plan:", error);
    return null;
  }
}

export interface TargetQuestion {
  q: string;
  area: "code" | "experience" | "skills";
}

export async function generateTargetQuestions({
  company,
  role,
  lang = "it",
}: {
  company: string;
  role: string;
  lang?: string;
}): Promise<TargetQuestion[] | null> {
  const en = lang === "en";
  const prompt = en
    ? `You are a tech hiring expert. Company: "${company}". Target role: "${role}".
Write EXACTLY 5 assessment questions as JSON: 2 hands-on coding questions ("code") adapted to the role, 2 on real experience ("experience"), 1 on skills/tools ("skills"). Concrete, role-appropriate, no trivia. Language: English.
Reply ONLY with JSON: { "questions": [{ "q": "...", "area": "code" }] }. Area must be one of: code, experience, skills.`
    : `Sei un esperto di hiring tech. Azienda: "${company}". Ruolo target: "${role}".
Scrivi ESATTAMENTE 5 domande di valutazione in JSON: 2 pratiche di codice ("code") sul ruolo, 2 su esperienza reale ("experience"), 1 su skill/strumenti ("skills"). Concrete e adeguate al ruolo, niente quiz nozionistici. Lingua: italiano.
Rispondi SOLO con il JSON: { "questions": [{ "q": "...", "area": "code" }] }. Area solo: code, experience, skills.`;

  try {
    const response = await callAI(prompt, { maxTokens: 1500, temperature: 0.6 });
    if (!response) return null;
    const parsed = JSON.parse(response) as { questions: TargetQuestion[] };
    if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) return null;
    return parsed.questions.slice(0, 6).filter((q) => q.q);
  } catch (error) {
    console.error("Error generating target questions:", error);
    return null;
  }
}

export interface TargetPlan {
  fitSummary: string;
  fitScore: number;
  gaps: Array<{ area: string; why: string; action: string }>;
  prepPlan: Array<{ week: string; focus: string; actions: string[] }>;
  interviewProcess: string[];
  expectedQuestions: string[];
  resources: Array<{ label: string; href: string }>;
}

export async function generateTargetPlan({
  company,
  role,
  companyContext,
  profile,
  qa,
  lang = "it",
}: {
  company: string;
  role: string;
  companyContext: Record<string, unknown>;
  profile: Record<string, unknown>;
  qa: Array<{ q: string; a: string }>;
  lang?: string;
}): Promise<TargetPlan | null> {
  const en = lang === "en";
  const prompt = en
    ? `You are an honest tech career coach. Build an ENTRY PLAN for this candidate at "${company}" as "${role}".
COMPANY (general profile only: type, headquarters, typical hiring process. We have no data on open roles, stack or salaries: say so in fitSummary and advise checking the official careers site):
${JSON.stringify(companyContext).slice(0, 3000)}
CANDIDATE (real data only): ${JSON.stringify(profile).slice(0, 4000)}
ASSESSMENT ANSWERS: ${JSON.stringify(qa).slice(0, 4000)}

HONESTY RULES (mandatory): ground every claim in the data above; never invent candidate experience, company steps beyond the typical process given, or salary numbers not in context. fitScore must reflect real gaps (weak answers or missing stack = score below 60). If data is thin, say what is missing instead of guessing.
Build: 1. "fitSummary": 2-3 honest sentences. 2. "fitScore": 0-100. 3. "gaps": 3-4 { area, why, action }. 4. "prepPlan": 4 weeks { week ("1".."4"), focus, actions (3 each) }. 5. "interviewProcess": steps for this company type. 6. "expectedQuestions": 4-5 likely questions. 7. "resources": exactly 3 { label, href } using ONLY: "/dashboard/create?mode=ai", "/analyze", "/dashboard/interview", "/dashboard/discover", "/dashboard/assistant".
Reply ONLY with JSON in this exact shape:
{ "fitSummary": "...", "fitScore": 0, "gaps": [{ "area": "...", "why": "...", "action": "..." }], "prepPlan": [{ "week": "1", "focus": "...", "actions": ["..."] }], "interviewProcess": ["..."], "expectedQuestions": ["..."], "resources": [{ "label": "...", "href": "..." }] }`
    : `Sei un career coach tech onesto. Costruisci un PIANO DI INGRESSO per questo candidato in "${company}" come "${role}".
AZIENDA (solo profilo generale: tipologia, sede, processo di selezione tipico. Non abbiamo dati su ruoli aperti, stack o stipendi: dillo in fitSummary e invita a controllare il sito carriere ufficiale):
${JSON.stringify(companyContext).slice(0, 3000)}
CANDIDATO (solo dati reali): ${JSON.stringify(profile).slice(0, 4000)}
RISPOSTE AL QUESTIONARIO: ${JSON.stringify(qa).slice(0, 4000)}

REGOLE DI ONESTÀ (obbligatorie): ogni affermazione ancorata ai dati sopra; mai inventare esperienze del candidato, step aziendali oltre il processo tipico fornito, o numeri salariali non presenti. fitScore coerente con i gap reali (risposte deboli o stack mancante = sotto 60). Se i dati sono pochi, dichiara cosa manca invece di indovinare.
Costruisci: 1. "fitSummary": 2-3 frasi oneste. 2. "fitScore": 0-100. 3. "gaps": 3-4 { area, why, action }. 4. "prepPlan": 4 settimane { week ("1".."4"), focus, actions (3 ciascuna) }. 5. "interviewProcess": step per questa tipologia. 6. "expectedQuestions": 4-5 domande probabili. 7. "resources": esattamente 3 { label, href } usando SOLO: "/dashboard/create?mode=ai", "/analyze", "/dashboard/interview", "/dashboard/discover", "/dashboard/assistant".
Rispondi SOLO con il JSON in questa forma esatta:
{ "fitSummary": "...", "fitScore": 0, "gaps": [{ "area": "...", "why": "...", "action": "..." }], "prepPlan": [{ "week": "1", "focus": "...", "actions": ["..."] }], "interviewProcess": ["..."], "expectedQuestions": ["..."], "resources": [{ "label": "...", "href": "..." }] }`;

  try {
    const response = await callAI(prompt, { maxTokens: 3500, temperature: 0.5 });
    if (!response) return null;
    const parsed = JSON.parse(response) as TargetPlan;
    if (!parsed.fitSummary || !Array.isArray(parsed.prepPlan) || parsed.prepPlan.length === 0) return null;
    return parsed;
  } catch (error) {
    console.error("Error generating target plan:", error);
    return null;
  }
}

export async function analyzeCVWithAI(
  cvText: string,
  jobDescription?: string,
  lang?: string
): Promise<Record<string, unknown> | null> {
  const prompt = `Sei un esperto selezionatore IT (Tech Recruiter) e sistema ATS.
Analizza questo CV rispetto a questa Job Description.

REGOLE DI ACCURATEZZA (obbligatorie):
- Ogni punto di forza e ogni miglioramento DEVONO riferirsi a contenuti REALI del CV (cita aziende, ruoli, skill o frasi presenti nel testo). Vietato generico ("migliora la formattazione" senza dire cosa e dove).
- I punteggi devono essere coerenti tra loro e con il giudizio: un CV senza metriche non può superare 70 in atsScore; un CV senza keyword dell'offerta non può superare 60 in jobMatchScore.
- "missingKeywords" deve contenere SOLO termini presenti nella Job Description e assenti nel CV.
- "rewrittenBullets" devono riscrivere esperienze REALI del CV (stessa azienda/ruolo), mai inventarne di nuove.
- ${FACTS_RULE}
- Se non è fornita alcuna Job Description, valuta il CV in assoluto e metti jobMatchScore a null.

Restituisci l'analisi ESCLUSIVAMENTE in formato JSON con questa esatta struttura:
{
  "score": <numero da 0 a 100 che valuta il match complessivo>,
  "atsScore": <numero da 0 a 100 che valuta quanto il CV è ben formattato per gli ATS (sezioni chiare, risultati misurabili)>,
  "contentScore": <numero da 0 a 100 che valuta la completezza e ricchezza dei contenuti (esperienze, competenze, istruzione)>,
  "writingScore": <numero da 0 a 100 che valuta la qualità della scrittura (verbi d'azione, chiarezza, grammatica, bullet quantificati)>,
  "readinessScore": <numero da 0 a 100 che valuta quanto il CV è pronto per l'invio (contatti, profilo, esperienza, lingue, metriche)>,
  "jobMatchScore": <numero da 0 a 100 che indica la sovrapposizione delle competenze>,
  "overall": "<Una frase breve (max 15 parole) che riassume il giudizio sul CV>",
  "strengths": ["<punto di forza 1>", "<punto di forza 2>", "<punto di forza 3>"],
  "improvements": [
    {
      "area": "<nome area, es: Esperienze, Competenze, Risultati>",
      "impact": "<Alto, Medio o Basso>",
      "description": "<Descrizione del problema e come risolverlo (breve)>"
    }
  ],
  "atsChecks": [
    {
      "label": "Risultati quantificati",
      "passed": <true o false>,
      "fix": "<Come migliorare>"
    },
    {
      "label": "Keyword mirate",
      "passed": <true o false>,
      "fix": "<Come migliorare>"
    }
  ],
  "matchedKeywords": ["<keyword1>", "<keyword2>"],
  "missingKeywords": ["<keyword mancante 1>", "<keyword mancante 2>"],
  "rewrittenBullets": [
    "<Riscrivi un'esperienza del CV in formato Azione + Strumento + Risultato>",
    "<Riscrivi un'altra esperienza in formato STAR>"
  ],
  "review": "<Un paragrafo (max 40 parole) che offre una revisione generale e costruttiva.>"
}

JOB DESCRIPTION:
${jobDescription || "Nessuna Job Description fornita. Fai un'analisi generale del CV."}

CV TESTO ESTRATTO:
${cvText.substring(0, 4000)}

RISPONDI SOLO CON IL JSON. NESSUN ALTRO TESTO.`;

  try {
    const response = await callAI(prompt, { maxTokens: 3000, temperature: 0.3, lang, source: `${cvText} ${jobDescription || ""}` });
    if (!response) return null;
    return JSON.parse(response);
  } catch (error) {
    console.error("Error connecting to AI Provider:", error);
    return null;
  }
}
