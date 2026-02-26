import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';

export const runtime = 'nodejs';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { description, tags } = body;

    const supabase = createServerClient();

    // Update file metadata
    const { data, error } = await supabase
      .from('files')
      .update({
        description,
        tags,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[Update File] Error:', error);
      return NextResponse.json({ 
        error: 'Failed to update file' 
      }, { status: 500 });
    }

    return NextResponse.json({ file: data });

  } catch (error) {
    console.error('[Update File] Error:', error);
    return NextResponse.json({ 
      error: 'Failed to update file' 
    }, { status: 500 });
  }
}
