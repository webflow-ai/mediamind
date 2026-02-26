import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { analyzeImageWithGemini, analyzeVideoWithGemini, analyzePDFWithGemini, analyzeDocumentWithGemini, analyzeAudioWithGemini, generateEmbeddingWithGemini } from '@/lib/gemini';
import type { AIAnalysisResult, UploadResponse } from '@/types';

// Configure route to handle larger files (100MB limit)
export const runtime = 'nodejs';
export const maxDuration = 60; // 60 seconds timeout for Vercel Pro
// Note: Free tier has 10s limit, so we process synchronously with timeout

// File size limits (in bytes)
const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
const MAX_FILE_SIZE_MB = 100;

export async function POST(request: Request) {
  try {
    console.log('[Upload] Starting upload request...');
    
    // Parse form data
    let formData: FormData;
    try {
      formData = await request.formData();
    } catch (parseError) {
      console.error('[Upload] Failed to parse form data:', parseError);
      return NextResponse.json({ 
        success: false, 
        error: 'Failed to parse upload data. File may be too large.' 
      } satisfies UploadResponse, { status: 400 });
    }

    const file = formData.get('file') as File;
    const userId = formData.get('userId') as string;

    console.log('[Upload] Received:', { 
      hasFile: !!file, 
      userId: userId?.substring(0, 8) + '...', 
      fileName: file?.name 
    });

    if (!file) {
      return NextResponse.json({ 
        success: false, 
        error: 'No file uploaded' 
      } satisfies UploadResponse, { status: 400 });
    }

    if (!userId) {
      return NextResponse.json({ 
        success: false, 
        error: 'User ID required' 
      } satisfies UploadResponse, { status: 401 });
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ 
        success: false, 
        error: `File size exceeds ${MAX_FILE_SIZE_MB}MB limit. Your file is ${(file.size / 1024 / 1024).toFixed(2)}MB.` 
      } satisfies UploadResponse, { status: 413 });
    }

    // Validate file type
    const supportedTypes = [
      // Images
      'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml',
      // Videos
      'video/mp4', 'video/quicktime', 'video/webm', 'video/x-msvideo',
      // Documents
      'application/pdf', 'text/plain', 'text/markdown',
      'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      // Audio
      'audio/mpeg', 'audio/wav', 'audio/mp3'
    ];

    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    const supportedExtensions = [
      'jpg', 'jpeg', 'png', 'gif', 'webp', 'svg',
      'mp4', 'mov', 'webm', 'avi',
      'pdf', 'txt', 'md', 'doc', 'docx',
      'mp3', 'wav'
    ];

    const isTypeSupported = supportedTypes.includes(file.type);
    const isExtensionSupported = fileExtension ? supportedExtensions.includes(fileExtension) : false;

    if (!isTypeSupported && !isExtensionSupported) {
      console.error(`[Upload] Unsupported file type: ${file.type}, extension: ${fileExtension}`);
      return NextResponse.json({ 
        success: false, 
        error: `Unsupported file type: ${file.type || fileExtension}. Supported: images, videos, PDFs, documents, audio.` 
      } satisfies UploadResponse, { status: 400 });
    }

    console.log(`[Upload] File: ${file.name}, Size: ${(file.size / 1024 / 1024).toFixed(2)}MB, Type: ${file.type}`);

    // Create Supabase client
    let supabase;
    try {
      supabase = createServerClient();
      console.log('[Upload] Supabase client created');
    } catch (supabaseError) {
      console.error('[Upload] Failed to create Supabase client:', supabaseError);
      return NextResponse.json({ 
        success: false, 
        error: 'Database connection failed. Check environment variables.' 
      } satisfies UploadResponse, { status: 500 });
    }

    // Step A: Upload file to Supabase Storage (bucket: media-files)
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    
    const { error: uploadError } = await supabase.storage
      .from('media-files')
      .upload(fileName, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error('[Upload] Storage upload error:', uploadError);
      return NextResponse.json({ 
        success: false, 
        error: `Storage error: ${uploadError.message || 'Failed to upload file'}. Check if bucket 'media-files' exists.` 
      } satisfies UploadResponse, { status: 500 });
    }

    console.log('[Upload] File uploaded to storage successfully');

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('media-files')
      .getPublicUrl(fileName);

    // Determine file type
    const fileType = file.type.startsWith('image/') 
      ? 'image' 
      : file.type.startsWith('video/') 
      ? 'video' 
      : file.type.startsWith('audio/')
      ? 'audio'
      : 'document';

    // Create initial database record with 'analyzing' status
    const { data: fileRecord, error: dbError } = await supabase
      .from('files')
      .insert({
        user_id: userId,
        file_url: publicUrl,
        file_type: fileType,
        name: file.name,
        processing_status: 'analyzing',
        description: 'Analyzing...',
      })
      .select()
      .single();

    if (dbError) {
      console.error('[Upload] Database insert error:', dbError);
      return NextResponse.json({ 
        success: false, 
        error: `Database error: ${dbError.message || 'Failed to save file metadata'}. Check if 'files' table exists.` 
      } satisfies UploadResponse, { status: 500 });
    }

    console.log('[Upload] Database record created:', fileRecord.id);

    // Process with AI synchronously to ensure it completes on Vercel
    // Convert file to buffer for processing
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const fileMetadata = {
      name: file.name,
      type: file.type,
      size: file.size,
    };
    
    // Process immediately (synchronously) to work within Vercel's timeout
    try {
      await processFileWithAI(fileRecord.id, publicUrl, fileType, fileBuffer, fileMetadata);
      
      // Fetch updated file record
      const { data: updatedFile } = await supabase
        .from('files')
        .select()
        .eq('id', fileRecord.id)
        .single();

      return NextResponse.json({ 
        success: true, 
        file: updatedFile || fileRecord,
        message: 'File uploaded and analyzed successfully!' 
      } satisfies UploadResponse);
    } catch (aiError) {
      console.error(`[Upload] AI processing failed for ${fileRecord.id}:`, aiError);
      
      // Return success for upload but note analysis failed
      return NextResponse.json({ 
        success: true, 
        file: fileRecord,
        message: 'File uploaded but analysis failed. Will retry automatically.' 
      } satisfies UploadResponse);
    }

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Upload failed' 
    } satisfies UploadResponse, { status: 500 });
  }
}

/**
 * Process file with AI analysis
 * Step B: Analyze with Gemini 2.5 Flash
 * Step C: Generate embeddings with Gemini embedding-001
 * Step D: Update database with results
 */
async function processFileWithAI(
  fileId: string, 
  fileUrl: string, 
  fileType: string, 
  fileBuffer: Buffer,
  fileMetadata: { name: string; type: string; size: number }
) {
  const supabase = createServerClient();

  try {
    let analysis: AIAnalysisResult;

    console.log(`[${fileId}] Starting AI analysis for ${fileMetadata.name}...`);

    // Step B: AI Analysis with Gemini 2.5 Flash
    if (fileType === 'image') {
      console.log(`[${fileId}] Analyzing image with Gemini 2.5 Flash...`);
      analysis = await analyzeImageWithGemini(fileUrl);
    } else if (fileType === 'video') {
      console.log(`[${fileId}] Analyzing video with Gemini 2.5 Flash...`);
      analysis = await analyzeVideoWithGemini(fileUrl);
    } else if (fileType === 'audio') {
      console.log(`[${fileId}] Analyzing audio with Gemini 2.5 Flash...`);
      analysis = await analyzeAudioWithGemini(fileUrl);
    } else if (fileType === 'document') {
      // Check if it's a PDF
      const isPDF = fileMetadata.type === 'application/pdf' || fileMetadata.name.toLowerCase().endsWith('.pdf');
      
      if (isPDF) {
        console.log(`[${fileId}] Analyzing PDF with Gemini 2.5 Flash...`);
        analysis = await analyzePDFWithGemini(fileUrl);
      } else {
        console.log(`[${fileId}] Analyzing text document with Gemini 2.5 Flash...`);
        const text = fileBuffer.toString('utf-8');
        analysis = await analyzeDocumentWithGemini(text);
      }
    } else {
      // For other types, create basic metadata
      console.log(`[${fileId}] Creating basic metadata for ${fileType}...`);
      analysis = {
        short_description: `${fileType.charAt(0).toUpperCase() + fileType.slice(1)} file: ${fileMetadata.name}`,
        tags: [fileType, 'media', fileMetadata.name.split('.').pop() || 'file'],
        topics: [fileType, 'multimedia'],
      };
    }

    console.log(`[${fileId}] Analysis complete:`, {
      description: analysis.short_description.substring(0, 50) + '...',
      tagCount: analysis.tags.length,
      topicCount: analysis.topics.length,
    });

    // Step C: Generate embeddings with Gemini embedding-001 (optional - may fail due to quota)
    let embedding: number[] | null = null;
    try {
      console.log(`[${fileId}] Generating embeddings with Gemini...`);
      const embeddingText = `${analysis.short_description} ${analysis.tags.join(' ')} ${analysis.topics.join(' ')}`;
      embedding = await generateEmbeddingWithGemini(embeddingText);
      console.log(`[${fileId}] Embedding generated (dimension: ${embedding.length})`);
    } catch (embeddingError) {
      console.warn(`[${fileId}] ⚠️  Embedding generation failed (quota exceeded?):`, embeddingError instanceof Error ? embeddingError.message : 'Unknown error');
      console.log(`[${fileId}] Continuing without embeddings - semantic search will not work for this file`);
    }

    // Step D: Update database with analysis results
    const updateData: any = {
      description: analysis.short_description,
      tags: analysis.tags,
      topics: analysis.topics,
      processing_status: 'ready',
    };

    // Only include embedding if it was successfully generated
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

    console.log(`[${fileId}] ✓ Processing complete - status: ready${embedding ? ' (with embeddings)' : ' (without embeddings)'}`);

  } catch (error) {
    console.error(`[${fileId}] ✗ AI processing error:`, error);
    
    // Error handling: Set status to 'failed' with pending description
    await supabase
      .from('files')
      .update({ 
        description: 'Pending analysis',
        processing_status: 'failed' 
      })
      .eq('id', fileId);
  }
}
