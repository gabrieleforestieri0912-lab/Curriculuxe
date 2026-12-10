-- Editor CV: colonne per storico versioni, sezioni, condivisione.
-- Rieseguibile: aggiunge solo cio' che manca.

-- Storico versioni ripristinabili (max 30 per CV, gestito dall'API).
ALTER TABLE cvs ADD COLUMN IF NOT EXISTS snapshots JSONB DEFAULT '[]';

-- Sezioni personalizzate (progetti, volontariato, ...) e ordine delle sezioni.
ALTER TABLE cvs ADD COLUMN IF NOT EXISTS "customSections" JSONB DEFAULT '[]';
ALTER TABLE cvs ADD COLUMN IF NOT EXISTS "sectionOrder" JSONB;

-- Link pubblico: slug casuale non indovinabile, attivabile/revocabile.
ALTER TABLE cvs ADD COLUMN IF NOT EXISTS "isPublic" BOOLEAN DEFAULT false;
ALTER TABLE cvs ADD COLUMN IF NOT EXISTS "publicSlug" TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_cvs_public_slug ON cvs("publicSlug");

-- Lingua del CV (titoli delle sezioni, traduzione AI).
ALTER TABLE cvs ADD COLUMN IF NOT EXISTS language TEXT DEFAULT 'it';
