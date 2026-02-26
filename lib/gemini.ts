import { GoogleGenerativeAI } from '@google/generative-ai';

function getGeminiClient() {
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  
  if (!apiKey) {
    console.error('[Gemini] GOOGLE_AI_API_KEY is not configured');
    console.error('[Gemini] Available env vars:', Object.keys(process.env).filter(k => k.includes('GOOGLE')));
    throw new Error('GOOGLE_AI_API_KEY is not configured');
  }
  
  console.log('[Gemini] API key found, length:', apiKey.length);
  return new GoogleGenerativeAI(apiKey);
}

export async function generateEmbeddingWithGemini(text: string): Promise<number[]> {
  const genAI = getGeminiClient();
  const model = genAI.getGenerativeModel({ model: 'embedding-001' });

  const result = await model.embedContent(text);
  return result.embedding.values;
}

export async function analyzePDFWithGemini(pdfUrl: string): Promise<{ short_description: string; tags: string[]; topics: string[] }> {
  const genAI = getGeminiClient();
  // Using gemini-2.5-flash for PDF analysis
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  // Fetch the PDF
  const pdfResponse = await fetch(pdfUrl);
  const pdfBuffer = await pdfResponse.arrayBuffer();
  const base64PDF = Buffer.from(pdfBuffer).toString('base64');

  const prompt = `Analyze this PDF document carefully, paying special attention to headings, titles, and main content.

Return ONLY valid JSON in this exact format:
{
  "short_description": "A single concise sentence summarizing the document",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "topics": ["topic1", "topic2", "topic3"]
}

Requirements:
- short_description: ONE sentence (max 15 words) capturing the main topic/purpose
- tags: 5-10 relevant keywords from headings and key concepts
- topics: 3-5 main themes or categories
- Focus on headings, titles, and key sections to understand context`;

  const result = await model.generateContent([
    prompt,
    {
      inlineData: {
        data: base64PDF,
        mimeType: 'application/pdf',
      },
    },
  ]);

  const response = result.response.text();
  
  // Extract JSON from markdown code blocks if present
  const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/) || response.match(/```\n([\s\S]*?)\n```/);
  const jsonText = jsonMatch ? jsonMatch[1] : response;
  
  const parsed = JSON.parse(jsonText);
  
  // Normalize response to match our expected structure
  return {
    short_description: parsed.short_description || parsed.description || 'No description available',
    tags: Array.isArray(parsed.tags) ? parsed.tags : [],
    topics: Array.isArray(parsed.topics) ? parsed.topics : [],
  };
}

export async function analyzeDocumentWithGemini(text: string): Promise<{ short_description: string; tags: string[]; topics: string[] }> {
  const genAI = getGeminiClient();
  // Using gemini-2.5-flash for text analysis
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  // Extract first 8000 characters for better context
  const documentText = text.slice(0, 8000);

  const prompt = `Analyze this document carefully, paying special attention to headings, titles, and main content.

Return ONLY valid JSON in this exact format:
{
  "short_description": "A single concise sentence summarizing the document",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "topics": ["topic1", "topic2", "topic3"]
}

Requirements:
- short_description: ONE sentence (max 15 words) capturing the main topic/purpose
- tags: 5-10 relevant keywords from headings and key concepts
- topics: 3-5 main themes or categories
- Focus on headings, titles, and key sections to understand context

Document content:
${documentText}`;

  const result = await model.generateContent(prompt);
  const response = result.response.text();
  
  // Extract JSON from markdown code blocks if present
  const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/) || response.match(/```\n([\s\S]*?)\n```/);
  const jsonText = jsonMatch ? jsonMatch[1] : response;
  
  const parsed = JSON.parse(jsonText);
  
  // Normalize response to match our expected structure
  return {
    short_description: parsed.short_description || parsed.description || 'No description available',
    tags: Array.isArray(parsed.tags) ? parsed.tags : [],
    topics: Array.isArray(parsed.topics) ? parsed.topics : [],
  };
}

export async function analyzeVideoWithGemini(videoUrl: string): Promise<{ short_description: string; tags: string[]; topics: string[] }> {
  const genAI = getGeminiClient();
  // Using gemini-2.5-flash for video analysis
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  // Fetch the video
  const videoResponse = await fetch(videoUrl);
  const videoBuffer = await videoResponse.arrayBuffer();
  const base64Video = Buffer.from(videoBuffer).toString('base64');
  const mimeType = videoResponse.headers.get('content-type') || 'video/mp4';

  const prompt = `Analyze this video and provide a structured analysis.

Return ONLY valid JSON in this exact format:
{
  "short_description": "A single concise sentence describing what happens in the video",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "topics": ["topic1", "topic2", "topic3"]
}

Requirements:
- short_description: ONE sentence (max 15 words) describing the video content
- tags: 5-10 relevant keywords about what's shown in the video
- topics: 3-5 main themes or categories`;

  const result = await model.generateContent([
    prompt,
    {
      inlineData: {
        data: base64Video,
        mimeType,
      },
    },
  ]);

  const response = result.response.text();
  
  // Extract JSON from markdown code blocks if present
  const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/) || response.match(/```\n([\s\S]*?)\n```/);
  const jsonText = jsonMatch ? jsonMatch[1] : response;
  
  const parsed = JSON.parse(jsonText);
  
  // Normalize response to match our expected structure
  return {
    short_description: parsed.short_description || parsed.description || 'No description available',
    tags: Array.isArray(parsed.tags) ? parsed.tags : [],
    topics: Array.isArray(parsed.topics) ? parsed.topics : [],
  };
}

export async function analyzeAudioWithGemini(audioUrl: string): Promise<{ short_description: string; tags: string[]; topics: string[] }> {
  try {
    console.log('[Gemini] Analyzing audio:', audioUrl.substring(0, 100) + '...');
    const genAI = getGeminiClient();
    // Using gemini-2.5-flash for audio analysis
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    // Fetch the audio
    console.log('[Gemini] Fetching audio from URL...');
    const audioResponse = await fetch(audioUrl);
    if (!audioResponse.ok) {
      throw new Error(`Failed to fetch audio: ${audioResponse.status} ${audioResponse.statusText}`);
    }
    
    const audioBuffer = await audioResponse.arrayBuffer();
    console.log('[Gemini] Audio fetched, size:', audioBuffer.byteLength, 'bytes');
    
    const base64Audio = Buffer.from(audioBuffer).toString('base64');
    const mimeType = audioResponse.headers.get('content-type') || 'audio/mpeg';
    console.log('[Gemini] Audio MIME type:', mimeType);

    const prompt = `Analyze this audio file and provide a structured analysis.

Return ONLY valid JSON in this exact format:
{
  "short_description": "A single concise sentence describing the audio content",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "topics": ["topic1", "topic2", "topic3"]
}

Requirements:
- short_description: ONE sentence (max 15 words) describing what's in the audio (speech, music, sounds, etc.)
- tags: 5-10 relevant keywords about the audio content, genre, mood, or subject
- topics: 3-5 main themes or categories

Focus on:
- If speech: what is being discussed
- If music: genre, mood, instruments
- If sounds: what sounds are present
- Overall context and content`;

    console.log('[Gemini] Sending to Gemini API...');
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Audio,
          mimeType,
        },
      },
    ]);

    const response = result.response.text();
    console.log('[Gemini] Received response, length:', response.length);
    
    // Extract JSON from markdown code blocks if present
    const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/) || response.match(/```\n([\s\S]*?)\n```/);
    const jsonText = jsonMatch ? jsonMatch[1] : response;
    
    const parsed = JSON.parse(jsonText);
    console.log('[Gemini] Successfully parsed response');
    
    // Normalize response to match our expected structure
    return {
      short_description: parsed.short_description || parsed.description || 'No description available',
      tags: Array.isArray(parsed.tags) ? parsed.tags : [],
      topics: Array.isArray(parsed.topics) ? parsed.topics : [],
    };
  } catch (error) {
    console.error('[Gemini] Audio analysis error:', error);
    throw error;
  }
}

export async function analyzeImageWithGemini(imageUrl: string): Promise<{ short_description: string; tags: string[]; topics: string[] }> {
  try {
    console.log('[Gemini] Analyzing image:', imageUrl.substring(0, 100) + '...');
    const genAI = getGeminiClient();
    // Using gemini-2.5-flash for image analysis
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    // Fetch the image
    console.log('[Gemini] Fetching image from URL...');
    const imageResponse = await fetch(imageUrl);
    if (!imageResponse.ok) {
      throw new Error(`Failed to fetch image: ${imageResponse.status} ${imageResponse.statusText}`);
    }
    
    const imageBuffer = await imageResponse.arrayBuffer();
    console.log('[Gemini] Image fetched, size:', imageBuffer.byteLength, 'bytes');
    
    const base64Image = Buffer.from(imageBuffer).toString('base64');
    const mimeType = imageResponse.headers.get('content-type') || 'image/jpeg';
    console.log('[Gemini] Image MIME type:', mimeType);

    const prompt = `Analyze this image and provide a structured analysis.

Return ONLY valid JSON in this exact format:
{
  "short_description": "A single concise sentence describing the image",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "topics": ["topic1", "topic2", "topic3"]
}

Requirements:
- short_description: ONE sentence (max 15 words) describing what's in the image
- tags: 5-10 relevant keywords
- topics: 3-5 main themes or categories`;

    console.log('[Gemini] Sending to Gemini API...');
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Image,
          mimeType,
        },
      },
    ]);

    const response = result.response.text();
    console.log('[Gemini] Received response, length:', response.length);
    
    // Extract JSON from markdown code blocks if present
    const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/) || response.match(/```\n([\s\S]*?)\n```/);
    const jsonText = jsonMatch ? jsonMatch[1] : response;
    
    const parsed = JSON.parse(jsonText);
    console.log('[Gemini] Successfully parsed response');
    
    // Normalize response to match our expected structure
    return {
      short_description: parsed.short_description || parsed.description || 'No description available',
      tags: Array.isArray(parsed.tags) ? parsed.tags : [],
      topics: Array.isArray(parsed.topics) ? parsed.topics : [],
    };
  } catch (error) {
    console.error('[Gemini] Image analysis error:', error);
    throw error;
  }
}
