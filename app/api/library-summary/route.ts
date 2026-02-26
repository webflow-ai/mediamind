import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export const runtime = 'nodejs';
export const maxDuration = 30;

interface SummaryRequest {
  userId: string;
  fileCount: number;
  files: Array<{
    type: string;
    description?: string;
    tags?: string[];
  }>;
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as SummaryRequest;
    const { fileCount, files } = body;

    if (!process.env.GOOGLE_AI_API_KEY) {
      return NextResponse.json({ 
        error: 'AI service not configured' 
      }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    // Create context about the library
    const fileTypes = files.reduce((acc, f) => {
      acc[f.type] = (acc[f.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const sampleDescriptions = files
      .filter(f => f.description)
      .slice(0, 5)
      .map(f => `- ${f.description}`)
      .join('\n');

    const allTags = files
      .flatMap(f => f.tags || [])
      .slice(0, 15)
      .join(', ');

    const prompt = `You are a witty AI librarian. Generate a single creative, humorous, and insightful sentence (max 25 words) that summarizes this media library.

Library Stats:
- Total files: ${fileCount}
- File types: ${Object.entries(fileTypes).map(([type, count]) => `${count} ${type}${count > 1 ? 's' : ''}`).join(', ')}

Sample content:
${sampleDescriptions}

Common tags: ${allTags}

Requirements:
- ONE sentence only (max 25 words)
- Be witty, creative, and fun
- Reference the content types and themes
- Make it personal and engaging
- Don't use quotes or markdown

Example styles:
- "A delightful chaos of cat photos, work documents, and that one video you'll definitely watch later."
- "Your digital attic: where vacation memories meet forgotten PDFs and random screenshots."
- "A curated collection of life's moments, from sunsets to spreadsheets."

Generate a unique, witty summary:`;

    const result = await model.generateContent(prompt);
    const summary = result.response.text().trim().replace(/^["']|["']$/g, '');

    return NextResponse.json({ summary });

  } catch (error) {
    console.error('[Library Summary] Error:', error);
    return NextResponse.json({ 
      error: 'Failed to generate summary' 
    }, { status: 500 });
  }
}
