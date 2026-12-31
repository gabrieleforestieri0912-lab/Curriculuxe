-- Sicurezza e pagamenti. Da eseguire nel SQL Editor DOPO le altre migrazioni.
-- IDEMPOTENTE: rieseguibile in sicurezza, non cancella dati.
--
-- 1) RLS su tutte le tabelle con dati degli utenti. Senza, chiunque puo'
--    leggerle con la anon key, che e' pubblica (sta nel JavaScript del sito).
--    Nessuna policy: il server usa la service_role, che non e' soggetta a RLS.
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'users', 'cvs', 'analyses', 'feedbacks', 'payments', 'onboarding_profiles',
    'target_companies', 'usage_counters', 'mcp_connections', 'daily_digests',
    'resource_progress', 'mock_sessions'
  ]
  LOOP
    IF to_regclass('public.' || t) IS NOT NULL THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    END IF;
  END LOOP;
END $$;

-- 2) Un pagamento Stripe si accredita una volta sola, anche se l'evento arriva due volte.
CREATE UNIQUE INDEX IF NOT EXISTS idx_payments_completed_once
  ON payments("stripeSessionId") WHERE status = 'completed';

-- 3) Verifica: deve restituire zero righe (nessuna tabella senza RLS).
SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND NOT rowsecurity;
