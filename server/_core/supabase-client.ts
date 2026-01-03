import { createClient } from "@supabase/supabase-js";
import { ENV } from "./env";

let supabaseClient: ReturnType<typeof createClient> | null = null;

export function getSupabaseClient(): ReturnType<typeof createClient> | null {
  if (!supabaseClient && ENV.supabaseUrl && ENV.supabaseServiceRoleKey) {
    supabaseClient = createClient(ENV.supabaseUrl, ENV.supabaseServiceRoleKey);
  }
  return supabaseClient;
}

export function getSupabaseAnonClient() {
  if (ENV.supabaseUrl && ENV.supabaseAnonKey) {
    return createClient(ENV.supabaseUrl, ENV.supabaseAnonKey);
  }
  return null;
}
