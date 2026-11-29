import { createClient } from "@supabase/supabase-js";
import { validatePublicAuthConfig } from "./public-auth-config";
const config=validatePublicAuthConfig(import.meta.env.VITE_SUPABASE_URL,import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY);
export const isSupabaseConfigured=Boolean(config);
// Never initiate authentication using the fallback. It only keeps imports safe on unconfigured deployments.
export const supabase=createClient(config?.url || "https://placeholder.supabase.co",config?.key || "placeholder-anon-key",{
  auth:{persistSession:!!config,autoRefreshToken:!!config,detectSessionInUrl:!!config}
});
