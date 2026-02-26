#!/usr/bin/env node

/**
 * Test Gemini API Connection
 * Run: node scripts/test-gemini.js
 */

require('dotenv').config({ path: '.env.local' });
const { GoogleGenerativeAI } = require('@google/generative-ai');

console.log('🔍 Testing Gemini API...\n');

const apiKey = process.env.GOOGLE_AI_API_KEY;

if (!apiKey) {
  console.error('❌ GOOGLE_AI_API_KEY not found in .env.local');
  process.exit(1);
}

console.log(`API Key: ${apiKey.substring(0, 10)}...${apiKey.substring(apiKey.length - 5)}\n`);

async function testGemini() {
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Test 1: Text generation
    console.log('1️⃣  Testing text generation (Gemini 2.5 Flash)...');
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const result = await model.generateContent('Say "Hello, Gemini is working!" in JSON format with a key "message".');
    const response = result.response.text();
    console.log('   ✅ Response:', response.substring(0, 100) + '...\n');
    
    // Test 2: Embeddings
    console.log('2️⃣  Testing embeddings (embedding-001)...');
    const embeddingModel = genAI.getGenerativeModel({ model: 'embedding-001' });
    const embeddingResult = await embeddingModel.embedContent('test text');
    const embedding = embeddingResult.embedding.values;
    console.log(`   ✅ Embedding generated: ${embedding.length} dimensions\n`);
    
    // Test 3: Structured output
    console.log('3️⃣  Testing structured analysis...');
    const analysisPrompt = `Analyze this text and return JSON:
{
  "short_description": "A brief summary",
  "tags": ["tag1", "tag2"],
  "topics": ["topic1"]
}

Text: "A beautiful sunset at the beach with orange and pink colors."`;
    
    const analysisResult = await model.generateContent(analysisPrompt);
    const analysisResponse = analysisResult.response.text();
    console.log('   Response:', analysisResponse);
    
    // Try to parse JSON
    const jsonMatch = analysisResponse.match(/```json\n([\s\S]*?)\n```/) || 
                     analysisResponse.match(/```\n([\s\S]*?)\n```/) ||
                     [null, analysisResponse];
    const jsonText = jsonMatch[1] || analysisResponse;
    
    try {
      const parsed = JSON.parse(jsonText);
      console.log('   ✅ Parsed JSON:', parsed);
    } catch (e) {
      console.log('   ⚠️  Could not parse as JSON, but API is working');
    }
    
    console.log('\n═══════════════════════════════════════');
    console.log('✅ Gemini API is working correctly!\n');
    console.log('Your API key is valid and all models are accessible.');
    console.log('If uploads are still failing, check server logs for errors.\n');
    
  } catch (error) {
    console.error('\n❌ Gemini API test failed!\n');
    console.error('Error:', error.message);
    
    if (error.message.includes('API_KEY_INVALID')) {
      console.log('\nYour API key is invalid. Get a new one from:');
      console.log('https://aistudio.google.com/app/apikey\n');
    } else if (error.message.includes('quota')) {
      console.log('\nYou may have exceeded your API quota.');
      console.log('Check usage at: https://aistudio.google.com\n');
    } else {
      console.log('\nCheck your internet connection and try again.\n');
    }
    
    process.exit(1);
  }
}

testGemini();
