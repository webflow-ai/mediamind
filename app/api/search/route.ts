import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { generateEmbeddingWithGemini } from '@/lib/gemini';
import { GoogleGenerativeAI } from '@google/generative-ai';

export const runtime = 'nodejs';
export const maxDuration = 30;

interface SearchRequest {
  query: string;
  userId: string;
}

/**
 * Use Gemini to perform semantic search by analyzing query and file descriptions
 */
async function semanticSearchWithGemini(query: string, files: any[]): Promise<any[]> {
  if (!process.env.GOOGLE_AI_API_KEY) {
    throw new Error('GOOGLE_AI_API_KEY not configured');
  }

  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  // Create a prompt with all file descriptions
  const filesContext = files.map((f, idx) => 
    `${idx}. "${f.description || f.name}" [Tags: ${(f.tags || []).join(', ')}]`
  ).join('\n');

  const prompt = `You are a semantic search engine. Given a search query and a list of files with descriptions and tags, identify which files are most relevant.

Search Query: "${query}"

Files:
${filesContext}

Return ONLY a JSON array of file indices (numbers) that match the query, ordered by relevance (most relevant first).
Consider:
- Semantic similarity (e.g., "sunset" matches "evening sky", "cat" matches "feline")
- Synonyms and related concepts
- Context and meaning, not just exact keywords
- Tags and topics

Return format: [0, 3, 7] (just the indices of matching files)
If no files match, return: []`;

  const result = await model.generateContent(prompt);
  const response = result.response.text();

  // Extract JSON array
  const jsonMatch = response.match(/\[[\d,\s]*\]/);
  if (!jsonMatch) {
    console.warn('[Search] Could not parse Gemini response:', response);
    return [];
  }

  const indices = JSON.parse(jsonMatch[0]);
  
  // Return files in the order specified by Gemini
  return indices.map((idx: number) => files[idx]).filter(Boolean);
}

export async function POST(request: Request) {
  try {
    console.log('[Search] Starting search request...');
    
    const body = await request.json() as SearchRequest;
    const { query, userId } = body;

    if (!query || !query.trim()) {
      return NextResponse.json({ 
        error: 'Search query is required' 
      }, { status: 400 });
    }

    if (!userId) {
      return NextResponse.json({ 
        error: 'User ID required' 
      }, { status: 401 });
    }

    console.log(`[Search] Query: "${query}", User: ${userId.substring(0, 8)}...`);

    const supabase = createServerClient();

    // First, get all user's files
    console.log('[Search] Fetching user files...');
    const { data: allFiles, error: fetchError } = await supabase
      .from('files')
      .select('*')
      .eq('user_id', userId)
      .eq('processing_status', 'ready') // Only search ready files
      .order('created_at', { ascending: false });

    if (fetchError) {
      console.error('[Search] Failed to fetch files:', fetchError);
      return NextResponse.json({ 
        error: 'Failed to fetch files' 
      }, { status: 500 });
    }

    if (!allFiles || allFiles.length === 0) {
      console.log('[Search] No files found for user');
      return NextResponse.json({ 
        results: [],
        searchType: 'none',
        message: 'No files to search'
      });
    }

    console.log(`[Search] Found ${allFiles.length} files to search`);

    let results = [];
    let searchType = 'text';

    // Try Gemini-based semantic search first
    try {
      console.log('[Search] Performing Gemini semantic search...');
      results = await semanticSearchWithGemini(query, allFiles);
      
      if (results.length > 0) {
        searchType = 'semantic';
        console.log(`[Search] Gemini semantic search found ${results.length} results`);
      } else {
        console.log('[Search] Gemini found no semantic matches, falling back to text search');
        throw new Error('No semantic matches');
      }
    } catch (semanticError) {
      console.warn('[Search] Semantic search failed:', semanticError instanceof Error ? semanticError.message : 'Unknown error');
      console.log('[Search] Falling back to text search...');
      
      // Fallback to simple text matching
      const queryLower = query.toLowerCase();
      results = allFiles.filter(file => {
        const nameMatch = file.name?.toLowerCase().includes(queryLower);
        const descMatch = file.description?.toLowerCase().includes(queryLower);
        const tagsMatch = file.tags?.some((tag: string) => tag.toLowerCase().includes(queryLower));
        return nameMatch || descMatch || tagsMatch;
      });
      
      searchType = 'text';
      console.log(`[Search] Text search found ${results.length} results`);
    }

    return NextResponse.json({ 
      results,
      searchType,
      message: results.length > 0
        ? `Found ${results.length} ${searchType === 'semantic' ? 'similar' : 'matching'} files`
        : 'No results found'
    });

  } catch (error) {
    console.error('[Search] Error:', error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Search failed' 
    }, { status: 500 });
  }
}
