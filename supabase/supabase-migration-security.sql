-- Sicurezza: RLS su tutte le tabelle, rate limit condiviso, pagamenti accreditati una volta.
-- Da eseguire nel SQL Editor DOPO le altre migrazioni. Rieseguibile, non cancella dati.
-- Prerequisito: SUPABASE_SERVICE_ROLE_KEY configurata sul server
-- (l'app usa solo la service_role, che non e' soggetta a RLS).

-- 1) RLS attiva ovunque. Nessuna policy per anon/authenticated = la anon key
--    pubblica (visibile nel browser) non legge ne' scrive niente.
--    Le tabelle di contenuti pubblici (companies, interview_questions)
--    mantengono le policy di sola lettura gia' create dalla loro migrazione.
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'users', 'cvs', 'analyses', 'feedbacks', 'payments',
    'usage_counters', 'mcp_connections', 'daily_digests',
    'onboarding_profiles', 'target_companies', 'resource_progress',
    'companies', 'interview_questions', 'mock_sessions'
  ] LOOP
    IF to_regclass('public.' || t) IS NOT NULL THEN
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    END IF;
  END LOOP;
END $$;

-- 2) Rate limit condiviso tra tutte le istanze serverless.
CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  "resetAt" TIMESTAMPTZ NOT NULL
);
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;

-- Conta una richiesta in modo atomico (un solo statement, niente race tra
-- istanze) e dice se e' entro il limite.
CREATE OR REPLACE FUNCTION rate_limit_hit(p_key TEXT, p_limit INTEGER, p_window_seconds INTEGER)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  current_count INTEGER;
BEGIN
  INSERT INTO rate_limits AS r (key, count, "resetAt")
  VALUES (p_key, 1, now() + make_interval(secs => p_window_seconds))
  ON CONFLICT (key) DO UPDATE SET
    count = CASE WHEN r."resetAt" <= now() THEN 1 ELSE r.count + 1 END,
    "resetAt" = CASE WHEN r."resetAt" <= now() THEN now() + make_interval(secs => p_window_seconds) ELSE r."resetAt" END
  RETURNING count INTO current_count;

  -- Pulizia occasionale delle finestre scadute (una chiamata su 100).
  IF random() < 0.01 THEN
    DELETE FROM rate_limits WHERE "resetAt" < now() - interval '1 day';
  END IF;

  RETURN current_count <= p_limit;
END $$;

-- Solo il server (service_role) puo' chiamarla.
REVOKE ALL ON FUNCTION rate_limit_hit(TEXT, INTEGER, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION rate_limit_hit(TEXT, INTEGER, INTEGER) TO service_role;

-- 3) Un pagamento Stripe si accredita una volta sola, anche se l'evento arriva due volte.
--    Se esistono gia' doppioni l'indice non si crea, ma il resto dello script resta valido.
DO $$
BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS idx_payments_completed_once
    ON payments("stripeSessionId") WHERE status = 'completed';
EXCEPTION WHEN unique_violation THEN
  RAISE WARNING 'Pagamenti doppi in payments: vanno controllati a mano prima di creare idx_payments_completed_once';
END $$;

-- 4) Verifica: RLS deve restituire zero tabelle scoperte, l'indice deve esserci.
SELECT
  (SELECT count(*) FROM pg_tables WHERE schemaname = 'public' AND NOT rowsecurity) AS tabelle_senza_rls,
  to_regclass('public.idx_payments_completed_once') IS NOT NULL AS pagamenti_protetti;
