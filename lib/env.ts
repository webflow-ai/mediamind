// Client-side environment variables helper
// Debug logging
if (typeof window !== 'undefined') {
  console.log('🔍 Environment Debug (Client-side):');
  console.log('NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
  console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? '✓ Present' : '✗ Missing');
  console.log('All NEXT_PUBLIC env keys:', Object.keys(process.env).filter(k => k.startsWith('NEXT_PUBLIC')));
}

export const env = {
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
  },
};

// Validate environment variables
export function validateEnv() {
  const missing: string[] = [];

  if (!env.supabase.url) missing.push('NEXT_PUBLIC_SUPABASE_URL');
  if (!env.supabase.anonKey) missing.push('NEXT_PUBLIC_SUPABASE_ANON_KEY');

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables:\n${missing.map(v => `  - ${v}`).join('\n')}\n\n` +
      'Please check your .env.local file and restart the dev server.'
    );
  }

  return true;
}
