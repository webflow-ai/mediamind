#!/usr/bin/env node

/**
 * Supabase Setup Verification Script
 * Run: node scripts/verify-supabase.js
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

console.log('🔍 Verifying Supabase setup...\n');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function verify() {
  let hasErrors = false;

  // Check 1: Storage bucket
  console.log('1️⃣  Checking storage bucket "media-files"...');
  try {
    const { data: buckets, error } = await supabase.storage.listBuckets();
    
    if (error) {
      console.error('   ❌ Error listing buckets:', error.message);
      hasErrors = true;
    } else {
      const mediaFilesBucket = buckets.find(b => b.id === 'media-files');
      
      if (mediaFilesBucket) {
        console.log('   ✅ Bucket exists');
        console.log(`   Public: ${mediaFilesBucket.public}`);
        console.log(`   File size limit: ${(mediaFilesBucket.file_size_limit / 1024 / 1024).toFixed(0)}MB\n`);
        
        if (!mediaFilesBucket.public) {
          console.warn('   ⚠️  Bucket is not public! Users may not be able to view files.\n');
        }
      } else {
        console.error('   ❌ Bucket "media-files" does not exist!');
        console.log('   Fix: Run supabase_complete_setup.sql in Supabase SQL Editor\n');
        hasErrors = true;
      }
    }
  } catch (err) {
    console.error('   ❌ Error:', err.message);
    hasErrors = true;
  }

  // Check 2: Files table
  console.log('2️⃣  Checking "files" table...');
  try {
    const { data, error } = await supabase
      .from('files')
      .select('id')
      .limit(1);
    
    if (error) {
      if (error.message.includes('relation "public.files" does not exist')) {
        console.error('   ❌ Table "files" does not exist!');
        console.log('   Fix: Run supabase_complete_setup.sql in Supabase SQL Editor\n');
        hasErrors = true;
      } else {
        console.error('   ❌ Error:', error.message);
        hasErrors = true;
      }
    } else {
      console.log('   ✅ Table exists');
      console.log(`   Current records: ${data.length}\n`);
    }
  } catch (err) {
    console.error('   ❌ Error:', err.message);
    hasErrors = true;
  }

  // Check 3: Test storage upload
  console.log('3️⃣  Testing storage upload...');
  try {
    const testFile = Buffer.from('test');
    const testPath = 'test/test.txt';
    
    const { error: uploadError } = await supabase.storage
      .from('media-files')
      .upload(testPath, testFile, {
        contentType: 'text/plain',
        upsert: true
      });
    
    if (uploadError) {
      console.error('   ❌ Upload failed:', uploadError.message);
      console.log('   This might be a permissions issue.\n');
      hasErrors = true;
    } else {
      console.log('   ✅ Upload successful');
      
      // Clean up test file
      await supabase.storage.from('media-files').remove([testPath]);
      console.log('   ✅ Cleanup successful\n');
    }
  } catch (err) {
    console.error('   ❌ Error:', err.message);
    hasErrors = true;
  }

  // Summary
  console.log('═══════════════════════════════════════\n');
  if (hasErrors) {
    console.error('❌ Supabase setup verification FAILED\n');
    console.log('Fix the errors above, then run:');
    console.log('1. Execute supabase_complete_setup.sql in Supabase SQL Editor');
    console.log('2. Run this script again: npm run verify-supabase');
    console.log('3. Restart dev server: npm run dev\n');
    process.exit(1);
  } else {
    console.log('✅ Supabase setup is complete!\n');
    console.log('You can now:');
    console.log('1. Start dev server: npm run dev');
    console.log('2. Test file upload at http://localhost:3000/dashboard\n');
    process.exit(0);
  }
}

verify().catch(err => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
