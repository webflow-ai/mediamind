/**
 * Test Deployment Script
 * 
 * Run this after deploying to Vercel to verify everything works.
 * Usage: node scripts/test-deployment.js https://your-app.vercel.app
 */

const deploymentUrl = process.argv[2];

if (!deploymentUrl) {
  console.error('❌ Please provide your Vercel deployment URL');
  console.log('Usage: node scripts/test-deployment.js https://your-app.vercel.app');
  process.exit(1);
}

console.log('🧪 Testing deployment:', deploymentUrl);
console.log('');

async function testEndpoint(name, path, expectedStatus = 200) {
  try {
    const url = `${deploymentUrl}${path}`;
    console.log(`Testing ${name}...`);
    
    const response = await fetch(url);
    
    if (response.status === expectedStatus) {
      console.log(`✅ ${name} - OK (${response.status})`);
      return true;
    } else {
      console.log(`⚠️  ${name} - Unexpected status: ${response.status}`);
      return false;
    }
  } catch (error) {
    console.log(`❌ ${name} - Error: ${error.message}`);
    return false;
  }
}

async function runTests() {
  console.log('Running deployment tests...\n');
  
  const results = [];
  
  // Test 1: Homepage
  results.push(await testEndpoint('Homepage', '/'));
  
  // Test 2: Login page
  results.push(await testEndpoint('Login page', '/login'));
  
  // Test 3: Dashboard (should redirect to login if not authenticated)
  results.push(await testEndpoint('Dashboard', '/dashboard', 307));
  
  // Test 4: Health check API
  results.push(await testEndpoint('Health API', '/api/health'));
  
  // Test 5: Files API (should require auth)
  results.push(await testEndpoint('Files API', '/api/files', 401));
  
  console.log('\n' + '='.repeat(50));
  
  const passed = results.filter(r => r).length;
  const total = results.length;
  
  console.log(`\nResults: ${passed}/${total} tests passed`);
  
  if (passed === total) {
    console.log('\n✅ All tests passed! Your deployment looks good.');
    console.log('\nNext steps:');
    console.log('1. Create an account on your deployed site');
    console.log('2. Try uploading a test image');
    console.log('3. Verify AI analysis completes');
    console.log('4. Test search functionality');
  } else {
    console.log('\n⚠️  Some tests failed. Check the errors above.');
    console.log('\nCommon issues:');
    console.log('- Environment variables not set in Vercel');
    console.log('- Deployment still in progress');
    console.log('- DNS not propagated yet');
    console.log('\nSee VERCEL_TROUBLESHOOTING.md for help.');
  }
  
  console.log('');
}

runTests().catch(error => {
  console.error('❌ Test suite failed:', error);
  process.exit(1);
});
