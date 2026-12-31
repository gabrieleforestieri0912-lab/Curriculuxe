export type DocBlock =
  | { p: string }
  | { steps: string[] }
  /** Coppie termine / spiegazione. */
  | { list: [string, string][] }
  | { note: string }
  /** Tabella di prezzi e limiti, letta dai valori usati dal server. */
  | { plans: true };

export interface DocSection {
  id: string;
  title: string;
  blocks: DocBlock[];
  /** Porta alla parte del prodotto descritta nella sezione. */
  open?: { label: string; href: string };
}

interface DocsText {
  title: string;
  metaTitle: string;
  metaDescription: string;
  lead: string;
  indexLabel: string;
  help: { before: string; link: string };
  changes: { before: string; link: string };
  plansTable: {
    caption: string;
    feature: string;
    price: string;
    credits: string;
    tailoring: string;
    coverLetter: string;
    behavioral: string;
    negotiation: string;
    targets: string;
    none: string;
  };
  sections: DocSection[];
}

export const docs: Record<"it" | "en", DocsText> = {
  it: {
    title: "Documentazione",
    metaTitle: "Documentazione: come funziona Curriculuxe",
    metaDescription:
      "Come analizzare un CV, crearlo, adattarlo a un annuncio e prepararsi al colloquio con Curriculuxe. Crediti, limiti dei piani, dati e problemi comuni.",
    lead: "Come usare Curriculuxe, dalla prima analisi del CV alla trattativa sull'offerta. Ogni sezione si legge da sola: parti da quella che ti serve.",
    indexLabel: "In questa pagina",
    help: { before: "Non hai trovato la risposta? ", link: "Scrivici dalla pagina contatti" },
    changes: { before: "Per sapere cosa è cambiato di recente, ", link: "leggi il changelog" },
    plansTable: {
      caption: "Crediti e limiti sono mensili, con due eccezioni: i 3 crediti del piano Free arrivano una volta sola, alla registrazione, e le aziende target si contano in totale.",
      feature: "Cosa include",
      price: "Prezzo al mese",
      credits: "Crediti AI",
      tailoring: "Versioni per un annuncio",
      coverLetter: "Lettere scritte dall'AI",
      behavioral: "Risposte di colloquio valutate",
      negotiation: "Strategie di trattativa",
      targets: "Aziende target in totale",
      none: "No",
    },
    sections: [
      {
        id: "start",
        title: "Primi passi",
        blocks: [
          { p: "Ti serve un account: puoi crearlo con email e password o con Google. Il piano gratuito include 3 crediti AI per provare e non chiede una carta." },
          {
            steps: [
              "Registrati e rispondi alle domande iniziali: servono a costruire il tuo piano personale.",
              "Analizza il CV che hai già, oppure creane uno nuovo.",
              "Incolla un annuncio che ti interessa e crea una versione del CV per quell'offerta.",
              "Segna la candidatura come inviata e preparati al colloquio.",
            ],
          },
          { p: "La lingua si cambia dal selettore nella barra in alto o dalle impostazioni. L'interfaccia è in italiano e in inglese; guide, stipendi e Career Market sono solo in italiano." },
        ],
        open: { label: "Crea un account", href: "/register" },
      },
      {
        id: "analysis",
        title: "Analizzare un CV",
        blocks: [
          {
            steps: [
              "Carica il file in PDF, DOCX o TXT, oppure incolla il testo.",
              "Se hai un annuncio in mente, incollalo: l'analisi confronta il CV con quell'offerta.",
              "Avvia l'analisi e leggi il punteggio, le parole chiave e i suggerimenti.",
            ],
          },
          { p: "Il punteggio va da 0 a 100 e riassume cinque dimensioni. Il match con l'offerta conta solo se incolli un annuncio." },
          {
            list: [
              ["Leggibilità ATS", "Quanto è facile per un software di selezione leggere sezioni, contatti e testo."],
              ["Qualità dei contenuti", "Se il testo è abbastanza ricco e ci sono esperienze, competenze e istruzione."],
              ["Scrittura", "Frasi che iniziano con un verbo d'azione, risultati con numeri e un profilo sviluppato."],
              ["Match con l'offerta", "Quante richieste dell'annuncio trovano riscontro nel CV."],
              ["Prontezza", "Se contatti, profilo, esperienze, istruzione, competenze e lingue ci sono tutti."],
            ],
          },
          { p: "Insieme al punteggio trovi le parole chiave presenti e quelle mancanti, frasi riscritte, una lettera di presentazione e un'email di candidatura. Il report dell'analisi si scarica in PDF, DOC o TXT." },
          { note: "Il punteggio è una stima di Curriculuxe, non il voto di un'azienda. Aggiungi una parola chiave mancante solo se descrive qualcosa che sai fare davvero." },
        ],
        open: { label: "Analizza un CV", href: "/dashboard/analyze" },
      },
      {
        id: "create",
        title: "Creare un CV",
        blocks: [
          { p: "Puoi partire in tre modi. Il template si sceglie tra 15 e si cambia quando vuoi." },
          {
            list: [
              ["Con l'AI", "Descrivi il tuo profilo o incolla un annuncio e ricevi un CV completo. Costa 1 credito."],
              ["A mano", "Compili le sezioni una alla volta: dati personali, profilo, esperienze, istruzione, competenze, lingue e certificazioni. Non usa crediti."],
              ["Da un file", "In «I miei CV» premi «Importa CV» e carica un PDF, un DOCX o il PDF esportato da LinkedIn, fino a 4 MB. Costa 1 credito; senza crediti usiamo una lettura più semplice e gratuita, da ricontrollare con più attenzione."],
            ],
          },
          { p: "Più dettagli scrivi, meno l'AI deve generalizzare: indica ruolo, anni, strumenti e risultati con i numeri che hai. Rileggi sempre il testo e correggi ciò che non corrisponde alla tua esperienza." },
        ],
        open: { label: "Crea un CV", href: "/dashboard/create" },
      },
      {
        id: "edit",
        title: "Modificare, scaricare e condividere",
        blocks: [
          { p: "Apri un CV da «I miei CV» e premi «Modifica». Le modifiche si salvano da sole un secondo dopo che smetti di scrivere." },
          {
            list: [
              ["Annulla e ripeti", "Torni indietro o avanti di un passo, anche dopo una modifica della chat."],
              ["Storico versioni", "Salvi una versione e la ripristini quando vuoi. Ne restano fino a 30 per CV, e una si salva da sola prima delle modifiche."],
              ["Sezioni", "Le riordini e ne aggiungi di nuove, per esempio progetti, volontariato o pubblicazioni."],
              ["Foto", "È facoltativa. Il template ATS non la mostra, perché i software di selezione la scartano."],
              ["Lunghezza", "Sotto l'anteprima vedi quante pagine A4 occupa il CV."],
              ["Scaricare", "«Scarica PDF» apre la finestra di stampa: scegli «Salva come PDF». «Scarica DOCX» crea un file per Word."],
              ["Tradurre", "Crei una copia in italiano, inglese, spagnolo, francese, tedesco o portoghese. Costa 1 credito, restituito se la traduzione non riesce."],
              ["Duplicare", "Ottieni una copia da adattare, senza toccare l'originale."],
              ["Link pubblico", "Attivi un indirizzo da mandare a chi vuoi. Lo spegni o ne crei uno nuovo in qualsiasi momento."],
            ],
          },
          { note: "Chi ha il link pubblico vede il CV completo, compresi email e telefono. Attivalo solo quando ti serve." },
        ],
        open: { label: "Apri i tuoi CV", href: "/dashboard/cvs" },
      },
      {
        id: "chat",
        title: "Modificare il CV con la chat",
        blocks: [
          { p: "Quando apri un CV salvato trovi una chat accanto all'anteprima. Scrivi cosa vuoi cambiare, per esempio «rendi il profilo più breve» o «aggiungi TypeScript alle competenze», e il CV si aggiorna. Ogni messaggio costa 1 credito." },
          { note: "Le modifiche della chat si salvano subito. Se non ti convincono, premi «Annulla» sopra l'anteprima." },
        ],
        open: { label: "Apri i tuoi CV", href: "/dashboard/cvs" },
      },
      {
        id: "versions",
        title: "Adattare il CV a un annuncio",
        blocks: [
          {
            steps: [
              "Apri il CV e vai a «Versione per candidatura».",
              "Scrivi azienda e ruolo, scegli il mercato e incolla l'annuncio.",
              "Premi «Crea versione mirata».",
              "Confronta profilo, competenze ed esperienze proposte con quelle attuali.",
              "Se ti convincono, premi «Applica al CV».",
            ],
          },
          { p: "Finché non premi «Applica al CV», il tuo CV non cambia. La versione resta tra le candidature salvate, con le parole chiave mancanti e le competenze da valutare." },
          { note: "«Applica al CV» sostituisce profilo, competenze ed esperienze del CV aperto; con «Annulla» torni al testo di prima. Le versioni non usano crediti, ma contano nel limite mensile del piano." },
        ],
        open: { label: "Apri i tuoi CV", href: "/dashboard/cvs" },
      },
      {
        id: "applications",
        title: "Lettera, email e stato della candidatura",
        blocks: [
          { p: "Ogni versione include una bozza di lettera e di email. Con «Genera cover letter con AI» ne ottieni una scritta sull'annuncio, al costo di 1 credito." },
          { note: "La lettera scritta dall'AI non viene salvata: copiala prima di chiudere o ricaricare la pagina." },
          { p: "In «I miei CV» assegni a ogni CV uno stato: bozza, inviato, colloquio, offerta, rifiutato o accettato. Curriculuxe non invia candidature al posto tuo: lo stato lo aggiorni tu." },
        ],
        open: { label: "Aggiorna le candidature", href: "/dashboard/cvs" },
      },
      {
        id: "interview",
        title: "Prepararsi a colloquio e trattativa",
        blocks: [
          {
            list: [
              ["Colloqui", "Indica il ruolo, rispondi alle domande e ricevi un commento con punti di forza, cose da migliorare e una risposta riscritta con il metodo STAR. Ogni risposta valutata costa 1 credito; serve un piano a pagamento."],
              ["Trattativa", "Inserisci azienda, ruolo e compenso offerto. Ricevi un'email, i punti da usare in chiamata e una controproposta. Costa 1 credito."],
            ],
          },
          { p: "Controlla le cifre suggerite prima di usarle: confrontale con fonti aggiornate per il tuo ruolo e la tua città." },
        ],
        open: { label: "Allenati a un colloquio", href: "/dashboard/interview" },
      },
      {
        id: "search",
        title: "Scegliere dove candidarsi",
        blocks: [
          {
            list: [
              ["Career Market", "Annunci di esempio con cui confrontare il tuo CV, consultabili anche senza account. Non sono posizioni aperte."],
              ["Discover", "Da 5 a 10 annunci di esempio con un punteggio di affinità da 0 a 100 e i motivi. Usa il tuo CV più recente, oppure il profilo che scrivi tu. Non usa crediti."],
              ["Aziende target", "Scegli un'azienda e un ruolo, rispondi al questionario e ricevi un piano di 4 settimane. Costa 1 credito per le domande e 1 per il piano; senza crediti ricevi una versione standard."],
              ["Assistente AI", "Atlas conosce i tuoi CV, le analisi e il tuo piano. Puoi chiedergli un consiglio o un quiz per il colloquio. Costa 1 credito a messaggio."],
            ],
          },
          { p: "Dalle impostazioni scegli mercato, seniority e solo lavoro remoto: Discover parte da quelle preferenze." },
        ],
        open: { label: "Apri Discover", href: "/dashboard/discover" },
      },
      {
        id: "agentcloud",
        title: "Passare un CV ad AgentCloud",
        blocks: [
          { p: "AgentCloud è la piattaforma di agenti AI di Vertex Startup, che crea anche Curriculuxe. Se colleghi i due account, un agente può lavorare sul tuo CV: scrivere un post LinkedIn, un messaggio per un recruiter o le domande di un colloquio." },
          {
            list: [
              ["Collegare", "Nelle impostazioni premi «Collega AgentCloud» e dai il consenso sul loro sito."],
              ["Usare", "Apri un CV, premi «Passa a un agente», scegli l'agente e scrivi cosa deve fare."],
              ["Cosa inviamo", "Il contenuto del CV e la tua richiesta. Nome, contatti e foto restano su Curriculuxe."],
              ["Crediti", "Si usano quelli di AgentCloud, non quelli di Curriculuxe."],
              ["Scollegare", "Dalle impostazioni, oppure eliminando la chiave «Curriculuxe» dal tuo account AgentCloud."],
            ],
          },
          { note: "La risposta dell'agente non viene salvata e non modifica il CV: copiala prima di chiudere la finestra." },
        ],
        open: { label: "Apri le impostazioni", href: "/dashboard/settings" },
      },
      {
        id: "credits",
        title: "Crediti, piani e limiti",
        blocks: [
          { p: "Un credito paga una richiesta all'AI: un'analisi, un CV generato, un messaggio in chat. Se l'AI non risponde, il credito non viene scalato o ti viene restituito. Alcune funzioni hanno anche un limite di utilizzi al mese, che dipende dal piano." },
          { plans: true },
          { p: "I limiti ripartono il primo giorno del mese. Con il pagamento annuale il prezzo mensile è più basso e ricevi subito i crediti di 12 mesi. Se ti bastano pochi crediti, puoi comprarne 10 senza abbonarti." },
          { p: "Se hai un abbonamento, carta, fatture e disdetta si gestiscono da «Abbonamento, pagamento e fatture» nelle impostazioni, sulla pagina sicura di Stripe." },
        ],
        open: { label: "Confronta i piani", href: "/pricing" },
      },
      {
        id: "account",
        title: "Account e dati",
        blocks: [
          {
            list: [
              ["Scaricare i dati", "Dalle impostazioni ottieni un file JSON con tutto ciò che è legato al tuo account: CV, analisi, aziende target, piano personale e pagamenti."],
              ["Cancellare l'account", "Lo fai dalle impostazioni, scrivendo la tua email per conferma. CV, analisi, crediti e abbonamento si eliminano subito e non si recuperano: scarica prima i dati che ti servono."],
              ["Dati su questo dispositivo", "«Cancella dati locali» rimuove preferenze e cache dal browser. I CV salvati nell'account restano."],
              ["Nome ed email", "Il nome si modifica dalle impostazioni. L'email di accesso non si può cambiare."],
              ["Cookie", "Le statistiche partono solo se le accetti. Cambi idea da «Preferenze cookie» in fondo alle pagine pubbliche."],
              ["Animazioni", "«Riduci animazioni» ferma i movimenti decorativi."],
            ],
          },
          { p: "La sessione dura 7 giorni, poi ti chiediamo di accedere di nuovo. Quali dati raccogliamo e perché è spiegato nella privacy policy." },
        ],
        open: { label: "Leggi la privacy policy", href: "/privacy" },
      },
      {
        id: "help",
        title: "Se qualcosa non funziona",
        blocks: [
          {
            list: [
              ["Il PDF non viene letto", "Probabilmente è una scansione, cioè un'immagine senza testo. Carica il DOCX o incolla il testo."],
              ["Vedo un'analisi di base", "I crediti sono finiti o l'AI non era disponibile. L'analisi di base è gratuita: puoi riprovare più tardi o ricaricare."],
              ["Ho raggiunto il limite del piano", "Hai crediti, ma hai usato tutte le richieste mensili di quella funzione. Aspetta il mese nuovo o passa a un piano superiore."],
              ["Non ricordo la password", "Il recupero automatico non c'è ancora. Scrivici dalla pagina contatti."],
              ["Ho pagato e non vedo i crediti", "Ricarica la pagina dopo qualche minuto. Se mancano ancora, scrivici con la data del pagamento e l'email dell'account, mai con i dati della carta."],
              ["Voglio collegare ChatGPT o Claude", "Il collegamento è in arrivo e oggi non è attivo."],
            ],
          },
        ],
        open: { label: "Contattaci", href: "/contatti" },
      },
    ],
  },
  en: {
    title: "Documentation",
    metaTitle: "Documentation: how Curriculuxe works",
    metaDescription:
      "How to analyze a CV, create one, tailor it to a posting and prepare for the interview with Curriculuxe. Credits, plan limits, data and common problems.",
    lead: "How to use Curriculuxe, from the first CV analysis to negotiating the offer. Each section stands on its own: start with the one you need.",
    indexLabel: "On this page",
    help: { before: "Did not find the answer? ", link: "Write to us from the contact page" },
    changes: { before: "To see what changed recently, ", link: "read the changelog" },
    plansTable: {
      caption: "Credits and limits are monthly, with two exceptions: the 3 credits on the Free plan arrive only once, at sign-up, and target companies are counted in total.",
      feature: "What is included",
      price: "Price per month",
      credits: "AI credits",
      tailoring: "Versions for a posting",
      coverLetter: "Letters written by the AI",
      behavioral: "Interview answers reviewed",
      negotiation: "Negotiation strategies",
      targets: "Target companies in total",
      none: "No",
    },
    sections: [
      {
        id: "start",
        title: "Getting started",
        blocks: [
          { p: "You need an account: create it with email and password or with Google. The free plan includes 3 AI credits to try things out and does not ask for a card." },
          {
            steps: [
              "Sign up and answer the opening questions: they build your personal plan.",
              "Analyze the CV you already have, or create a new one.",
              "Paste a posting you like and create a version of your CV for that offer.",
              "Mark the application as sent and prepare for the interview.",
            ],
          },
          { p: "Change language from the selector in the top bar or from settings. The interface is in Italian and English; guides, salaries and the Career Market are in Italian only." },
        ],
        open: { label: "Create an account", href: "/register" },
      },
      {
        id: "analysis",
        title: "Analyzing a CV",
        blocks: [
          {
            steps: [
              "Upload a PDF, DOCX or TXT file, or paste the text.",
              "If you have a posting in mind, paste it: the analysis compares your CV with that offer.",
              "Start the analysis and read the score, the keywords and the suggestions.",
            ],
          },
          { p: "The score goes from 0 to 100 and sums up five dimensions. The match with the offer counts only if you paste a posting." },
          {
            list: [
              ["ATS readability", "How easily hiring software can read your sections, contacts and text."],
              ["Content quality", "Whether there is enough text, with experience, skills and education."],
              ["Writing", "Sentences that start with an action verb, results with numbers and a developed profile."],
              ["Match with the offer", "How many of the posting's requirements appear in your CV."],
              ["Readiness", "Whether contacts, profile, experience, education, skills and languages are all there."],
            ],
          },
          { p: "Next to the score you find the matched and missing keywords, rewritten sentences, a cover letter and an application email. You can download the analysis report as PDF, DOC or TXT." },
          { note: "The score is an estimate by Curriculuxe, not a company's verdict. Add a missing keyword only if it describes something you can really do." },
        ],
        open: { label: "Analyze a CV", href: "/dashboard/analyze" },
      },
      {
        id: "create",
        title: "Creating a CV",
        blocks: [
          { p: "There are three ways to start. You choose from 15 templates and can change it whenever you want." },
          {
            list: [
              ["With AI", "Describe your profile or paste a posting and get a complete CV. It costs 1 credit."],
              ["By hand", "Fill in one section at a time: personal info, profile, experience, education, skills, languages and certifications. It uses no credits."],
              ["From a file", "In “My CVs” press “Import CV” and upload a PDF, a DOCX or the PDF exported from LinkedIn, up to 4 MB. It costs 1 credit; without credits we use a simpler, free reading that needs a closer check."],
            ],
          },
          { p: "The more detail you write, the less the AI has to generalize: give your role, years, tools and results with the numbers you have. Always read the text again and correct anything that does not match your experience." },
        ],
        open: { label: "Create a CV", href: "/dashboard/create" },
      },
      {
        id: "edit",
        title: "Editing, downloading and sharing",
        blocks: [
          { p: "Open a CV from “My CVs” and press “Edit”. Changes save on their own one second after you stop typing." },
          {
            list: [
              ["Undo and redo", "Go one step back or forward, even after a change made by the chat."],
              ["Version history", "Save a version and restore it whenever you want. Up to 30 are kept per CV, and one is saved on its own before your edits."],
              ["Sections", "Reorder them and add new ones, for example projects, volunteering or publications."],
              ["Photo", "It is optional. The ATS template does not show it, because hiring software discards it."],
              ["Length", "Below the preview you see how many A4 pages the CV takes."],
              ["Downloading", "“Download PDF” opens the print window: choose “Save as PDF”. “Download DOCX” creates a file for Word."],
              ["Translating", "Create a copy in Italian, English, Spanish, French, German or Portuguese. It costs 1 credit, given back if the translation fails."],
              ["Duplicating", "Get a copy to adapt, without touching the original."],
              ["Public link", "Turn on an address to send to anyone you like. Turn it off or create a new one at any time."],
            ],
          },
          { note: "Anyone with the public link sees the full CV, including email and phone. Turn it on only when you need it." },
        ],
        open: { label: "Open your CVs", href: "/dashboard/cvs" },
      },
      {
        id: "chat",
        title: "Editing your CV with the chat",
        blocks: [
          { p: "When you open a saved CV, there is a chat next to the preview. Write what you want to change, for example “make the profile shorter” or “add TypeScript to my skills”, and the CV updates. Each message costs 1 credit." },
          { note: "Changes made by the chat are saved right away. If you do not like them, press “Undo” above the preview." },
        ],
        open: { label: "Open your CVs", href: "/dashboard/cvs" },
      },
      {
        id: "versions",
        title: "Tailoring your CV to a posting",
        blocks: [
          {
            steps: [
              "Open the CV and go to “Application version”.",
              "Enter company and role, choose the market and paste the posting.",
              "Press “Create targeted version”.",
              "Compare the suggested profile, skills and experience with your current ones.",
              "If you like them, press “Apply to CV”.",
            ],
          },
          { p: "Until you press “Apply to CV”, your CV does not change. The version stays in your saved applications, with the missing keywords and the skills to consider." },
          { note: "“Apply to CV” replaces the profile, skills and experience of the open CV; “Undo” brings the earlier text back. Versions use no credits, but they count toward your plan's monthly limit." },
        ],
        open: { label: "Open your CVs", href: "/dashboard/cvs" },
      },
      {
        id: "applications",
        title: "Letter, email and application status",
        blocks: [
          { p: "Every version includes a draft letter and email. With “Generate cover letter with AI” you get one written for the posting, for 1 credit." },
          { note: "The letter written by the AI is not saved: copy it before you close or reload the page." },
          { p: "In “My CVs” you give each CV a status: draft, sent, interview, offer, rejected or accepted. Curriculuxe does not send applications for you: you update the status yourself." },
        ],
        open: { label: "Update your applications", href: "/dashboard/cvs" },
      },
      {
        id: "interview",
        title: "Preparing for interviews and negotiation",
        blocks: [
          {
            list: [
              ["Interviews", "Enter the role, answer the questions and get feedback with strengths, things to improve and an answer rewritten with the STAR method. Each reviewed answer costs 1 credit; you need a paid plan."],
              ["Negotiation", "Enter company, role and offered pay. You get an email, points to use on the call and a counter-offer. It costs 1 credit."],
            ],
          },
          { p: "Check the suggested figures before you use them: compare them with up-to-date sources for your role and city." },
        ],
        open: { label: "Practice an interview", href: "/dashboard/interview" },
      },
      {
        id: "search",
        title: "Choosing where to apply",
        blocks: [
          {
            list: [
              ["Career Market", "Sample postings to compare your CV with, which you can browse without an account. They are not open positions."],
              ["Discover", "From 5 to 10 sample postings with a 0 to 100 fit score and the reasons behind it. It uses your most recent CV, or the profile you write. It uses no credits."],
              ["Target companies", "Choose a company and a role, answer the questionnaire and get a 4-week plan. It costs 1 credit for the questions and 1 for the plan; without credits you get a standard version."],
              ["AI assistant", "Atlas knows your CVs, your analyses and your plan. Ask for advice or for an interview quiz. It costs 1 credit per message."],
            ],
          },
          { p: "In settings you choose market, seniority and remote work only: Discover starts from those preferences." },
        ],
        open: { label: "Open Discover", href: "/dashboard/discover" },
      },
      {
        id: "agentcloud",
        title: "Handing a CV to AgentCloud",
        blocks: [
          { p: "AgentCloud is the AI agent platform by Vertex Startup, which also makes Curriculuxe. If you link the two accounts, an agent can work on your CV: write a LinkedIn post, a message to a recruiter or interview questions." },
          {
            list: [
              ["Linking", "In settings press “Link AgentCloud” and give consent on their site."],
              ["Using it", "Open a CV, press “Hand to an agent”, pick the agent and write what it should do."],
              ["What we send", "The CV content and your request. Name, contact details and photo stay on Curriculuxe."],
              ["Credits", "It uses your AgentCloud credits, not your Curriculuxe ones."],
              ["Unlinking", "From settings, or by deleting the “Curriculuxe” key in your AgentCloud account."],
            ],
          },
          { note: "The agent's answer is not saved and does not change your CV: copy it before closing the window." },
        ],
        open: { label: "Open settings", href: "/dashboard/settings" },
      },
      {
        id: "credits",
        title: "Credits, plans and limits",
        blocks: [
          { p: "One credit pays for one request to the AI: an analysis, a generated CV, a chat message. If the AI does not answer, the credit is not charged or is given back. Some features also have a monthly number of uses, which depends on your plan." },
          { plans: true },
          { p: "Limits start again on the first day of the month. With yearly billing the monthly price is lower and you get the credits for 12 months right away. If you only need a few credits, you can buy 10 without subscribing." },
          { p: "If you have a subscription, manage your card, invoices and cancellation from “Subscription, payment and invoices” in settings, on Stripe's secure page." },
        ],
        open: { label: "Compare plans", href: "/pricing" },
      },
      {
        id: "account",
        title: "Account and data",
        blocks: [
          {
            list: [
              ["Download your data", "From settings you get a JSON file with everything linked to your account: CVs, analyses, target companies, personal plan and payments."],
              ["Delete your account", "Do it from settings, typing your email to confirm. CVs, analyses, credits and subscription are deleted right away and cannot be recovered: download the data you need first."],
              ["Data on this device", "“Clear local data” removes preferences and cache from the browser. CVs saved in your account stay."],
              ["Name and email", "You can change your name in settings. Your sign-in email cannot be changed."],
              ["Cookies", "Statistics start only if you accept them. Change your mind from “Cookie preferences” at the bottom of public pages."],
              ["Motion", "“Reduce motion” stops decorative movement."],
            ],
          },
          { p: "Your session lasts 7 days, then we ask you to sign in again. The privacy policy explains which data we collect and why." },
        ],
        open: { label: "Read the privacy policy", href: "/privacy" },
      },
      {
        id: "help",
        title: "If something does not work",
        blocks: [
          {
            list: [
              ["The PDF cannot be read", "It is probably a scan, which is an image without text. Upload the DOCX or paste the text."],
              ["I see a basic analysis", "You ran out of credits or the AI was not available. The basic analysis is free: try again later or top up."],
              ["I reached my plan's limit", "You have credits, but you used all the monthly requests for that feature. Wait for the new month or move to a higher plan."],
              ["I forgot my password", "There is no automatic recovery yet. Write to us from the contact page."],
              ["I paid and cannot see my credits", "Reload the page after a few minutes. If they are still missing, write to us with the payment date and your account email, never your card details."],
              ["I want to connect ChatGPT or Claude", "The connection is coming and is not active today."],
            ],
          },
        ],
        open: { label: "Contact us", href: "/contatti" },
      },
    ],
  },
};
