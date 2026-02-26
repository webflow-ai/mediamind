#!/usr/bin/env node

/**
 * Environment Variables Validation Script
 * Run: node scripts/check-env.js
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Checking environment variables...\n');

// Required environment variables
const REQUIRED_VARS = {
  'NEXT_PUBLIC_SUPABASE_URL': {
    description: 'Supabase project URL',
    example: 'https://xxxxx.supabase.co',
    where: 'Supabase Dashboard → Settings → API → Project URL'
  },
  'NEXT_PUBLIC_SUPABASE_ANON_KEY': {
    description: 'Supabase anonymous key (public)',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    where: 'Supabase Dashboard → Settings → API → Project API keys → anon/public'
  },
  'SUPABASE_SERVICE_ROLE_KEY': {
    description: 'Supabase service role key (secret)',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    where: 'Supabase Dashboard → Settings → API → Project API keys → service_role'
  },
  'GOOGLE_AI_API_KEY': {
    description: 'Google AI API key for Gemini',
    example: 'AIzaSy...',
    where: 'https://aistudio.google.com/app/apikey'
  }
};

// Check if .env.local exists
const envPath = path.join(process.cwd(), '.env.local');
if (!fs.existsSync(envPath)) {
  console.error('❌ .env.local file not found!\n');
  console.log('Create .env.local file with the following variables:\n');
  Object.entries(REQUIRED_VARS).forEach(([key, info]) => {
    console.log(`${key}=${info.example}`);
  });
  console.log('\nSee .env.example for reference.');
  process.exit(1);
}

// Check file encoding
const fileBuffer = fs.readFileSync(envPath);
const isUTF16 = fileBuffer[0] === 0xFF && fileBuffer[1] === 0xFE;
if (isUTF16) {
  console.error('❌ .env.local is encoded as UTF-16!\n');
  console.log('The file must be UTF-8 encoded.');
  console.log('Fix: Recreate the file or convert encoding to UTF-8.\n');
  process.exit(1);
}

// Load environment variables
require('dotenv').config({ path: envPath });

let hasErrors = false;
let hasWarnings = false;

// Check each required variable
Object.entries(REQUIRED_VARS).forEach(([key, info]) => {
  const value = process.env[key];
  
  if (!value || value === `your_${key.toLowerCase()}_here` || value.includes('your_')) {
    console.error(`❌ ${key}`);
    console.log(`   Missing or placeholder value`);
    console.log(`   Description: ${info.description}`);
    console.log(`   Get from: ${info.where}\n`);
    hasErrors = true;
  } else {
    console.log(`✅ ${key}`);
    console.log(`   Value: ${value.substring(0, 20)}...`);
    console.log(`   Length: ${value.length} characters\n`);
  }
});

// Additional checks
console.log('📋 Additional Checks:\n');

// Check Supabase URL format
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
if (supabaseUrl && !supabaseUrl.startsWith('https://')) {
  console.warn('⚠️  NEXT_PUBLIC_SUPABASE_URL should start with https://\n');
  hasWarnings = true;
}

// Check if keys look valid
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (anonKey && !anonKey.startsWith('eyJ')) {
  console.warn('⚠️  NEXT_PUBLIC_SUPABASE_ANON_KEY should start with "eyJ" (JWT format)\n');
  hasWarnings = true;
}

const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (serviceKey && !serviceKey.startsWith('eyJ')) {
  console.warn('⚠️  SUPABASE_SERVICE_ROLE_KEY should start with "eyJ" (JWT format)\n');
  hasWarnings = true;
}

const geminiKey = process.env.GOOGLE_AI_API_KEY;
if (geminiKey && !geminiKey.startsWith('AIza')) {
  console.warn('⚠️  GOOGLE_AI_API_KEY should start with "AIza"\n');
  hasWarnings = true;
}

// Summary
console.log('═══════════════════════════════════════\n');
if (hasErrors) {
  console.error('❌ Environment check FAILED');
  console.log('\nFix the errors above and run this script again.');
  console.log('Then restart your dev server: npm run dev\n');
  process.exit(1);
} else if (hasWarnings) {
  console.warn('⚠️  Environment check passed with warnings');
  console.log('\nReview the warnings above.');
  console.log('Your app may still work, but double-check the values.\n');
  process.exit(0);
} else {
  console.log('✅ All environment variables are configured correctly!\n');
  console.log('Next steps:');
  console.log('1. Run: npm run dev');
  console.log('2. Navigate to: http://localhost:3000');
  console.log('3. Test file upload\n');
  process.exit(0);
}
