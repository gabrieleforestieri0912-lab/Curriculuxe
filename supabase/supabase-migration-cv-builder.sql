-- Editor CV: colonne per storico versioni, sezioni, condivisione.
-- Rieseguibile: aggiunge solo cio' che manca.

-- Storico versioni ripristinabili (max 30 per CV, gestito dall'API).
ALTER TABLE cvs ADD COLUMN IF NOT EXISTS snapshots JSONB DEFAULT '[]';

-- Sezioni personalizzate (progetti, volontariato, ...) e ordine delle sezioni.
ALTER TABLE cvs ADD COLUMN IF NOT EXISTS "customSections" JSONB DEFAULT '[]';
ALTER TABLE cvs ADD COLUMN IF NOT EXISTS "sectionOrder" JSONB;
