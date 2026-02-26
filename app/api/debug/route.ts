import { NextResponse } from 'next/server';

export async function GET() {
  // Only allow in development or with a secret key
  const isDev = process.env.NODE_ENV === 'development';
  
  if (!isDev) {
    return NextResponse.json({ error: 'Not available in production' }, { status: 403 });
  }

  return NextResponse.json({
    environment: process.env.NODE_ENV,
    hasGoogleAIKey: !!process.env.GOOGLE_AI_API_KEY,
    googleAIKeyLength: process.env.GOOGLE_AI_API_KEY?.length || 0,
    hasSupabaseUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
    hasSupabaseAnonKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    hasSupabaseServiceKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    availableEnvVars: Object.keys(process.env).filter(k => 
      k.includes('GOOGLE') || k.includes('SUPABASE') || k.includes('NEXT_PUBLIC')
    ),
  });
}
