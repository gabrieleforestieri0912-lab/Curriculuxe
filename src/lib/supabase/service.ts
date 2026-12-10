import { getSupabaseClient } from "@/lib/supabase/client";

/** Client privilegiato SOLO lato server: lo stesso di @/lib/supabase/client (service_role). */
export const getSupabaseServiceClient = getSupabaseClient;
