import { createClient, SupabaseClient } from "@supabase/supabase-js";

/**
 * Client Supabase del server: sempre con la service_role.
 * Le tabelle hanno RLS attiva senza policy per anon/authenticated (vedi
 * supabase/supabase-migration-security.sql): la anon key non legge nulla, e
 * nel browser questo modulo non va mai importato. Per l'OAuth Google usare
 * getSupabaseBrowserClient() da ./browser.
 */
let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (client) return client;
  if (typeof window !== "undefined") {
    throw new Error("@/lib/supabase/client è solo per il server");
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL");
  }
  // Niente ripiego sulla anon key: con RLS attiva fallirebbe in silenzio.
  if (!serviceKey) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY");
  }

  client = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
  return client;
}

/**
 * Handle lazy: il client viene creato solo al primo accesso a una proprietà,
 * a runtime, mai al momento dell'import del modulo. In questo modo `next build`
 * non fallisce quando le env non sono ancora disponibili durante la raccolta
 * delle page data (es. primo deploy su Vercel senza variabili configurate).
 */
export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop: string | symbol) {
    // `then` non deve rendere il client un "thenable", così non viene mai
    // scambiato per una Promise in contesti `await`.
    if (prop === "then") return undefined;

    const realClient = getSupabaseClient();
    const value = (realClient as unknown as Record<string | symbol, unknown>)[prop];
    return typeof value === "function"
      ? (value as (...args: unknown[]) => unknown).bind(realClient)
      : value;
  },
});
