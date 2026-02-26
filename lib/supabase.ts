import { createBrowserClient } from '@supabase/ssr';
import { env, validateEnv } from './env';

export function createClient() {
  // Validate environment variables
  validateEnv();

  return createBrowserClient(env.supabase.url, env.supabase.anonKey);
}
