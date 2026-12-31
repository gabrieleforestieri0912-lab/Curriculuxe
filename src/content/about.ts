export interface LoopStep {
  key: string;
  title: string;
  body: string;
}

export interface AboutContent {
  title: string;
  lead: string;
  missionTitle: string;
  missionBody: string[];
  loopTitle: string;
  loopIntro: string;
  loop: LoopStep[];
  principlesTitle: string;
  principles: { title: string; body: string }[];
  privacyTitle: string;
  privacyBody: string[];
  marketTitle: string;
  marketBody: string[];
  marketChecks: string[];
  makerTitle: string;
  makerBody: string;
  contactTitle: string;
  contactBody: string;
}

export const about: Record<"it" | "en", AboutContent> = {
  it: {
    title: "Chi siamo",
    lead:
      "Curriculuxe è un job search copilot per l'Italia e l'Europa: prepara la candidatura, la mostra insieme alle prove e ti lascia la decisione.",
    missionTitle: "Perché esiste",
    missionBody: [
      "Candidarsi online è diventato un lavoro da uomo. Ogni ruolo riceve centinaia di candidature, la maggior parte delle quali arriva identica. Chi legge ha trenta secondi per capire chi sei e cosa hai fatto.",
      "I generatori di CV con intelligenza artificiale hanno risolto il problema sbagliato: rendono veloce produrre un documento, non renderlo convincente. Il risultato è un mare di CV plausibili e intercambiabili.",
      "Curriculuxe lavora sull'altra parte: mantenere l'evidenza. Ogni modifica al CV è accompagnata dal frammento che la giustifica, ogni penalità di score mostra il testo che l'ha generata, e il tailoring non scrive mai sull'originale senza approvazione.",
    ],
    loopTitle: "Il Loop",
    loopIntro:
      "Cinque passaggi, sempre nello stesso ordine. Ogni passaggio produce un risultato che vedi prima di andare al successivo.",
    loop: [
      {
        key: "discover",
        title: "Discover",
        body:
          "Confronti il tuo profilo con annunci di esempio per capire quali ruoli ti somigliano, poi parti dall'annuncio vero che hai trovato.",
      },
      {
        key: "assess",
        title: "Scoring CV",
        body:
          "Carichi il CV e ottieni uno score da 0 a 100 su cinque dimensioni, con la prova di ogni penalità. Se un punto è stato tolto, vedi il testo che lo ha causato.",
      },
      {
        key: "tailor",
        title: "Tailoring",
        body:
          "Adatti il CV a quell'offerta mostrando un diff prima/dopo. Ogni modifica porta la keyword dell'offerta che la giustifica, e l'originale resta intatto.",
      },
      {
        key: "cover",
        title: "Cover letter",
        body:
          "Ogni frase generata deriva da un frammento del tuo CV. Se mancano fatti, la lettera lo dice invece di riempirsi di risultati inventati.",
      },
      {
        key: "prepare",
        title: "Prep e negoziazione",
        body:
          "Simuli il colloquio con domande ancorate ai tuoi bullet e provi la trattativa su una fascia reale. Il simulatore non invia niente al posto tuo: prepara, poi decidi tu.",
      },
    ],
    principlesTitle: "I principi",
    principles: [
      {
        title: "Niente invio massivo di candidature",
        body:
          "Non esiste una funzione che manda il tuo CV a centinaia di aziende. Il mass apply è il modo più rapido per farsi ignorare da tutti: prepariamo, decidi tu.",
      },
      {
        title: "Niente esperienze inventate",
        body:
          "Analisi, punteggi e riscritture sono ancorati ai contenuti reali del tuo CV e citano aziende, ruoli e skill effettivi. L'AI propone, tu approvi.",
      },
      {
        title: "Human-in-the-loop sempre",
        body:
          "Nessuna scrittura avviene senza la tua approvazione. Il diff è mostrato prima, l'originale è recuperabile dopo.",
      },
      {
        title: "Evidenze al posto delle promesse",
        body:
          "Ogni penalità dello score mostra il testo che l'ha causata. Quando un contenuto è solo un esempio, lo scriviamo.",
      },
    ],
    privacyTitle: "Come trattiamo i dati del tuo CV",
    privacyBody: [
      "Il CV che carichi è salvato su un database europeo. Il testo passa dal nostro fornitore AI, senza email e numero di telefono, per produrre il risultato richiesto. Curriculuxe non lo vende e non lo usa per addestrare modelli.",
      "Gli analisi del Career Market sono pubblici e non contengono dati personali. Le pagine che richiedono un account, come la dashboard, sono dietro login.",
      "Puoi chiedere accesso ai tuoi dati o la cancellazione completa in qualsiasi momento scrivendo dalla pagina contatti.",
    ],
    marketTitle: "Cosa trovi nel Career Market",
    marketBody: [
      "Il Career Market contiene annunci di esempio scritti da noi. Servono a vedere come il tuo CV si confronta con le richieste tipiche di un ruolo.",
      "Per una candidatura vera, incolla l'annuncio che hai trovato: l'analisi e le versioni del CV lavorano su quel testo.",
    ],
    marketChecks: [
      "Non sono posizioni aperte e non ci si può candidare",
      "Le aziende sono descritte in modo generico, senza nomi reali",
      "Gli stipendi sono indicativi, non rilevati sul mercato",
    ],
    makerTitle: "Chi crea Curriculuxe",
    makerBody: "Curriculuxe è creato da Vertex Startup, che sviluppa anche AgentCloud. I due prodotti si parlano: colleghi il tuo account e passi un CV a un agente.",
    contactTitle: "Parliamo",
    contactBody:
      "Domande, segnalazioni o richieste di cancellazione dei dati: scrivici dalla pagina contatti. Rispondiamo in italiano e in inglese.",
  },
  en: {
    title: "About us",
    lead:
      "Curriculuxe is a job-search copilot for Italy and Europe: it prepares the application, shows it together with the evidence, and leaves the decision to you.",
    missionTitle: "Why it exists",
    missionBody: [
      "Applying online has become a job in itself. Every role receives hundreds of applications, most of them identical. The person reading has thirty seconds to work out who you are and what you have done.",
      "AI resume generators solved the wrong problem: they make producing a document fast, not convincing. The result is a sea of plausible, interchangeable resumes.",
      "Curriculuxe works on the other side: keeping the evidence. Every change is attached to the snippet that justifies it, every score penalty shows the text that caused it, and tailoring never writes to the original without approval.",
    ],
    loopTitle: "The loop",
    loopIntro:
      "Five steps, always in the same order. Each step produces a result you see before moving to the next one.",
    loop: [
      {
        key: "discover",
        title: "Discover",
        body:
          "Compare your profile with sample postings to see which roles suit you, then start from the real posting you found.",
      },
      {
        key: "assess",
        title: "Resume scoring",
        body:
          "Upload your resume and get a 0-100 score across five dimensions, with the proof behind every penalty.",
      },
      {
        key: "tailor",
        title: "Tailoring",
        body:
          "Adapt the resume to that posting with a before/after diff. Every change carries the posting keyword that justifies it, and the original stays untouched.",
      },
      {
        key: "cover",
        title: "Cover letter",
        body:
          "Every generated sentence derives from a snippet of your resume. If facts are missing, the letter says so instead of inventing results.",
      },
      {
        key: "prepare",
        title: "Prep and negotiation",
        body:
          "Practise the interview with questions anchored to your bullets, and rehearse negotiation on a real band. The simulator never sends anything on your behalf.",
      },
    ],
    principlesTitle: "Principles",
    principles: [
      {
        title: "No mass applying",
        body:
          "There is no button that sends your resume to hundreds of companies. We prepare; you decide.",
      },
      {
        title: "No invented experience",
        body:
          "Analyses, scores and rewrites are anchored to the real content of your resume. The AI proposes, you approve.",
      },
      {
        title: "Human in the loop, always",
        body:
          "Nothing is written without your approval. The diff is shown first, the original stays recoverable.",
      },
      {
        title: "Evidence over promises",
        body:
          "Every score penalty shows the text that caused it. When something is only an example, we say so.",
      },
    ],
    privacyTitle: "How we handle your CV data",
    privacyBody: [
      "The CV you upload is stored on a European database. The text goes through our AI provider, without your email and phone number, to produce the result you asked for. Curriculuxe does not sell it or use it to train models.",
      "Career Market analyses are public and contain no personal data. Pages that require an account, like the dashboard, sit behind login.",
      "You can request access to your data or full deletion at any time from the contact page.",
    ],
    marketTitle: "What the Career Market contains",
    marketBody: [
      "The Career Market contains sample postings we wrote. They show how your resume compares with the typical requirements of a role.",
      "For a real application, paste the posting you found: the analysis and the resume versions work on that text.",
    ],
    marketChecks: [
      "They are not open positions and you cannot apply to them",
      "Companies are described generically, without real names",
      "Salaries are indicative, not measured on the market",
    ],
    makerTitle: "Who makes Curriculuxe",
    makerBody: "Curriculuxe is made by Vertex Startup, which also builds AgentCloud. The two work together: link your account and hand a CV to an agent.",
    contactTitle: "Get in touch",
    contactBody:
      "Questions, reports or deletion requests: write from the contact page. We reply in English.",
  },
};