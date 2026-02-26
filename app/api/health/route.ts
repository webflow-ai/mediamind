import { NextResponse } from 'next/server';

export async function GET() {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      api: 'operational',
      supabase: process.env.NEXT_PUBLIC_SUPABASE_URL ? 'configured' : 'not configured',
      openai: process.env.OPENAI_API_KEY ? 'configured' : 'not configured',
    },
  };

  return NextResponse.json(health);
}
