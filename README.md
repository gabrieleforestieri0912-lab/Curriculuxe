# Curriculuxe

Piattaforma AI-powered per creare, ottimizzare e monitorare curriculum professionali con analisi ATS, personalizzazione per job description e supporto completo alla candidatura.

---

## Architettura

**Frontend:** Next.js 16 (App Router), React 19, Tailwind CSS, Framer Motion  
**Backend:** Next.js API Routes (Node.js runtime)  
**Database:** Supabase (PostgreSQL)  
**AI:** Gateway compatibile OpenAI (chat/completions, output JSON)  
**Auth:** Cookie httpOnly firmato (HMAC-SHA256) con Google OAuth via Supabase Auth  
**Pagamenti:** Stripe Checkout (sessioni + webhook)  
**Email:** Resend (notifiche feedback)

---

## Struttura del Progetto

```
src/
├── app/
│   ├── api/                    # API routes
│   ├── auth/               # Login, register, Google OAuth (Supabase), lingua
│   ├── checkout/           # Stripe checkout session
│   ├── cv/                 # CRUD CV, analisi, generazione, career kit
│   │   ├── [id]/           # GET/PUT/DELETE singolo CV (auth + ownership)
│   │   │   ├── status/     # Pipeline tracking (draft→sent→interview→...)
│   │   │   └── versions/   # Versioni per offerta di lavoro
│   │   ├── analyze/        # Analisi ATS con AI + fallback statico
│   │   ├── generate/       # Generazione CV (AI o manuale)
│   │   ├── generate-summary/ # AI summary generator
│   │   ├── rewrite-bullet/ # AI bullet point rewriter
│   │   ├── revise/         # Revisione CV
│   │   ├── career-kit/     # Cover letter + email + skill suggerite
│   │   └── history/        # Cronologia analisi
│   ├── feedback/           # Invio feedback con notifica email (Resend)
│   ├── interview/          # Feedback AI su risposte colloquio
│   └── webhooks/stripe/    # Webhook pagamenti
│   │
│   ├── dashboard/              # Pagine protette (autenticazione richiesta)
│   │   ├── page.jsx            # Dashboard principale
│   │   ├── create/             # Creazione manuale CV
│   │   ├── cvs/                # Lista CV con pipeline tracking
│   │   ├── cv/[id]/            # Dettaglio CV
│   │   ├── generate/           # Generazione AI CV
│   │   ├── feedback/           # Pagina feedback
│   │   ├── interview/          # Simulazione colloqui
│   │   └── job-search/         # Ricerca lavoro e negoziazione
│   │
│   ├── analyze/                # Pagina analisi CV pubblica
│   ├── login/                  # Login
│   ├── register/               # Registrazione
│   ├── success/                # Pagina successo pagamento
│   ├── privacy/                # Privacy policy
│   └── terms/                  # Termini di servizio
│
├── components/
│   ├── Navbar.jsx              # Navigazione principale
│   ├── Hero.jsx                # Sezione hero landing
│   ├── Features.jsx            # Feature grid (6 aree)
│   ├── HowItWorks.jsx          # Come funziona
│   ├── Pricing.jsx             # Piani e prezzi
│   ├── ProductShowcase.jsx     # Demo interattiva
│   ├── ScoreDemo.jsx           # Demo punteggio
│   ├── CompaniesSection.jsx    # Loghi aziende
│   ├── CTA.jsx                 # Call to action finale
│   ├── Footer.jsx              # Footer completo
│   ├── Dashboard.jsx           # Dashboard operativa
│   ├── Analyze.jsx             # Analisi CV (upload + risultati)
│   ├── DashboardSkeleton.jsx   # Scheletro loading dashboard
│   ├── AnimatedCounter.jsx     # Contatore animato
│   ├── LanguageSwitcher.jsx    # Selettore lingua
│   ├── TemplatePreview.jsx     # Anteprima template realistica
│   └── templates/
│       ├── TemplateSelector.jsx # Selettore template con preview
│       ├── TemplateRenderer.jsx # Render template CV
│       └── definitions/        # Definizioni dei 16 template
│
├── context/
│   └── LanguageContext.tsx     # Provider lingua (IT/EN)
│
└── lib/
    ├── auth.ts                 # Autenticazione (Supabase, cookie firmato, bcrypt)
    ├── apiAuth.ts              # Helper auth per API routes (cookie → utente)
    ├── rateLimit.ts            # Rate limiter in-memory + IP extraction
    ├── credits.ts              # Sistema crediti AI (consumo atomico)
    ├── ai.ts                   # AI (gateway OpenAI-compatible, con timeout)
    ├── cvAnalysis.ts           # Analisi statica CV (regex + scoring)
    ├── careerKit.ts            # Cover letter, skills, market profiles
    ├── stripe.ts               # Client Stripe + piani
    ├── i18n.ts                 # Traduzioni IT/EN
    └── supabase/               # Client + tipi Supabase
```

---

## Funzionalità Dettagliate

### 1. Analisi ATS con Scoring

Carica un CV (PDF/DOCX/TXT) e ricevi:

- **Score complessivo** (0-100) — media pesata di ATS, contenuto e job match
- **ATS Score** — 5 check binari (sezioni standard, contatti leggibili, keyword ≥55%, risultati quantificati, formato ATS-safe)
- **Job Match Score** — sovrapposizione keyword CV vs job description
- **Punti di forza** individuati dall'AI
- **Aree di miglioramento** con impatto (Alto/Medio/Basso)
- **Keyword matched e mancanti**
- **Bullet point riscritti** in formato Azione + Strumento + Risultato
- **Metriche di leggibilità**

L'analisi usa l'AI se l'utente ha crediti; altrimenti fallback su analisi statica regex.

### 2. Ottimizzazione per Job Description

- Confronto automatico CV vs job description
- Identificazione keyword mancanti e skill suggerite
- Risultati bullet point riscritti per allineamento al ruolo target
- Generazione versione CV per ogni offerta (tracking versioni)

### 3. AI Bullet Point Rewriter

`POST /api/cv/rewrite-bullet`

Riscrive un bullet point con:

- Formato: Azione + Strumento/Metodo + Risultato Misurabile
- Metriche e numeri (es. "riduzione 40% costi")
- Verbi d'azione forti
- Allineamento linguaggio alla job description

### 4. AI Summary Generator

`POST /api/cv/generate-summary`

Genera automaticamente:

- Professional summary (2-4 frasi)
- Headline professionale
- Key strengths

Basato su esperienze, competenze e ruolo target.

### 5. Career Kit

`POST /api/cv/career-kit`

Genera:

- **Cover letter** personalizzata per ruolo e mercato (Italia/Europa/USA)
- **Email di candidatura**
- **Skill suggerite** basate su ruolo e keyword job description
- **Market guidance** localizzata

### 6. Resume Builder

- **Creazione manuale** (`/dashboard/create`): 16 template, tutte le sezioni (personali, profilo, esperienze, istruzione, skills, lingue, certificazioni)
- **Generazione AI** (`/dashboard/generate`): descrivi il profilo e l'AI crea il CV
- **Template ATS-friendly** con classificazione (ATS-safe, creativo, accademico)
- Anteprime realistiche dei template

### 7. Preparazione ai Colloqui

`/dashboard/interview`

- Simulazione interattiva con 10 domande frequenti (IT/EN)
- Feedback AI su ogni risposta con punteggio (1-10), punti di forza, aree di miglioramento
- Guida al metodo STAR
- Suggerimenti specifici per ruolo target
- Versione migliorata della risposta

### 8. Ricerca Lavoro e Negoziazione

`/dashboard/job-search`

- Strategie di ricerca e personal branding
- Template networking (connect, info interview, referral, follow-up)
- Template email (accettazione, rifiuto, negoziazione)
- Guida alla negoziazione passo-passo (preparazione, timing, total compensation, script, closing)
- Consigli pratici per la trattativa

### 9. Application Tracking

`PUT /api/cv/[id]/status`

Pipeline di candidatura a 6 stati:

| Stato | Descrizione |
|-------|------------|
| Bozza | CV in lavorazione |
| Inviato | Candidatura inviata |
| Colloquio | In fase di colloqui |
| Offerta | Offerta ricevuta |
| Rifiutato | Candidatura respinta |
| Accettato | Offerta accettata |

Ogni cambio stato registra timestamp e note (storico consultabile via `GET /api/cv/[id]/status`). La dashboard mostra statistiche aggregate.

### 10. Feedback System

- Invio feedback da `/dashboard/feedback`
- Categorie: nuova funzionalità, bug, feedback generale, altro
- Salvataggio su MongoDB + notifica email a `gabriele.forestieri0912@gmail.com` (tramite Nodemailer)

### 11. Dashboard Operativa

- Crediti AI rimanenti con acquisto (Stripe, 10 crediti — 9.99€) e piani in abbonamento (starter 50, pro 500, enterprise 2000 crediti/mese)
- Score CV più alto
- Conteggio CV creati e keyword trovate
- Cronologia analisi recenti
- Azioni rapide (carica CV, genera da offerta, crea da zero, colloqui, ricerca lavoro)
- Pipeline applicazioni (bozza/inviato/colloquio/offerta)

---

## Autenticazione

- **Email/password** con hash bcrypt (le password legacy SHA-256 vengono migrate al login)
- **Google OAuth** via Supabase Auth (redirect callback)
- Cookie HTTP-only firmato HMAC-SHA256 con dati utente (id, email, nome)
- `JWT_SECRET` obbligatorio in produzione (senza, l'app rifiuta di firmare i token)
- Persistenza lingua su account Supabase (campo `language`)
- Protezione route: middleware Edge su `/dashboard/*` + verifica token nelle API
- Rate limiting su login/registrazione e analisi anonime

## Sicurezza API

- Tutte le API CV richiedono autenticazione e verificano l'ownership: un utente può leggere/modificare/cancellare solo i propri CV
- Le funzionalità AI (bullet, summary, colloqui, generazione) richiedono l'accesso e consumano 1 credito
- Il consumo crediti usa un update condizionale per evitare race condition

---

## AI Provider

Configurabile in `.env`:

```bash
# AI provider: xKiro. Senza la chiave le funzioni AI restano spente.
AI_API_KEY=...
# Facoltative: per cambiare fornitore (compatibile OpenAI) o modello.
AI_API_URL=https://api.xkiro.com/v1/chat/completions
AI_MODEL=qwen/qwen3.5-plus:free
```

Privacy (GDPR): il fornitore riceve i testi dei CV. Scegli un fornitore con
DPA firmabile, che non usi i dati per l'addestramento e, se possibile, con
server UE o zero data retention. Evita i modelli gratuiti dei gateway
aggregatori (es. ID che finiscono con `:free`): di norma registrano i prompt.
Email e numeri di telefono vengono comunque sostituiti con segnaposto prima
dell'invio (`src/lib/aiPrivacy.ts`) e rimessi nella risposta.

L'AI viene usata per:

- Analisi CV con scoring
- Riscrittura bullet point
- Generazione summary
- Feedback colloqui

Se l'AI non è disponibile o l'utente non ha crediti, il sistema usa analisi statica (regex) come fallback.

---

## Pagamenti (Stripe)

### Piani

| Piano | Tipo | Prezzo | Crediti AI |
|-------|------|--------|------------|
| `free` | Gratuito | €0 | 3 crediti di prova alla registrazione |
| `starter` | Abbonamento ricorrente | €4.99/mese (€3.99/anno) | 50 crediti/mese |
| `pro` | Abbonamento ricorrente | €6.99/mese (€4.99/anno) | 500 crediti/mese |
| `enterprise` | Abbonamento ricorrente | €9.99/mese (€6.99/anno) | 2000 crediti/mese |
| `credits10` | Ricarica one-time | €9.99 | +10 crediti |

### Sistema crediti

- Ogni funzionalità AI (analisi CV, generazione CV, riscrittura bullet, summary, feedback colloqui) consuma **1 credito** per gli utenti autenticati, su **tutti** i piani.
- Gli utenti `free` ricevono 3 crediti alla registrazione; una volta esauriti devono ricaricare o sottoscrivere un piano.
- Ogni piano in abbonamento (`starter`/`pro`/`enterprise`) accredita i crediti mensili al checkout e a ogni rinnovo automatico della subscription Stripe (`invoice.paid`).
- La disdetta della subscription (`customer.subscription.deleted`) riporta l'utente al piano free.
- Checkout session → webhook → aggiornamento crediti su DB
- Webhook protetto con signing secret (`STRIPE_WEBHOOK_SECRET`)

### Limiti mensili per piano (enforced via `usage_counters`)

Oltre ai crediti, ogni piano ha quote mensili per funzione (verifica con `checkPlanLimit`, incremento con `incrementUsage`; 402 + `upgradeRequired` se esaurite):

| Piano | tailoring | cover_letter | review | atlas_turn/gg | behavioral | system_design | negotiation |
|-------|-----------|--------------|--------|---------------|------------|---------------|-------------|
| `free` | 2 | 1 | 3 | 0 | 0 | 0 | 1 |
| `starter` | 30 | 30 | 25 | 50 | 50 | 8 | 10 |
| `pro` | 150 | 150 | 100 | 200 | 200 | 30 | 50 |
| `enterprise` | 500 | 500 | 300 | 500 | 500 | 100 | 200 |

### Configurazione Stripe

- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` (il checkout è hosted: non serve la chiave pubblica lato client)
- Gli abbonamenti (`starter`/`pro`/`enterprise`) usano `mode: "subscription"` e richiedono il webhook `invoice.paid` per i rinnovi.

---

## Internazionalizzazione

Due lingue complete (IT/EN):

- `src/lib/i18n.js` — tutte le traduzioni
- `LanguageContext.jsx` — provider React con persistenza localStorage + account
- `LanguageSwitcher.jsx` — toggle in navbar
- `PATCH /api/auth/language` — cambio lingua persistente su MongoDB

---

## Variabili d'Ambiente

```bash
# File: .env.local

NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
JWT_SECRET=your-secret-key
NEXT_PUBLIC_URL=http://localhost:3000

# AI provider (endpoint compatibile OpenAI, vedi "AI Provider")
AI_API_KEY=...
AI_API_URL=https://api.xkiro.com/v1/chat/completions
AI_MODEL=qwen/qwen3.5-plus:free

# Stripe
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Google OAuth (configurato nella dashboard Supabase, nessuna chiave lato app)

# Resend (per notifiche feedback)
RESEND_API_KEY=re_...

# Email ricezione feedback
SUPPORT_EMAIL=gabriele.forestieri0912@gmail.com
```

---

## Sviluppo

```bash
npm install     # Installa dipendenze
npm run dev     # Avvia sviluppo (http://localhost:3000)
npm run build   # Build produzione
npm start       # Avvia produzione
```

---

## Database Supabase (PostgreSQL)

Migrazioni da eseguire nel SQL Editor, in quest'ordine (tutte rieseguibili):

1. `supabase-migration.sql` — tabelle di base
2. `supabase-onboarding.sql`, `supabase-target-companies.sql`, `supabase-migration-usage-mcp.sql`, `supabase-migration-progress.sql`, `supabase-migration-interview-questions.sql`
3. `supabase-migration-cv-builder.sql` — storico, sezioni, lingua e link pubblico dei CV
4. `supabase-migration-agentcloud.sql` — collegamento con AgentCloud
5. `supabase-migration-security.sql` — sempre per ultima

Tabelle principali:

- `users` — account utente (crediti, piano, lingua, score, contatori pipeline)
- `cvs` — curriculum (con applicationVersions e statusHistory)
- `analyses` — storico analisi con risultati completi
- `payments` — transazioni Stripe
- `feedbacks` — feedback utente

> Nota: i nomi colonna sono camelCase e devono combaciare esattamente con il codice. Il file di migration include le istruzioni `ALTER TABLE` commentate per allineare eventuali DB esistenti creati con lo schema precedente.

---

## API Routes Summary

| Metodo | Route | Descrizione |
|--------|-------|-------------|
| POST | `/api/auth/register` | Registrazione |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Profilo utente |
| PATCH | `/api/auth/language` | Cambio lingua |
| GET/POST | `/api/cv` | Lista/creazione CV |
| GET/PUT/DELETE | `/api/cv/[id]` | CRUD singolo CV |
| PUT/GET | `/api/cv/[id]/status` | Pipeline tracking |
| GET/POST | `/api/cv/[id]/snapshots` | Storico versioni |
| POST | `/api/cv/[id]/duplicate` | Copia del CV |
| POST | `/api/cv/[id]/translate` | Copia tradotta (1 credito) |
| PUT | `/api/cv/[id]/share` | Link pubblico |
| POST | `/api/cv/import` | CV da PDF/DOCX/LinkedIn |
| GET/DELETE | `/api/account` | Esporta dati / elimina account |
| POST | `/api/billing/portal` | Portale clienti Stripe |
| GET/DELETE | `/api/agentcloud` | Stato / scollega AgentCloud |
| POST | `/api/agentcloud/connect` | Avvia il consenso su AgentCloud (`/connect/curriculuxe`, PKCE) |
| GET | `/api/agentcloud/callback` | Ritorno dal consenso, salva la chiave cifrata |
| GET/POST | `/api/agentcloud/agents` | Elenco agenti / passa un CV a un agente |
| GET | `/api/cv/[id]/versions` | Versioni per offerta |
| POST | `/api/cv/analyze` | Analisi ATS |
| POST | `/api/cv/generate` | Generazione CV |
| POST | `/api/cv/generate-summary` | AI summary |
| POST | `/api/cv/rewrite-bullet` | AI bullet rewriter |
| POST | `/api/cv/revise` | Revisione CV |
| POST | `/api/cv/career-kit` | Cover letter + skills |
| GET | `/api/cv/history` | Cronologia analisi |
| POST | `/api/interview` | Feedback colloquio |
| POST | `/api/feedback` | Invio feedback |
| POST | `/api/checkout` | Creazione sessione Stripe |
| POST | `/api/webhooks/stripe` | Webhook pagamenti |
