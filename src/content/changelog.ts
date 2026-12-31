export type ChangeKind = "new" | "improved" | "fixed";

type ReleaseText = { title: string } & Partial<Record<ChangeKind, string[]>>;

export interface Release {
  /** Data ISO: fa anche da ancora (`/changelog#2026-12-31`). */
  date: string;
  it: ReleaseText;
  en: ReleaseText;
}

/** Dalla piu' recente. Solo cambiamenti che chi usa Curriculuxe puo' vedere. */
export const releases: Release[] = [
  {
    date: "2026-12-31",
    it: {
      title: "Un editor completo per il tuo CV",
      new: [
        "Modifichi il CV direttamente nella pagina, con salvataggio automatico, annulla e storico delle versioni.",
        "Scarichi il CV in PDF o DOCX.",
        "Importi un CV da PDF, DOCX o dall'esportazione di LinkedIn.",
        "Traduci il CV in sei lingue e duplichi quelli che vuoi adattare.",
        "Riordini le sezioni, ne aggiungi di tue e inserisci una foto.",
        "Condividi il CV con un link pubblico, che puoi spegnere quando vuoi.",
        "Colleghi AgentCloud e passi un CV a un agente, senza inviare nome, contatti e foto.",
        "Elimini l'account e tutti i dati dalle impostazioni, senza doverci scrivere.",
        "Scegli tu se attivare le statistiche, dal nuovo avviso sui cookie.",
        "Documentazione completa e questo changelog, in italiano e in inglese.",
        "Dalle impostazioni gestisci l'abbonamento: carta, fatture e disdetta.",
        "Sei CV in 3D fanno da sfondo ad accesso e registrazione.",
        "Una guida spiega come fare un curriculum con l'AI, con un prompt da copiare.",
      ],
      improved: [
        "Se l'AI non risponde, il credito torna sul tuo saldo.",
        "Se l'AI è occupata, la richiesta viene ripetuta da sola.",
        "Con il piano annuale ricevi subito i crediti di tutti i 12 mesi.",
        "Tutta l'interfaccia è tradotta, compresi i testi che restavano in italiano.",
        "Le sessioni scadono dopo 7 giorni.",
        "Email e numeri di telefono vengono nascosti prima di inviare un testo all'AI.",
        "Un indicatore mostra quante pagine occupa il CV.",
      ],
      fixed: [
        "I PDF caricati per l'analisi vengono letti correttamente.",
        "Cambiare lingua nella dashboard non porta più a una pagina inesistente.",
        "Chi ha già un abbonamento attivo non può più acquistarne per errore un secondo.",
        "L'accesso funziona anche per chi ha un nome con lettere accentate.",
        "Il Career Market diceva che gli annunci erano verificati: erano esempi, e ora è scritto chiaramente. Lo stesso vale per gli stipendi.",
        "La pagina dei template mostra i 15 modelli reali e dice quali hanno una o due colonne.",
        "L'AI non inventa più numeri, aziende o contatti: dove manca un dato lascia uno spazio da completare.",
      ],
    },
    en: {
      title: "A complete editor for your CV",
      new: [
        "Edit your CV right on the page, with automatic saving, undo and version history.",
        "Download your CV as PDF or DOCX.",
        "Import a CV from PDF, DOCX or a LinkedIn export.",
        "Translate your CV into six languages and duplicate the ones you want to adapt.",
        "Reorder sections, add your own and include a photo.",
        "Share your CV with a public link you can turn off whenever you want.",
        "Link AgentCloud and hand a CV to an agent, without sending name, contact details or photo.",
        "Delete your account and all your data from settings, without writing to us.",
        "Choose whether to turn on statistics, from the new cookie notice.",
        "Full documentation and this changelog, in Italian and English.",
        "Manage your subscription from settings: card, invoices and cancellation.",
        "Six 3D CVs sit behind the sign-in and sign-up pages.",
        "A guide in Italian explains how to write a CV with AI, with a prompt to copy.",
      ],
      improved: [
        "If the AI does not answer, the credit goes back to your balance.",
        "If the AI is busy, the request is sent again automatically.",
        "On the yearly plan you get the credits for all 12 months right away.",
        "The whole interface is translated, including the text that stayed in Italian.",
        "Sessions expire after 7 days.",
        "Emails and phone numbers are hidden before a text is sent to the AI.",
        "An indicator shows how many pages your CV takes.",
      ],
      fixed: [
        "PDFs uploaded for analysis are read correctly.",
        "Changing language in the dashboard no longer leads to a missing page.",
        "If you already have an active subscription, you can no longer buy a second one by mistake.",
        "Signing in works for people with accented letters in their name.",
        "The Career Market said its postings were verified: they were samples, and it now says so clearly. The same goes for salaries.",
        "The templates page shows the 15 real templates and says which have one or two columns.",
        "The AI no longer makes up numbers, companies or contact details: where something is missing, it leaves a gap for you to fill.",
      ],
    },
  },
  {
    date: "2026-10-11",
    it: {
      title: "Risorse riscritte e una dashboard più ordinata",
      new: [
        "Otto guide complete, con esempi prima e dopo e una checklist da spuntare.",
        "Roadmap di carriera e progetti da portfolio, ognuno con la sua pagina.",
        "Stipendi indicativi, calcolati dagli annunci di esempio del Career Market.",
        "Impostazioni complete: preferenze di ricerca, animazioni ridotte, download dei dati.",
        "Un tour guidato presenta la dashboard al primo accesso.",
      ],
      improved: [
        "Le risorse si aprono dentro la dashboard, senza uscire dal tuo spazio di lavoro.",
        "La chat dell'assistente è stata ridisegnata.",
        "Il confronto con gli altri strumenti dice anche dove Curriculuxe non è la scelta giusta.",
      ],
    },
    en: {
      title: "Rewritten resources and a tidier dashboard",
      new: [
        "Eight full guides, with before and after examples and a checklist to tick off.",
        "Career roadmaps and portfolio projects, each with its own page.",
        "Indicative salaries, worked out from the sample postings in the Career Market.",
        "Complete settings: search preferences, reduced motion, data download.",
        "A guided tour introduces the dashboard on your first visit.",
      ],
      improved: [
        "Resources open inside the dashboard, so you stay in your workspace.",
        "The assistant chat has been redesigned.",
        "The comparison with other tools also says where Curriculuxe is not the right choice.",
      ],
    },
  },
  {
    date: "2026-10-10",
    it: {
      title: "Curriculuxe parla inglese",
      new: [
        "Versione inglese delle pagine principali.",
        "Chat accanto al CV: chiedi una modifica e la vedi applicata.",
      ],
      improved: ["Nella home e nella dashboard scrivi all'AI dallo stesso campo di testo."],
      fixed: ["L'accesso con Google torna a funzionare."],
    },
    en: {
      title: "Curriculuxe speaks English",
      new: [
        "English version of the main pages.",
        "A chat next to your CV: ask for a change and see it applied.",
      ],
      improved: ["The home page and the dashboard now share the same box for writing to the AI."],
      fixed: ["Signing in with Google works again."],
    },
  },
  {
    date: "2026-09-29",
    it: {
      title: "Un percorso, non solo un CV",
      new: [
        "Onboarding con un piano personale costruito sulle tue risposte.",
        "Assistente AI che conosce i tuoi CV e prepara quiz per i colloqui.",
        "Aziende target: un questionario e un piano di preparazione in 4 settimane.",
        "Dalla home puoi allegare il CV e scegliere il template prima di iniziare.",
      ],
      improved: [
        "Ogni piano ha limiti mensili chiari per versioni, lettere, colloqui e trattative.",
        "Le funzioni sul CV richiedono un account, così il lavoro resta salvato.",
      ],
    },
    en: {
      title: "A path, not just a CV",
      new: [
        "Onboarding with a personal plan built on your answers.",
        "An AI assistant that knows your CVs and prepares interview quizzes.",
        "Target companies: a questionnaire and a 4-week preparation plan.",
        "Attach your CV and pick a template from the home page before you start.",
      ],
      improved: [
        "Each plan has clear monthly limits for versions, letters, interviews and negotiations.",
        "CV features need an account, so your work stays saved.",
      ],
    },
  },
  {
    date: "2026-09-28",
    it: {
      title: "CV più ricchi, revisioni più precise",
      improved: [
        "I CV generati dall'AI hanno contenuti più sostanziosi.",
        "La revisione indica con più precisione cosa cambiare.",
        "Menu più corto e domande frequenti divise per categoria.",
        "Privacy e termini spiegano in dettaglio quali dati raccogliamo.",
      ],
      new: ["L'interfaccia riconosce la lingua del browser."],
    },
    en: {
      title: "Richer CVs, sharper reviews",
      improved: [
        "CVs generated by the AI have more substance.",
        "The review is more precise about what to change.",
        "A shorter menu, and frequent questions sorted by category.",
        "Privacy and terms explain in detail which data we collect.",
      ],
      new: ["The interface detects your browser language."],
    },
  },
  {
    date: "2026-09-18",
    it: {
      title: "Career Market e risorse gratuite",
      new: [
        "Career Market: annunci di esempio, consultabili anche senza account.",
        "Prime pagine di guide, roadmap, progetti, stipendi e template.",
        "Pagina dedicata al punteggio del CV.",
      ],
    },
    en: {
      title: "Career Market and free resources",
      new: [
        "Career Market: sample postings you can browse without an account.",
        "First pages for guides, roadmaps, projects, salaries and templates.",
        "A page dedicated to your resume score.",
      ],
    },
  },
  {
    date: "2026-08-19",
    it: {
      title: "Dall'annuncio alla trattativa",
      new: [
        "Discover: annunci di esempio con un punteggio di affinità da 0 a 100.",
        "Il punteggio del CV si divide in cinque dimensioni.",
        "Lettere di presentazione ed email di trattativa scritte con l'AI.",
        "Accesso con Google.",
      ],
      improved: ["Le pagine si adattano meglio a telefono e tablet."],
    },
    en: {
      title: "From the posting to the negotiation",
      new: [
        "Discover: sample postings with a 0 to 100 fit score.",
        "The CV score is split into five dimensions.",
        "Cover letters and negotiation emails written with the AI.",
        "Sign in with Google.",
      ],
      improved: ["Pages adapt better to phones and tablets."],
    },
  },
  {
    date: "2026-08-17",
    it: {
      title: "Nasce il nome Curriculuxe",
      new: ["Nuovo nome e nuova identità.", "Piani in abbonamento e crediti AI."],
    },
    en: {
      title: "The name Curriculuxe is born",
      new: ["New name and new identity.", "Subscription plans and AI credits."],
    },
  },
  {
    date: "2026-08-06",
    it: {
      title: "Prima versione con account e dashboard",
      new: ["Registrazione, accesso e uno spazio personale per i propri CV."],
    },
    en: {
      title: "First version with accounts and a dashboard",
      new: ["Sign-up, sign-in and a personal space for your CVs."],
    },
  },
];

export const changelogText = {
  it: {
    title: "Changelog di Curriculuxe",
    metaTitle: "Changelog: novità, miglioramenti e correzioni",
    description:
      "Le novità di Curriculuxe in ordine di data: funzioni nuove, miglioramenti e correzioni.",
    role: "Il curriculum del prodotto: cosa è cambiato, e quando.",
    profile: "Profilo",
    profileBody:
      "Aiuto chi cerca lavoro ad analizzare il CV, adattarlo a un annuncio e prepararsi al colloquio. Qui sotto ci sono solo i cambiamenti che puoi vedere usando il prodotto.",
    experience: "Esperienza",
    education: "Formazione",
    educationBody: "Prima riga di codice del progetto.",
    kinds: { new: "Nuovo", improved: "Migliorato", fixed: "Corretto" },
    askBefore: "Vuoi capire come funziona una di queste novità? La trovi nella ",
    askLink: "documentazione",
  },
  en: {
    title: "Curriculuxe changelog",
    metaTitle: "Changelog: new features, improvements and fixes",
    description: "What is new in Curriculuxe, by date: new features, improvements and fixes.",
    role: "The product's own resume: what changed, and when.",
    profile: "Profile",
    profileBody:
      "I help job seekers analyze their CV, tailor it to a posting and prepare for the interview. Below are only the changes you can see while using the product.",
    experience: "Experience",
    education: "Education",
    educationBody: "First line of code of the project.",
    kinds: { new: "New", improved: "Improved", fixed: "Fixed" },
    askBefore: "Want to know how one of these works? Read the ",
    askLink: "documentation",
  },
};
