import type { ComparePlan, CompareRow } from "./types";

/**
 * Confronto con i builder generici, non con prodotti nominati.
 *
 * Non facciamo affermazioni su strumenti di terzi che non possiamo
 * verificare: la colonna "generico" descrive il comportamento tipico
 * dichiarato nelle pagine di vendita dei builder, e ogni cella porta il
 * dettaglio di cosa significa. Dove non sappiamo, lo diciamo.
 */
export const compareRows: CompareRow[] = [
  {
    feature: "Score ATS 0-100 con la prova di ogni penalità",
    category: "ats",
    curriculuxe: {
      value: "yes",
      detail:
        "Ogni punto di score è accompagnato dal frammento di CV che lo genera: si vede perché è stato tolto un punto.",
    },
    generic: {
      value: "unknown",
      detail:
        "Molti builder mostrano uno score senza mostrarne il calcolo: non è verificabile dall'esterno quale sia il metodo.",
    },
  },
  {
    feature: "Tailoring con diff e approvazione esplicita",
    category: "tailoring",
    curriculuxe: {
      value: "yes",
      detail:
        "Il CV originale non viene mai modificato: vedi il diff e approvi. Ogni modifica è reversibile.",
    },
    generic: {
      value: "partial",
      detail:
        "La riscrittura è di norma immediata e sovrascrive il testo senza mostrare un confronto.",
    },
  },
  {
    feature: "Nessuna invenzione di esperienza",
    category: "tailoring",
    curriculuxe: {
      value: "yes",
      detail:
        "Ogni affermazione generata è agganciata a un frammento del CV di partenza; le competenze non presenti non possono essere aggiunte.",
    },
    generic: {
      value: "unknown",
      detail:
        "Dipende dall'implementazione del singolo prodotto e non è dichiarato nelle pagine commerciali.",
    },
  },
  {
    feature: "Annunci di lavoro reali",
    category: "mercato",
    curriculuxe: {
      value: "no",
      detail:
        "Il Career Market contiene solo annunci di esempio. Per adattare il CV incolli tu l'annuncio che hai trovato.",
    },
    generic: {
      value: "partial",
      detail: "Alcuni tool integrano una ricerca di annunci, altri si fermano al CV.",
    },
  },
  {
    feature: "Nessun invio massivo di candidature",
    category: "trasparenza",
    curriculuxe: {
      value: "yes",
      detail:
        "Nessuna funzione invia candidature al posto tuo: il prodotto prepara e tu invii. Vale anche per il simulatore di negoziazione.",
    },
    generic: {
      value: "partial",
      detail:
        "Alcuni tool integrano l'invio automatico: utile per il volume, scomodo se il recruiter risponde.",
    },
  },
  {
    feature: "Dati del CV non usati per addestrare modelli",
    category: "trasparenza",
    curriculuxe: {
      value: "partial",
      detail:
        "Noi non li usiamo. Il testo passa dal fornitore AI, senza email e telefono: chi è e cosa riceve è scritto nella privacy policy.",
    },
    generic: {
      value: "unknown",
      detail:
        "Le condizioni sui dati cambiano per prodotto: va lette caso per caso e non sono confrontabili.",
    },
  },
];

export const comparePlanRows: ComparePlan[] = [
  {
    plan: "Free",
    price: "0 €",
    curriculuxe: "Score ATS, 3 crediti AI e template",
    generic: "Score e riscrittura di base",
  },
  {
    plan: "Starter",
    price: "4,99 €/mese",
    curriculuxe: "50 crediti AI al mese, tailorings illimitati, cover letter",
    generic: "Rinnovo mensile, crediti variabili per prodotto",
  },
  {
    plan: "Pro",
    price: "6,99 €/mese",
    curriculuxe: "500 crediti AI, simulazione colloqui, negoziazione stipendio",
    generic: "Funzionalità premium a listino, spesso più alte",
  },
  {
    plan: "Enterprise",
    price: "9,99 €/mese",
    curriculuxe: "2000 crediti AI, onboarding guidato, supporto",
    generic: "Non previsto nella maggior parte dei builder",
  },
];

export const compareHonesty: { title: string; body: string }[] = [
  {
    title: "Non siamo un generatore di CV da zero a partire da zero",
    body:
      "Curriculuxe parte da quello che sai davvero e lo rende leggibile. Se vuoi un CV da inventare, non è lo strumento giusto: rischieresti di portare in colloquio cose che non sai raccontare.",
  },
  {
    title: "Non c'è il pulsante 'invia a 200 aziende'",
    body:
      "Il mass apply è il modo più rapido per farsi ignorare da tutti. Prepariamo la candidatura, decidi tu quando e a chi inviarla.",
  },
  {
    title: "Non siamo un recruiter e non facciamo colloqui per te",
    body:
      "Nessun prodotto può negoziare al posto tuo. Prepariamo la trattativa, la conduci tu: il simulatore serve a farcela prima, non al posto tuo.",
  },
  {
    title: "Non garantiamo il passaggio di un filtro automatico",
    body:
      "Uno score alto riduce il rischio di scarto automatico, non lo azzera. Nessuno strumento può garantire l'esito di un filtro che non controlliamo.",
  },
];

export const compareFaq: { q: string; a: string }[] = [
  {
    q: "Curriculuxe è davvero diverso da un generatore di CV con intelligenza artificiale?",
    a:
      "Il generatore produce testo. Curriculuxe mantiene l'evidenza: ogni modifica al CV è accompagnata dal frammento che la giustifica, ogni penalità dello score mostra il testo che l'ha generata e il tailoring non scrive mai sull'originale senza approvazione.",
  },
  {
    q: "Perché non mettete in tabella gli altri builder?",
    a:
      "Perché non possiamo verificare in continuazione cosa offre ciascun prodotto. Un confronto che invecchia in tre mesi peggiora la decisione di chi legge, quindi descriviamo il comportamento tipico dichiarato nelle pagine di vendita e segnaliamo sempre quando non sappiamo.",
  },
  {
    q: "Quanto costa usare le funzioni AI?",
    a:
      "Ogni funzione AI consuma un credito. Free include 3 crediti di prova, Starter 50 al mese, Pro 500, Enterprise 2000. La lista dei crediti resta visibile nella dashboard.",
  },
  {
    q: "Posso usare Curriculuxe se sono già iscritto a un altro tool?",
    a:
      "Sì: il tuo CV resta tuo e puoi scaricarlo in PDF o Word quando vuoi. Nessun formato proprietario che ti blocca.",
  },
  {
    q: "I miei dati finiscono in mano a terzi?",
    a:
      "Il CV è salvato su un database europeo. Il testo passa dal nostro fornitore AI, senza email e numero di telefono, per produrre il risultato richiesto. Curriculuxe non lo vende e non lo usa per addestrare modelli. Puoi chiedere accesso o cancellazione completa scrivendo dalla pagina contatti.",
  },
  {
    q: "Curriculuxe invia candidature per me?",
    a:
      "No, in nessun caso e in nessun piano. Non esiste una funzione di invio automatico, nemmeno nel simulatore di negoziazione.",
  },
];

export const compareCategoryLabels: Record<CompareRow["category"], string> = {
  ats: "Analisi ATS",
  tailoring: "Tailoring e scrittura",
  mercato: "Ricerca lavoro",
  trasparenza: "Trasparenza",
};