import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { analyzeImageWithGemini, analyzeVideoWithGemini, analyzePDFWithGemini, analyzeDocumentWithGemini, analyzeAudioWithGemini, generateEmbeddingWithGemini } from '@/lib/gemini';
import type { AIAnalysisResult } from '@/types';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const { fileId } = await request.json();

    if (!fileId) {
      return NextResponse.json({ error: 'File ID required' }, { status: 400 });
    }

    const supabase = createServerClient();

    // Get file record
    const { data: file, error: fetchError } = await supabase
      .from('files')
      .select()
      .eq('id', fileId)
      .single();

    if (fetchError || !file) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 });
    }

    // Update status to analyzing
    await supabase
      .from('files')
      .update({ processing_status: 'analyzing', description: 'Retrying analysis...' })
      .eq('id', fileId);

    // Perform analysis
    let analysis: AIAnalysisResult;

    console.log(`[Retry] Analyzing ${file.file_type} file: ${file.name}`);

    if (file.file_type === 'image') {
      analysis = await analyzeImageWithGemini(file.file_url);
    } else if (file.file_type === 'video') {
      analysis = await analyzeVideoWithGemini(file.file_url);
    } else if (file.file_type === 'audio') {
      analysis = await analyzeAudioWithGemini(file.file_url);
    } else if (file.file_type === 'document') {
      const isPDF = file.name.toLowerCase().endsWith('.pdf');
      
      if (isPDF) {
        analysis = await analyzePDFWithGemini(file.file_url);
      } else {
        // Fetch document content
        const response = await fetch(file.file_url);
        const text = await response.text();
        analysis = await analyzeDocumentWithGemini(text);
      }
    } else {
      analysis = {
        short_description: `${file.file_type} file: ${file.name}`,
        tags: [file.file_type, 'media'],
        topics: [file.file_type],
      };
    }

    // Generate embeddings (optional)
    let embedding: number[] | null = null;
    try {
      const embeddingText = `${analysis.short_description} ${analysis.tags.join(' ')} ${analysis.topics.join(' ')}`;
      embedding = await generateEmbeddingWithGemini(embeddingText);
    } catch (embeddingError) {
      console.warn('[Retry] Embedding generation failed:', embeddingError);
    }

    // Update database
    const updateData: any = {
      description: analysis.short_description,
      tags: analysis.tags,
      topics: analysis.topics,
      processing_status: 'ready',
    };

    if (embedding) {
      updateData.embedding = embedding;
    }

    const { error: updateError } = await supabase
      .from('files')
      .update(updateData)
      .eq('id', fileId);

    if (updateError) {
      throw new Error(`Database update failed: ${updateError.message}`);
    }

    // Fetch updated file
    const { data: updatedFile } = await supabase
      .from('files')
      .select()
      .eq('id', fileId)
      .single();

    return NextResponse.json({ 
      success: true, 
      file: updatedFile,
      message: 'Analysis completed successfully' 
    });

  } catch (error) {
    console.error('[Retry] Error:', error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Analysis failed' 
    }, { status: 500 });
  }
}
