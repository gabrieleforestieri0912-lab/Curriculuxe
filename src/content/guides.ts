import type { Guide, GuideCategory } from "./types";

export const guides: Guide[] = [
  {
    slug: "curriculum-con-ai",
    title: "Come fare un curriculum con l'AI: guida",
    excerpt:
      "Cosa preparare, quale prompt usare e cosa controllare prima di inviare un CV scritto con l'intelligenza artificiale.",
    metaDescription:
      "Come fare un curriculum con l'AI in 5 passaggi: dati da preparare, prompt da copiare, adattamento all'annuncio ed errori da controllare prima dell'invio.",
    category: "cv",
    intro:
      "Per fare un curriculum con l'AI raccogli i tuoi dati reali, falli riscrivere all'AI, adatta il testo all'annuncio, scegli un modello semplice e controlla ogni riga prima di inviarlo. L'AI è veloce a scrivere, ma non sa cosa hai fatto: se non glielo dici, tende a riempire i vuoti con dettagli plausibili e falsi. Questa guida serve a evitarlo.",
    sections: [
      {
        id: "strumento",
        heading: "1. Quale strumento AI usare per il curriculum?",
        paragraphs: [
          "Un chatbot generico, come ChatGPT, Claude o Gemini, scrive e riscrive bene i testi, ma l'impaginazione resta a te. Un editor grafico parte dal modello e aggiunge qualche suggerimento di testo. Un generatore di curriculum AI, come Curriculuxe, tiene insieme testo, modello, confronto con l'annuncio e download.",
          "La scelta dipende da cosa ti manca. Se hai già un CV impaginato e vuoi solo frasi migliori, basta un chatbot. Se parti da zero o mandi molte candidature diverse, un generatore ti evita di copiare e incollare ogni volta.",
        ],
        bullets: [
          "Chatbot: adatto a riscrivere frasi, l'impaginazione la fai tu",
          "Editor grafico: adatto ai lavori creativi, attento alle colonne e alle icone",
          "Generatore di curriculum AI: adatto a partire da zero e ad adattare il CV a più annunci",
        ],
      },
      {
        id: "dati",
        heading: "2. Cosa devi preparare prima di iniziare?",
        paragraphs: [
          "La qualità del risultato dipende da quello che scrivi tu. Con una riga di descrizione l'AI può solo produrre attività tipiche di quel mestiere, uguali a quelle di tutti gli altri. Con dieci minuti di appunti disordinati ottieni un CV che parla di te.",
        ],
        bullets: [
          "Ruoli, nomi delle aziende, mese e anno di inizio e fine",
          "Tre cose concrete che facevi in ogni lavoro",
          "I numeri che ricordi con certezza: clienti serviti, persone coordinate, tempi ridotti",
          "Titoli di studio, certificazioni, lingue con il livello",
          "Il testo dell'annuncio a cui vuoi rispondere",
        ],
      },
      {
        id: "prompt",
        heading: "3. Quale prompt usare per scrivere il CV?",
        paragraphs: [
          "Un buon prompt contiene quattro cose: chi sei, cosa hai fatto, a quale annuncio rispondi e cosa l'AI non deve fare. L'ultima è quella che quasi tutti dimenticano. Chiedi in modo esplicito di non inventare e di segnare i dati mancanti, così li vedi subito.",
          "Questo prompt funziona in qualsiasi chatbot. In Curriculuxe non serve: la regola sui dati mancanti è già applicata a ogni testo e trovi spazi come [Nome azienda] da completare.",
        ],
        example: {
          label: "Dal prompt generico a quello utile",
          before: "Scrivimi un curriculum da cameriere.",
          after:
            "Scrivi il mio curriculum in italiano, massimo una pagina.\n\nEsperienze: [ruolo, azienda, date, tre attività per ogni lavoro]\nFormazione e lingue: [elenco]\nAnnuncio: [testo dell'annuncio]\n\nRegole: usa solo i dati che ti ho dato. Non inventare numeri, aziende o competenze. Se manca un'informazione scrivi [DA COMPLETARE]. Inizia ogni punto con un verbo e usa le parole dell'annuncio solo dove descrivono qualcosa che ho fatto davvero.",
          note: "Il secondo prompt è più lungo da scrivere, ma il risultato è tuo e non va rifatto da capo.",
        },
      },
      {
        id: "annuncio",
        heading: "4. Come adattare il curriculum a un annuncio con l'AI?",
        paragraphs: [
          "Incolla l'annuncio e chiedi quali requisiti compaiono già nel tuo CV e quali mancano. Poi dividi quelli mancanti in due gruppi: cose che sai fare e non hai scritto, e cose che non sai fare. Le prime vanno aggiunte con un esempio. Le seconde no, perché al colloquio te ne chiederanno conto.",
          "Se la candidatura passa da un portale, è probabile che un software, detto ATS, estragga il testo prima che lo legga una persona. Una sola colonna, sezioni con nomi comuni e testo selezionabile riducono il rischio che qualcosa si perda.",
        ],
      },
      {
        id: "controllo",
        heading: "5. Cosa controllare prima di inviare un CV scritto con l'AI?",
        paragraphs: [
          "Leggi il CV ad alta voce, una riga alla volta, e chiediti se sapresti raccontare quell'episodio a un colloquio. Se la risposta è no, la riga va corretta o tolta. È anche il modo più rapido per trovare le frasi che suonano finte.",
        ],
        bullets: [
          "Date, nomi delle aziende e titoli di studio sono esatti",
          "Ogni numero è vero e sai da dove viene",
          "Non restano spazi tra parentesi quadre da completare",
          "Hai tolto parole vuote come dinamico, proattivo e orientato ai risultati",
          "Email e telefono sono i tuoi e sono corretti",
        ],
      },
    ],
    checklist: [
      "Ho raccolto ruoli, date e attività reali",
      "Ho chiesto all'AI di non inventare e di segnare i dati mancanti",
      "Ho confrontato il CV con l'annuncio",
      "Ho riletto ogni riga e saprei spiegarla a voce",
      "Ho scaricato il PDF e verificato che il testo si possa selezionare",
    ],
    faq: [
      {
        q: "Si può fare un curriculum con l'AI gratis?",
        a:
          "Sì. I chatbot più diffusi hanno una versione gratuita. Curriculuxe ha un piano gratuito con 3 crediti AI, un CV attivo e il download in PDF, senza carta: generare un CV consuma un credito.",
      },
      {
        q: "I recruiter si accorgono se il CV è scritto con l'AI?",
        a:
          "Spesso notano i testi generici: frasi perfette, senza nomi, luoghi o episodi. Il problema di solito non è lo strumento, ma un contenuto che potrebbe valere per chiunque. Dettagli veri e verificabili risolvono la questione.",
      },
      {
        q: "Serve l'autorizzazione al trattamento dei dati nel CV?",
        a:
          "Per i CV inviati spontaneamente la legge italiana non richiede il consenso: lo dice l'articolo 111-bis del Codice privacy. Alcune aziende e molti bandi chiedono comunque la formula: se l'annuncio la richiede, aggiungila.",
      },
      {
        q: "È sicuro inserire i miei dati in uno strumento AI?",
        a:
          "Leggi la privacy policy e non inserire documenti d'identità, codice fiscale o dati sulla salute: nel CV non servono. Curriculuxe nasconde email e numero di telefono prima di inviare il testo al fornitore AI.",
      },
    ],
    sources: [
      {
        label: "Codice privacy, articolo 111-bis (testo su Brocardi.it)",
        href: "https://brocardi.it/codice-della-privacy/parte-ii/titolo-viii/capo-i/art111bis.html",
      },
    ],
    related: ["cv-ats-2026", "tailoring-jd"],
    publishedAt: "2026-12-31",
    updatedAt: "2026-12-31",
  },

  {
    slug: "cv-ats-2026",
    title: "CV ATS: le 5 verifiche che contano",
    excerpt:
      "I sistemi di tracciamento leggono il CV riga per riga. Cinque verifiche concrete per non farti scartare prima che una persona legga una riga.",
    metaDescription:
      "Le 5 verifiche per superare i filtri ATS: formato a colonna singola, keyword dell'offerta, metriche nei bullet, leggibilità e controllo finale. Con esempi prima/dopo.",
    category: "ats",
    intro:
      "Se un filtro automatico scarta il tuo CV, non è un giudizio sul tuo valore: è un errore di lettura. Un parser cerca sezioni con nomi riconoscibili, keyword che compaiono nel documento e una struttura che non gli si spezzi addosso. Questa guida segue quei cinque punti nell'ordine in cui conviene controllarli, perché il primo sbagliato rende inutile il resto.",
    sections: [
      {
        id: "formato",
        heading: "1. Formato: una colonna, niente tabelle",
        paragraphs: [
          "I parser leggono da sinistra a destra, riga per riga. Tabelle, colonne multiple, intestazioni grafiche e icone mandano in confusione l'estrazione: le tue esperienze finiscono nel campo sbagliato o spariscono del tutto, senza che tu veda nulla sul PDF che hai inviato.",
          "La regola pratica è semplice: se nel PDF le righe si leggono in ordine quando incolli il testo in un editor, il parser le leggerà uguale. I template di Curriculuxe sono a colonna singola per questo motivo, non per una questione estetica.",
        ],
        example: {
          label: "Come appare in un CV a due colonne",
          before:
            "ESPERIENZA PROFESSIONALE\n\nRuolo | Azienda | 2021-2024\nAnalista | Acme | Milano\n\nCOMPETENZE\nExcel, SQL, Python",
          after:
            "ESPERIENZA PROFESSIONALE\n\nAnalista — Acme, Milano (2021-2024)\n\nCOMPETENZE TECNICHE\n\nExcel, SQL, Python",
          note:
            "Nel testo incolla dal PDF la versione a due colonne perde l'associazione fra ruolo e date: il punteggio di parsing crolla anche se il documento è identico a occhio.",
        },
        bullets: [
          "Una sola colonna, sempre",
          "Niente tabelle per allineare le date",
          "Niente icone al posto delle intestazioni di sezione",
          "Nomi di sezione standard: il parser li riconosce",
        ],
      },
      {
        id: "keyword",
        heading: "2. Keyword: lo specchio dell'offerta, non la lista della spesa",
        paragraphs: [
          "L'errore più comune è copiare il proprio CV su quello di qualcun altro. Le keyword che contano sono quelle dell'offerta che stai leggendo in questo momento: il termine con cui l'azienda chiama la tua mansione, lo strumento che ha nel testo, la certificazione che richiede.",
          "Non serve infilare tutto: servono le keyword che descrivono davvero quello che sai. Un termine che non regge la domanda 'mostrami un esempio' in colloquio ti costa più di quanto rende.",
        ],
        bullets: [
          "Scegli 8-12 keyword dall'annuncio, non 40",
          "Usale dove descrivono un risultato, non in una riga generica",
          "Scrivi la sigla e la forma estesa almeno una volta: 'K8s (Kubernetes)'",
        ],
      },
      {
        id: "metriche",
        heading: "3. Metriche: ogni bullet deve avere un numero",
        paragraphs: [
          "Un bullet senza numero è un'affermazione. 'Automatizzato il reporting settimanale' dice che hai lavorato; 'automatizzato il reporting settimanale in Python, riducendo da 6 ore a 1' dice cosa hai prodotto. Il parser conta i numeri come indicatori di concretezza, e chi legge valuta la differenza.",
          "Il numero non deve essere inventato e non deve essere un round number di comodo. Se il dato non esiste, misuralo o scrivi il risultato in modo verificabile: 'su 12 clienti seguiti' è un numero onesto.",
        ],
        example: {
          label: "Stesso lavoro, due versioni",
          before: "Mi sono occupata del lancio di nuove funzionalità e della creazione di contenuti.",
          after:
            "Guidato il lancio di 3 funzionalità per 2 buyer persona, aumentando l'attivazione del 22% su 12.000 utenti.",
          note: "Azione, ambito, risultato. Tre elementi, un numero.",
        },
      },
      {
        id: "leggibilita",
        heading: "4. Leggibilità: se non lo leggi tu in 30 secondi, non lo leggerà nemmeno il recruiter",
        paragraphs: [
          "Il primo giro di lettura dura pochi secondi. In quel tempo il recruiter cerca tre cose: di che ruolo ti occupi, su cosa hai lavorato di recente e con quale risultato. Se queste tre risposte non sono in cima, il CV funziona ma non viene ricordato.",
          "Questo non ha a che fare con l'ATS, è il passaggio successivo. Un CV perfetto per il parser e illeggibile per una persona è un CV che non funziona.",
        ],
        bullets: [
          "Ruolo e anni di esperienza nelle prime due righe",
          "Tre esiti principali in evidenza, non undici",
          "Un CV per offerta: non usare lo stesso documento per ruoli diversi",
        ],
      },
      {
        id: "controllo",
        heading: "5. Controllo finale: rileggi il file, non il documento",
        paragraphs: [
          "L'ultimo controllo si fa sul testo estratto, non sul PDF aperto. Apri il file, incolla tutto in un editor di testo e leggi: è esattamente quello che vede il parser. Se ci sono colonne spezzate, righe fuori ordine o simboli residui, li trovi subito.",
          "Poi verifica la coerenza: stesse date fra offerta e LinkedIn, stesse tecnologie, nessun ruolo che non sai raccontare. E non inviare la stessa versione a offerte diverse: il tailoring è la verifica più economica che esista.",
        ],
        bullets: [
          "Incolla il testo del PDF in un editor e rileggilo",
          "Controlla che ogni tecnologia citata sia nel tuo curriculum reale",
          "Adatta il CV all'offerta prima di inviare",
        ],
      },
    ],
    checklist: [
      "CV a colonna singola, senza tabelle",
      "Nomi di sezione standard riconoscibili",
      "8-12 keyword dell'offerta presenti dove descrivono un risultato",
      "Almeno un numero in ogni bullet di esperienza",
      "Ruolo e risultati principali leggibili nei primi 10 secondi",
      "Testo del PDF incollato e riletto prima dell'invio",
      "Versione adattata all'offerta, non quella generica",
    ],
    faq: [
      {
        q: "I template a due colonne sono davvero un problema?",
        a:
          "Solo se il parser li legge male. Dipende dall'implementazione del sistema che ti legge e non puoi saperlo in anticipo. La scelta sicura resta una colonna: costa poco e non dipende dalla fortuna.",
      },
      {
        q: "Quante keyword servono?",
        a:
          "Dipende dalla lunghezza dell'annuncio, non da un numero magico. Di solito 8-12 termini coprono la parte tecnica di un'offerta reale; il rischio non è usarne poche, è usarne troppe che non descrivono il tuo lavoro.",
      },
      {
        q: "I simboli, le emoji e i grafici influiscono?",
        a:
          "Sì, quando sostituiscono informazione. Un'icona al posto di 'Email' o di 'Istruzione' è un simbolo che il parser non collega a nulla. Se l'icona è decorativa e il testo è già presente, non crea problemi.",
      },
    ],
    sources: [],
    related: ["tailoring-jd", "keyword-tailoring-ats"],
    publishedAt: "2026-06-18",
    updatedAt: "2026-10-01",
  },

  {
    slug: "tailoring-jd",
    title: "Adattare il CV a un'offerta senza inventare nulla",
    excerpt:
      "Il tailoring non è cambiare le parole: è riordinare la tua esperienza in funzione di ciò che quell'offerta chiede.",
    metaDescription:
      "Come adattare il CV a una job description senza inventare esperienze: 3 passi, esempi prima/dopo e il metodo per scegliere cosa cambiare.",
    category: "cv",
    intro:
      "Il tailoring è la singola azione che alza di più la risposta a una candidatura, ed è anche quella che più facilmente diventa una bugia. La regola è una sola: puoi cambiare l'ordine, l'evidenza e la/tagliare, non i fatti.",
    sections: [
      {
        id: "estrai",
        heading: "1. Estrai le keyword che contano, non tutte",
        paragraphs: [
          "Rileggi l'offerta e sottolinea i termini che ricorrono: la tecnologia principale, il modo in cui l'azienda nomina il ruolo, la responsabilità che compare più volte. Se un termine compare una volta sola fra 400 parole, è rumore.",
          "Ora confronta con il tuo CV: per ogni keyword trovi un esempio reale? Se sì, deve essere visibile in tre secondi. Se non sì, non aggiungerla.",
        ],
        bullets: [
          "Sottolinea i termini che ricorrono almeno due volte",
          "Per ciascuno chiediti: ho un esempio concreto?",
          "Se non hai l'esempio, il problema è nell'offerta, non nel CV",
        ],
      },
      {
        id: "riscrivi",
        heading: "2. Riscrivi tre bullet, non tutto il CV",
        paragraphs: [
          "Il tentativo di riscrivere ogni riga produce un CV peggiore: diventa incomprensibile e si perde il filo di quello che hai davvero fatto. Bastano tre bullet, scelti fra quelli che hanno più affinità con l'offerta.",
          "Il metodo è il formato Azione + Strumento + Risultato, con il risultato misurato. Se non hai il numero, il risultato si descrive in modo verificabile: il cliente, il perimetro, la frequenza.",
        ],
        example: {
          label: "Tailoring di un bullet su due offerte diverse",
          before: "Sviluppo di microservizi in Node.js.",
          after:
            "[Frontend] Refactoring di 4 microservizi Node.js su un monolite, riducendo il tempo di build da 22 a 6 minuti.\n[Backend] Estrazione di 4 microservizi Node.js per separare il ciclo di deploy, riducendo il tempo di build da 22 a 6 minuti.",
          note:
            "Stesso fatto, due inquadrature diverse. Non è una versione più vera dell'altra: è la stessa realtà vista dal punto di vista del lavoro richiesto.",
        },
      },
      {
        id: "salva",
        heading: "3. Una versione per offerta, mai sopra l'originale",
        paragraphs: [
          "Il documento di base non si tocca. Ogni candidatura parte da una copia con un nome che ricordi l'azienda: quando torni su quella stessa azienda fra tre mesi, sai esattamente cosa hai mandato.",
          "Questo vale perché ti serve per capire cosa funziona. Dopo dieci candidature con dieci versioni diverse, vedi quali modifiche hanno prodotto risposte.",
        ],
        bullets: [
          "Versione base intoccabile",
          "Una copia per offerta, con data nel nome",
          "Annota quale versione ha avuto risposta",
        ],
      },
    ],
    checklist: [
      "Le keyword ricorrenti dell'offerta sono visibili nel CV",
      "Ogni keyword scelta ha un esempio reale nel tuo curriculum",
      "Tre bullet riscritti in formato Azione + Strumento + Risultato",
      "Nessuna competenza aggiunta che non sai dimostrare",
      "L'originale è rimasto intatto",
      "La copia è salvata con il nome dell'azienda",
    ],
    faq: [
      {
        q: "Posso aggiungere una tecnologia che non ho usato ma che è richiesta?",
        a:
          "No, a meno che tu non intendiamo studiarla prima del colloquio. Metterla nel CV espone a una domanda a cui non sai rispondere, e la risposta peggiore che puoi dare è 'è nel mio CV ma non l'ho mai usata'.",
      },
      {
        q: "Devo riscrivere tutto il CV per ogni offerta?",
        a:
          "No. Riordina le sezioni in funzione dell'offerta e riscrivi tre bullet. Il resto resta com'e': se una versione richiede di stravolgere il documento, l'offerta è semplicemente di un altro tipo di lavoro.",
      },
    ],
    sources: [],
    related: ["keyword-tailoring-ats", "cv-ats-2026"],
    publishedAt: "2026-07-22",
    updatedAt: "2026-09-28",
  },

  {
    slug: "cover-letter-italia",
    title: "Cover letter in Italia: struttura ed errori",
    excerpt:
      "Quattro blocchi, tre errori che affossano la lettera, e la differenza di tono fra mercato italiano, europeo e americano.",
    metaDescription:
      "Come scrivere una cover letter per il mercato italiano: la struttura in 4 blocchi, un esempio completo, gli errori da evitare e come adattare il tono all'Europa e agli USA.",
    category: "cover-letter",
    intro:
      "In Italia la cover letter non è la norma, ma quando c'e' arriva perché l'azienda l'ha richiesta o perché il ruolo è aperto. In quel caso la leggete davvero. La lettera non aggiunge informazioni nuove: dice perché quella candidatura ti interessa.",
    sections: [
      {
        id: "struttura",
        heading: "1. Struttura in quattro blocchi",
        paragraphs: [
          "Nel primo blocco dici per quale ruolo ti candidi e perché quella specifica azienda. Il secondo dimostra, con un risultato, che sai fare il lavoro. Il terzo collega la tua esperienza ai requisiti dell'offerta. Il quarto chiude con disponibilità e modalità di contatto.",
          "Tieni la lettera sotto le 200 parole. Oltre quella soglia smetti di convincere e inizi a ripetere il CV.",
        ],
        example: {
          label: "Esempio completo, 168 parole",
          before: "",
          after:
            "Gentile team,\n\nmi candido per la posizione di Backend Engineer Node.js. Il motivo è preciso: il lavoro che descrivete richiede di tenere insieme affidabilità del servizio e rapidità di rilascio, e su questo ho un risultato che posso raccontare nel dettaglio.\n\nIn 4 anni ho lavorato su un servizio di pagamento che gestiva 40.000 operazioni al giorno. Ho separato la logica di riconciliazione dal servizio principale, riducendo gli incidenti notturni da 6 al mese a meno di uno.\n\nQuello che mi interessa del vostro ruolo è la parte di affidabilità: è il punto in cui ho imparato di più negli ultimi due anni, e vorrei continuare a lavorarci dentro.\n\nResto a disposizione per una conversazione.\n\nCordiali saluti,\n[Nome Cognome]",
          note:
            "Quattro blocchi, un solo risultato con numero, una ragione specifica per quell'azienda.",
        },
      },
      {
        id: "errori",
        heading: "2. I tre errori che affossano tutto",
        paragraphs: [
          "Il primo è il copia-incolla: se la prima riga si può cambiare con il nome di un'altra azienda, la lettera non è per quell'azienda. Il secondo è l'assenza di numeri: la lettera senza risultati misurati è un profilo generico come tanti.",
          "Il terzo è chiedere in modo esplicito il lavoro. La lettera dice perché sei adatto e lascia che sia l'azienda a decidere se ti assume: chiedere 'quando posso iniziare' nella prima riga sposta il baricentro su di te.",
        ],
      },
      {
        id: "mercati",
        heading: "3. Tono: Italia, Europa, Stati Uniti non sono la stessa cosa",
        paragraphs: [
          "In Italia la lettera più funzionare è sobria: dati, contesto, disponibilità. In Europa la stessa struttura va resa più esplicita sul perimetro del ruolo e, se l'azienda lo chiede, sul livello di lingua.",
          "Negli Stati Uniti la lettera è il punto in cui spieghi il motivo della candidatura in tre righe: perché quell'azienda, perché quel ruolo, perché adesso. Nessuna delle tre è facoltativa.",
        ],
        bullets: [
          "Italia: sobrio, dati, disponibilità",
          "Europa: espliciti sul perimetro del ruolo e sulla lingua",
          "USA: tre righe di motivazione specifica, nessuna ripetizione del CV",
        ],
      },
      {
        id: "email",
        heading: "4. L'email che accompagna la lettera",
        paragraphs: [
          "L'oggetto decide se l'email viene aperta: nome, ruolo, riferimento all'annuncio, niente frasi generiche. Il corpo contiene la lettera in tre o quattro paragrafi brevi, non un allegato da aprire.",
          "Se invii il CV in allegato, il nome del file deve essere leggibile: nome cognome, ruolo, azienda. Un file chiamato cv.pdf costringe chi riceve a indovinare di chi si tratta.",
        ],
      },
    ],
    checklist: [
      "Prima riga con ruolo e nome dell'azienda",
      "Almeno un risultato con numero",
      "Massimo 200 parole",
      "Nessuna frase copiabile su un'altra azienda",
      "Oggetto dell'email con ruolo e riferimento all'annuncio",
      "File del CV con nome leggibile nel formato nome-cognome-ruolo-azienda",
    ],
    faq: [
      {
        q: "La cover letter è obbligatoria in Italia?",
        a:
          "No. Nella maggior parte delle candidature non viene richiesta e inviare un documento in più senza che sia chiesto aggiunge lavoro a chi riceve. Quando è richiesta nell'annuncio, è il segnale che leggono.",
      },
      {
        q: "Poszo allegarla in PDF?",
        a:
          "Sì, e per la mail in un messaggio normale il formato testo è spesso preferibile, perché resta ricercabile e non introduce problemi di impaginazione. Il PDF ha senso solo se la richiesta è esplicita.",
      },
    ],
    sources: [],
    related: ["cv-senza-esperienza", "colloqui-star"],
    publishedAt: "2026-08-30",
    updatedAt: "2026-09-30",
  },

  {
    slug: "negoziazione-ral",
    title: "Negoziare la RAL: quando e come chiederla",
    excerpt:
      "Timing, script e leve. Perché si negozia solo a posteriori dell'offerta scritta e cosa dire nei primi due minuti.",
    metaDescription:
      "Guida alla negoziazione della retribuzione in Italia ed Europa: quando chiedere, come impostare la conversazione, script email e leve oltre la RAL.",
    category: "stipendi",
    intro:
      "La negoziazione non è il momento in cui chiedi 'quanto guadagno', è il momento in cui spieghi come stai usando il tempo e cosa ti mancherebbe per fare di più. Detto questo, il timing conta più della forma, e sbagliarlo costa più che sbagliare le parole.",
    sections: [
      {
        id: "timing",
        heading: "1. Timing: mai prima dell'offerta scritta",
        paragraphs: [
          "Fino a quando non hai un'offerta scritta, la tua posizione negoziale è debole: stai ipotizzando, loro stanno valutando. Negoziare in quel momento significa dare un segnale che potrebbe abbassare l'offerta invece di alzarla.",
          "Il momento giusto è alla consegna dell'offerta, e il momento successivo è alla scadenza del preavviso. Prima dell'offerta si parla di aspettative di compenso, che sono una cosa diversa: si dichiara la fascia cercata, non la si negozia.",
        ],
        bullets: [
          "Prima dell'offerta: dichiara la fascia cercata, non negoziare",
          "Alla consegna dell'offerta scritta: qui si apre",
          "Alla scadenza del preavviso: è l'ultimo momento utile",
        ],
      },
      {
        id: "script",
        heading: "2. Apertura: gratitudine, dati, proposta",
        paragraphs: [
          "L'apertura ha tre parti. Gratitudine per la fiducia, che non è cavalleria. Poi i dati: la tua esperienza rilevante e la fascia che ti risulta coerente con quel ruolo. Poi la proposta concreta, formulata come richiesta e non come ultimatum.",
          "'Non posso accettare' è una posizione debole. 'Sono motivato a firmare, su questo vorrei ragionare' è una posizione che apre una conversazione.",
        ],
        example: {
          label: "Apertura in tre parti",
          before:
            "Ho ricevuto l'offerta. Purtroppo il compenso non è in linea con le mie aspettative, quindi preferirevo rifiutare.",
          after:
            "Grazie per l'offerta, sono motivato dal progetto. Il ruolo copre bene la mia esperienza: negli ultimi 4 anni ho gestito il[lareostesso problema] con risultati concreti.\n\nIl compenso proposto è sotto la fascia che valuto per questo perimetro. Le chiedo se c'e' margine per portarlo a 48.000 euro.",
          note: "Stessa decisione di rinunciare, ma una conversazione aperta.",
        },
      },
      {
        id: "leve",
        heading: "3. Le leve oltre il numero",
        paragraphs: [
          "Il denaro non è l'unica variabile, ed è spesso quella meno negoziabile al primo giro. Le leve più efficaci sono la modalità di lavoro, la frequenza delle riunioni, il ruolo di tutoraggio, la data di inizio e la scadenza della proposta.",
          "Vale la pena sapere cosa vale davvero per te: è inutile trattare la proprietà del pc se per te il vero costo è il tragitto. Tratta quello che ti pesa, e chiedi quello che ti serve.",
        ],
        bullets: [
          "Modalità: remoto, ibrido con giorni definiti",
          "Perimetro: responsabilità reali oltre al titolo",
          "Tempo: date di ferie e formazione",
          "Scadenza: il tempo necessario per valutare davvero",
        ],
      },
      {
        id: "chiusura",
        heading: "4. Chiusura: dai dati, non dall'umore",
        paragraphs: [
          "Il momento in cui la trattativa si chiude è quello dei benchmark. Un numerico verificabile e condiviso vale più di qualunque argomento sul valore del mercato, che resta un'opinione.",
          "Raccogli gli stipendi indicati negli annunci veri del tuo ruolo e conserva i link. Le fasce della pagina Stipendi sono solo indicative: non usarle come prova. Un dato che l'altra parte può controllare vale più di una stima ricordata.",
        ],
      },
    ],
    checklist: [
      "Aspettative di compenso dichiarate PRIMA dell'offerta",
      "Negoziazione aperta solo con l'offerta scritta",
      "Apertura in tre parti: gratitudine, dati, proposta",
      "Almeno una leva non economica pronta",
      "Benchmark presi da fonti apribili, non da ricordi",
      "Scadenza chiesta se ti serve tempo",
    ],
    faq: [
      {
        q: "Posso chiedere più di quanto indicato nell'annuncio?",
        a:
          "Sì. La fascia in annuncio indica il budget previsto, non un tetto. La domanda concreta è se il ruolo offre un perimetro superiore a quello di chi era in posizione prima: se è così, il motivo per rivedere la cifra c'e'.",
      },
      {
        q: "Se dicono che il budget è fissato?",
        a:
          "Allora la leva si sposta: modalità, ruolo, benefit, scadenza. Chiedere due volte il numero quando la risposta è no è contrario a quello che hai appena detto tu su non insistere, e chi ascolta se ne accorge.",
      },
    ],
    sources: [],
    related: ["colloqui-star", "tailoring-jd"],
    publishedAt: "2026-09-25",
    updatedAt: "2026-10-06",
  },

  {
    slug: "colloqui-star",
    title: "Colloqui in stile STAR: rispondere con struttura",
    excerpt:
      "Situazione, Task, Azione, Risultato. Come usare lo schema STAR e cosa succede quando salti uno dei quattro passaggi.",
    metaDescription:
      "Metodo STAR per i colloqui comportamentali: le quattro fasi, esempi di risposte deboli e forti, e gli errori che fanno perdere il punto.",
    category: "colloqui",
    intro:
      "Il metodo STAR esiste perché i colloquatori hanno bisogno di valutare il processo, non solo il risultato. Una risposta che arriva subito al risultato sembra convincente ma non dimostra nulla, perché chi ascolta non sa come ci sei arrivato.",
    sections: [
      {
        id: "schema",
        heading: "1. Le quattro fasi, in ordine",
        paragraphs: [
          "Situazione: il contesto in due frasi. Dove, quando, perché. Se il contesto si diluisce per tre minuti l'interlocutore si perde, e la fase successiva non ha più senso.",
          "Task: il problema specifico che era tuo. Non il team's, tuo. Poi l'Azione: cosa hai fatto tu, in ordine, con il perché delle scelte. E infine il Risultato, con il numero.",
        ],
        bullets: [
          "Situazione: due frasi, il contesto",
          "Task: il problema tuo, in una frase",
          "Azione: cosa hai fatto e perché, in ordine",
          "Risultato: il numero, se esiste",
        ],
      },
      {
        id: "debole",
        heading: "2. Cosa rende debole una risposta",
        paragraphs: [
          "La risposta debole parte dal risultato e torna indietro, o usa il 'noi' per nascondere il proprio contributo. 'Abbiamo migliorato le conversioni del 22%' è una frase che può dire chiunque: quello che interessa è cosa hai deciso tu e cosa hai sacrificato per ottenerlo.",
          "Altra causa comune: la risposta troppo lunga. Tre minuti di risposta su una domanda da trenta secondi fanno perdere i minuti delle altre domande.",
        ],
        example: {
          label: "Stessa domanda, due risposte",
          before:
            "Siamo riusciti a migliorare le conversioni del 22% grazie a un lavoro di squadra sul funnel, con un progetto che ha coinvolto diverse persone e richiesto mesi di impegno.",
          after:
            "Situazione: il checkout aveva 4 passaggi e il 62% dei carrelli si abbandonava al secondo.\nTask: toccava a me ridurre l'abbandono senza alzare il tempo di pagamento.\nAzione: ho rimosso un passaggio e reso opzionale la creazione account, testando 3 varianti per due settimane.\nRisultato: abbandono dal 62% al 44%, conversione su 12.000 carrelli nel periodo di test.",
          note: "Stesso fatto raccontato. La prima versione non è verificabile.",
        },
      },
      {
        id: "preparazione",
        heading: "3. Preparazione: sei storie coprono il 90% delle domande",
        paragraphs: [
          "Non imparare risposte a singole domande: prepara sei storie e sappi raccontarle da tre angolazioni diversi. Conflitto con un collega, un errore che ha insegnato qualcosa, un risultato che ha sorpreso, una scelta tecnica contestata, una deadline stretta, una persona che hai fatto crescere.",
          "Scrivile su carta. A voce racconti delle storie diverse ogni volta, e la versione migliore si perde. Con un foglio leggi la struttura, non il testo.",
        ],
        bullets: [
          "Sei storie, non trenta risposte",
          "Tre angolazioni per ogni storia",
          "Scrivile: raccontare a voce cambia sempre qualcosa",
        ],
      },
      {
        id: "domande",
        heading: "4. Le domande che fai tu",
        paragraphs: [
          "Chiedere come misurano il successo del ruolo nei primi sei mesi è la domanda più utile che puoi fare: dice che ti interessa il risultato, non solo la scrivania. Chiedere anche cosa sta andando storto e su cosa si vorrebbe un contributo mostra che pensi in modo strutturato.",
          "Una domanda di chiusura che funziona bene: quale è la cosa che, se potessimo cambiarla, migliorerebbe questo lavoro nei prossimi sei mesi.",
        ],
      },
    ],
    checklist: [
      "Sei storie scritte, non pensate al momento",
      "Ogni storia raccontata in meno di 2 minuti",
      "Azione descritta al singolare: cosa hai fatto tu",
      "Risultato con un numero, o con un perimetro verificabile",
      "Una domanda sul modo in cui misurano il successo del ruolo",
      "Una domanda su cosa sta andando storto nel team",
    ],
    faq: [
      {
        q: "E se non ho un risultato numerico da citare?",
        a:
          "Non è un problema se descrivi il perimetro in modo verificabile: 'su 12 clienti', 'ogni settimana', 'in due settimane'. Il numero è la forma migliore di evidenza, non l'unica.",
      },
      {
        q: "Racconto anche i fallimenti?",
        a:
          "Sì, e ti conviene: la domanda su un errore è quasi sempre presente. Il formato è identico, cambia la conclusione: cosa hai capito e cosa hai cambiato dopo. Un fallimento senza apprendimento è solo un fallimento.",
      },
    ],
    sources: [],
    related: ["cover-letter-italia", "negoziazione-ral"],
    publishedAt: "2026-09-10",
    updatedAt: "2026-10-04",
  },

  {
    slug: "cv-senza-esperienza",
    title: "CV senza esperienza: cosa scrivere al posto delle esperienze",
    excerpt:
      "Primi lavori, stage, gap o cambiamento di campo: come costruire un CV credibile quando il reparto esperienze è vuoto.",
    metaDescription:
      "Come scrivere un CV quando non hai ancora esperienza lavorativa: cosa mettere al posto delle esperienze, come valorizzare progetti e formazione, con esempi.",
    category: "cv",
    intro:
      "Un CV senza esperienza non è un CV vuoto: è un documento che più di tutti deve dimostrare che sai fare qualcosa. Il reparto esperienze si riempie di progetti, formazione e lavoro non pagato, ma solo se sono reali e raccontati con lo stesso taglio di chi ha un lavoro da tre anni.",
    sections: [
      {
        id: "struttura",
        heading: "1. Sposta il peso sulla sezione giusta",
        paragraphs: [
          "Quando non hai esperienza lavorativa, il CV deve dire prima cosa sai fare. Il ruolo, le tecnologie e la disponibilità vanno nelle prime righe, prima che chi legge incontri un reparto vuoto e perda attenzione.",
          "La formazione va trattata come esperienza: un corso con progetto finale, una tesi, un tirocinio sono esperienze se hai prodotto qualcosa di verificabile.",
        ],
        bullets: [
          "Ruolo e stack nelle prime due righe",
          "Formazione con progetto, non solo il titolo del corso",
          "Tirocinio e stage raccontati come esperienze reali",
        ],
      },
      {
        id: "progetti",
        heading: "2. I progetti valgono più di un corso",
        paragraphs: [
          "Un corso finito dice che hai seguito qualcuno; un progetto dice cosa sai fare. Due progetti personali ben descritti pesano più di dieci certificazioni, perché sono la prova che sai trasformare un requisito in qualcosa che funziona.",
          "Vale anche il lavoro non pagato: volontariato, associazioni, progetti di team scolastici o universitari. Se c'e' stato un impegno reale, si racconta come impegno reale.",
        ],
        example: {
          label: "Corso vs progetto, stessa persona",
          before: "Corso di JavaScript e React, 40 ore.",
          after:
            "Applicazione di lista della spesa in React e TypeScript, 6 settimane.\nHo costruito il componente di riepilogo con test, poi ho aggiunto la sincronizzazione fra schede aperte con IndexedDB.",
          note: "La riga lunga dimostra più del nome del corso.",
        },
      },
      {
        id: "gap",
        heading: "3. Un gap non è una colpa, ma va spiegato",
        paragraphs: [
          "Un intervallo di sei mesi o un anno nella tua timeline non è automaticamente un problema: lo diventa quando si presenta da solo, senza spiegazione, e lascia allo chi legge il compito di indovinare.",
          "Una riga che dice cosa hai fatto in quel periodo, se qualcosa hai fatto, scioglie l'ambiguità. Se non hai fatto nulla di produttivo, non è un problema: molte persone hanno periodi così e il mercato del lavoro li conosce.",
        ],
        bullets: [
          "Una riga di contesto per ogni intervallo lungo",
          "Se hai studiato, ditto: corso, esame, progetto",
          "Se hai lavorato in modo informale, raccontalo come lavoro",
        ],
      },
      {
        id: "invito",
        heading: "4. Chiedi di vedere il lavoro, non descriverlo",
        paragraphs: [
          "In una candidatura junior hai meno spazio per dimostrare: la tua leva è la riduzione dell'incertezza. Un link a un repository, a una demo o a un deploy è l'unico modo per far valutare il tuo lavoro reale prima del colloquio.",
          "Lo stesso vale al colloquio: porta il progetto aperto sul tavolo. Un candidato junior che spiega per due minuti un problema che ha risolto vale più di dieci candidati che descrivono un corso.",
        ],
      },
    ],
    checklist: [
      "Ruolo e tecnologie nelle prime righe del CV",
      "Almeno due progetti reali con una riga di risultato ciascuno",
      "Lavoro di volontariato o stage raccontato come esperienza",
      "Ogni intervallo lungo ha una riga di contesto",
      "Link a repository, demo o deploy del lavoro",
    ],
    faq: [
      {
        q: "Non ho progetti: è un problema?",
        a:
          "Non è un blocco, ma ti lascia meno spazio per dimostrare. Se hai tempo, un progetto piccolo e finito vale più di un corso intero, e non richiede mesi: due settimane per qualcosa di funzionante sono un buon inizio.",
      },
      {
        q: "Meglio un master o un progetto?",
        a:
          "Dipende dal ruolo. Per i ruoli che richiedono la laurea, il master è il percorso. Per i ruoli dove conta sapere fare, un progetto che dimostra lavoro reale ha più peso di un altro titolo.",
      },
    ],
    sources: [],
    related: ["cv-ats-2026", "prima-lettera-ruolo"],
    publishedAt: "2026-09-18",
    updatedAt: "2026-10-02",
  },

  {
    slug: "prima-lettera-ruolo",
    title: "Il primo contatto con un'azienda",
    excerpt:
      "Come presentarsi quando non esiste un annuncio: struttura, lunghezza e l'errore che chiude la porta.",
    metaDescription:
      "Scrivere a un'azienda senza annuncio: struttura del messaggio, come dimostrare che hai letto il loro lavoro e cosa evitare assolutamente.",
    category: "cover-letter",
    intro:
      "Scrivere a un'azienda che non ti ha cercato funziona, ma solo se dimostri che hai guardato cosa fa. Il contatto spontaneo ha percentuali basse per definizione: la differenza la fa la qualità della preparazione, non il volume di invii.",
    sections: [
      {
        id: "struttura",
        heading: "1. Cinque righe, non cinque pagine",
        paragraphs: [
          "Primo blocco: chi sei e per che ruolo scrivi. Secondo: una cosa di specifica che hai guardato di loro, che dimostra che non hai inviato lo stesso testo a trenta aziende. Terzo: che cosa sai fare, con un risultato.",
          "Poi la disponibilità e l'azione richiesta. Chiudi chiedendo una conversazione breve, non offrendoti come risorsa gratuita.",
        ],
        bullets: [
          "Chi sei e per che ruolo, in una riga",
          "Una cosa specifica sul loro lavoro",
          "Un risultato tuo, con un numero",
          "Disponibilità e prossimo passo",
        ],
      },
      {
        id: "personalizzazione",
        heading: "2. Il pezzo specifico è l'unico che conta",
        paragraphs: [
          "Il motivo per cui il contatto spontaneo viene ignorato è che si vede subito che è una massa. Quel pezzo specifico può essere un loro prodotto che hai usato, una conferenza che hanno tenuto, un loro annuncio di lavoro che hai letto.",
          "Se non hai nulla di specifico da dire, valuta se il contatto è davvero utile. Una mail senza un motivo concreto per cui scrivi a loro non ha una risposta attesa.",
        ],
        example: {
          label: "Prima riga, due versioni",
          before: "Sono un frontend developer e vorrei lavorare da voi.",
          after:
            "Ho usato [prodotto] per [uso concreto] e mi sono fermato su come gestisce [problema tecnico]. Vi scrivo per il ruolo di frontend.",
          note: "La seconda riga dimostra che hai guardato il loro lavoro prima di scrivere.",
        },
      },
      {
        id: "offerta",
        heading: "3. Non offrirti come manodopera gratis",
        paragraphs: [
          "Chiedere un tirocinio non retribuito a un'azienda che non ti ha assunto è una richiesta che nella maggior parte dei casi si conclude con un no, e lascia un'impressione peggiore di nessun contatto.",
          "Se sei agli inizi, il percorso corretto è candidarti a un annuncio che esiste e dimostrare lì il tuo lavoro. Se invece cerchi una conversazione per capire se esiste un ruolo adatto a te, chiedi quello: è una domanda legittima, e la risposta ti dice di non insistere.",
        ],
      },
      {
        id: "canale",
        heading: "4. Il canale conta più del testo",
        paragraphs: [
          "Una mail all'indirizzo generico arriva in una casella che nessuno controlla. Il contatto diretto con la persona che lavora sull'argomento che ti interessa arriva. Cerca chi segue il tema: un loro intervento, un articolo, una conferenza.",
          "Sul social professionale il messaggio privato ha un tasso di risposta più alto della mail, perché passa da una persona che ti ha già visto. Due righe, un punto specifico, una domanda.",
        ],
      },
    ],
    checklist: [
      "Massimo 150 parole",
      "Un elemento specifico sul lavoro dell'azienda",
      "Un risultato tuo con un numero",
      "Disponibilità e prossimo passo espliciti",
      "Nessuna richiesta di lavoro non retribuito",
    ],
    faq: [
      {
        q: "Conviene mandare la stessa mail a più aziende?",
        a:
          "No, e il motivo è tecnico più che etico: il pezzo specifico è l'unica riga che rende credibile il messaggio. Senza di esso il testo si riduce a 'vi scrivo per lavorare da voi', che è filtrato prima di essere letto.",
      },
      {
        q: "Se non rispondono, è il mio CV il problema?",
        a:
          "Non puoi saperlo, ed è il motivo per cui il contatto spontaneo va trattato come un esperimento: invia 10 messaggi personalizzati, misura le risposte, e valuta se vale la pena insistere su quel canale.",
      },
    ],
    sources: [],
    related: ["cover-letter-italia", "cv-senza-esperienza"],
    publishedAt: "2026-09-20",
    updatedAt: "2026-10-03",
  },

  {
    slug: "keyword-tailoring-ats",
    title: "Keyword nel CV: quanto basta e dove metterle",
    excerpt:
      "Le keyword non sono un trucco: sono il vocabolario dell'azienda. Come sceglierle, dove scriverle e cosa succede se ne esageri.",
    metaDescription:
      "Come usare le keyword dell'offerta nel CV senza riempirlo di sinonimi: quante sceglierne, dove posizionarle e gli errori da evitare.",
    category: "ats",
    intro:
      "Le keyword sono il termine con cui l'azienda descrive il lavoro che vuoi fare. Il tuo CV parla un altro dialetto: stesso lavoro, parole diverse. Il lavoro di matching è tradurre, non ripetere.",
    sections: [
      {
        id: "quante",
        heading: "1. Quante keyword servono, davvero",
        paragraphs: [
          "Non c'è un numero, c'e' una regola: le keyword che descrivono il tuo lavoro in modo specifico. Un annuncio reale ne contiene 8-12 relevanti, ma la maggior parte dei candidati non ne usa nessuna e altri ne usano trenta a caso.",
          "La prova che hai usato la keyword giusta è che sai raccontare un progetto in cui quella tecnica serviva. Se la risposta a 'perché quella keyword' è 'perché c'era nell'annuncio', hai sbagliato target.",
        ],
        bullets: [
          "8-12 keyword per un annuncio tecnico reale",
          "Solo quelle che descrivono un tuo lavoro specifico",
          "Sigla e forma estesa almeno una volta",
        ],
      },
      {
        id: "dove",
        heading: "2. Dove metterle perché il parser le trovi",
        paragraphs: [
          "Il parser legge in ordine e le keyword contano di più dove compaiono con contesto. Le zone efficaci sono: la riga di ruolo sotto il nome, il titolo dell'esperienza più rilevante, il primo rigo della sezione competenze, i titoli dei progetti.",
          "Una keyword sepolta in un paragrafo di prosa è contata, ma non aiuta il giudizio di chi legge: il vantaggio delle keyword è anche quello di far capire in tre secondi di cosa ti occupi.",
        ],
        example: {
          label: "Stesse keyword, due posizioni",
          before:
            "Competenze varie.\n\nSviluppatore con esperienza in progetti web, mi sono occupato di varie cose tra cui anche la parte di database.",
          after:
            "Frontend Engineer — React, TypeScript, GraphQL.\n\nSviluppatore con esperienza in PostgreSQL e REST API.",
          note: "Il contenuto non è cambiato: è cambiato dove stanno le informazioni.",
        },
      },
      {
        id: "sinonimi",
        heading: "3. Sinonimi e varianti: due parole, non dieci",
        paragraphs: [
          "Le offerte usano lo stesso concetto con parole diverse: 'frontend' e 'front-end', 'machine learning' e 'ML'. Coprire le varianti principali richiede due parole, non dieci: la terza variante è rumore che diluisce la sezione.",
          "Il caso diverso è quando il sinonimo indica una competenza diversa: 'Data Scientist' e 'Data Analyst' non sono la stessa offerta, e trattarli come sinonimi fa sembrare il CV più ampio di quanto sia.",
        ],
      },
      {
        id: "verifica",
        heading: "4. Verifica se le stai usando davvero",
        paragraphs: [
          "Il modo più rapido per controllare il lavoro di matching è consegnare il CV all'analisi e guardare le keyword mancanti che restituisce. Il confronto è fra il tuo documento e l'offerta, non con un'opinione.",
          "Se le keyword mancanti sono termini che non sai usare, il problema non è il CV: è che stai valutando un ruolo che richiede qualcosa che non hai ancora. In quel caso la risposta non è aggiungere la parola.",
        ],
      },
    ],
    checklist: [
      "8-12 keyword scelte dall'annuncio",
      "Ogni keyword descrive un lavoro reale tuo",
      "Keyword anche nel titolo del ruolo e nella sezione competenze",
      "Varianti principali coperte senza elencare sinonimi infiniti",
      "Nessuna keyword aggiunta che non sai spiegare",
    ],
    faq: [
      {
        q: "Quante keyword sono troppe?",
        a:
          "Dopo il punto in cui ripeti concetti già detti. Su un annuncio reale, dodici keyword ben distribuite coprono la parte tecnica; quaranta indicano un CV scritto per il filtro, che è esattamente l'opposto di quello che serve.",
      },
      {
        q: "Le skill manageriale valgono?",
        a:
          "Sì, se sono dimostrate. 'Gestione di un team di 6' è una keyword concreta; 'leadership' da sola non dice nulla e occupa una riga. Vale la regola di sempre: la keyword deve poter essere seguita da un esempio.",
      },
    ],
    sources: [],
    related: ["cv-ats-2026", "tailoring-jd"],
    publishedAt: "2026-09-22",
    updatedAt: "2026-10-05",
  },
];

export function getGuide(slug: string): Guide | undefined {
  return guides.find((guide) => guide.slug === slug);
}

export const guideCategoryLabels: Record<GuideCategory, string> = {
  cv: "CV",
  ats: "ATS",
  "cover-letter": "Cover letter",
  colloqui: "Colloqui",
  stipendi: "Stipendi",
};

/** Tempo di lettura calcolato sul testo reale, non dichiarato a mano. */
export function guideReadMinutes(guide: Guide): number {
  const words =
    guide.intro.split(/\s+/).length +
    guide.sections.reduce(
      (total, section) =>
        total +
        section.paragraphs.join(" ").split(/\s+/).length +
        (section.example?.before ?? "").split(/\s+/).length +
        (section.example?.after ?? "").split(/\s+/).length +
        (section.bullets ?? []).join(" ").split(/\s+/).length,
      0
    );

  return Math.max(1, Math.round(words / 200));
}