import { NextResponse } from 'next/server';

export async function GET() {
  const isConfigured = {
    supabase: !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    supabaseServiceRole: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    openai: !!process.env.OPENAI_API_KEY,
    gemini: !!process.env.GOOGLE_AI_API_KEY,
  };

  const allConfigured = Object.values(isConfigured).every(Boolean);

  return NextResponse.json({
    configured: isConfigured,
    ready: allConfigured,
    message: allConfigured 
      ? 'All services configured' 
      : 'Some services need configuration. Check .env.local',
    debug: {
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ? 'set' : 'missing',
      supabaseAnon: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'set' : 'missing',
      serviceRole: process.env.SUPABASE_SERVICE_ROLE_KEY ? 'set' : 'missing',
      gemini: process.env.GOOGLE_AI_API_KEY ? 'set' : 'missing',
    }
  });
}
