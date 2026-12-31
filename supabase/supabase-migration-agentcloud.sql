-- Collegamento con AgentCloud (Impostazioni → AgentCloud). Rieseguibile, non cancella dati.
-- La chiave dell'utente e' cifrata (AES-256-GCM). RLS attiva senza policy: la tabella
-- e' gestita solo dal server, mai dal browser.
CREATE TABLE IF NOT EXISTS agentcloud_connections (
  "userId" UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  "keyEncrypted" TEXT NOT NULL,
  "accountEmail" TEXT,
  "connectedAt" TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE agentcloud_connections ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON agentcloud_connections FROM anon, authenticated;
