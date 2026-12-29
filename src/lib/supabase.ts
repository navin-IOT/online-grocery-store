import { createClient, SupabaseClient } from '@supabase/supabase-js';

function normalizeEnvValue(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/^['"]|['"]$/g, '');
}

function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const supabaseUrl = normalizeEnvValue(import.meta.env.VITE_SUPABASE_URL);
const supabaseAnonKey = normalizeEnvValue(import.meta.env.VITE_SUPABASE_ANON_KEY);

const hasValidUrl = isValidHttpUrl(supabaseUrl);
const hasAnonKey = Boolean(supabaseAnonKey);

let client: SupabaseClient | null = null;
let initError: string | null = null;

if (!supabaseUrl || !hasAnonKey) {
  initError =
    'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment.';
} else if (!hasValidUrl) {
  const looksLikeApiKey = /^(sb_|eyJ)/i.test(supabaseUrl);
  let reason = 'Malformed URL';
  if (looksLikeApiKey) {
    reason =
      'Value looks like a Supabase API key instead of a project URL — check that VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are not swapped in your Secrets / Environment Variables.';
  } else {
    try {
      const parsed = new URL(supabaseUrl);
      reason = `Unsupported protocol "${parsed.protocol}" (expected http: or https:)`;
    } catch (err) {
      reason = err instanceof Error ? err.message : 'Unable to parse URL';
    }
  }
  const sanitizedPreview = looksLikeApiKey
    ? `${supabaseUrl.slice(0, 14)}… (redacted, ${supabaseUrl.length} chars)`
    : supabaseUrl.replace(/[\r\n\t]/g, ' ').slice(0, 80);
  console.error('[Supabase Config] Invalid VITE_SUPABASE_URL:', {
    value: sanitizedPreview,
    length: supabaseUrl.length,
    reason,
  });
  initError = `Invalid VITE_SUPABASE_URL (${sanitizedPreview}): ${reason}`;
} else {
  try {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    });
  } catch (err) {
    initError =
      err instanceof Error ? err.message : 'Failed to initialize the Supabase client.';
    client = null;
  }
}

export const supabase: SupabaseClient | null = client;
export const isSupabaseConfigured = Boolean(client);
export const supabaseConfigError: string | null = initError;

export function getSupabaseClient(): SupabaseClient {
  if (!supabase) {
    throw new Error(supabaseConfigError || 'Supabase client is unavailable.');
  }
  return supabase;
}
