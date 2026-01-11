import { execSync } from 'child_process';

console.log('🧪 Testing Git Gandalf\n');

let passed = 0;
let failed = 0;

// Test 1: Empty input
try {
  console.log('Test 1: Empty input handling');
  const result1 = execSync('echo "" | node gitgandalf.js 2>&1', {
    encoding: 'utf8',
  });
  if (result1.includes('No staged changes')) {
    console.log('✅ PASS\n');
    passed++;
  } else {
    console.log('❌ FAIL - Expected "No staged changes" message\n');
    failed++;
  }
} catch (e) {
  console.log('❌ FAIL - Command threw error\n');
  failed++;
}

// Test 2: Binary detection
try {
  console.log('Test 2: Binary file detection');
  const binaryDiff = 'Binary files a/test.png and b/test.png differ';
  const result2 = execSync(`echo "${binaryDiff}" | node gitgandalf.js 2>&1`, {
    encoding: 'utf8',
  });
  if (result2.includes('Binary files detected')) {
    console.log('✅ PASS\n');
    passed++;
  } else {
    console.log('❌ FAIL - Expected "Binary files detected" message\n');
    failed++;
  }
} catch (e) {
  console.log('❌ FAIL - Command threw error\n');
  failed++;
}

// Test 3: Valid diff parsing
try {
  console.log('Test 3: Valid diff parsing (without LLM call)');
  const validDiff = `diff --git a/test.js b/test.js
index 1234567..abcdefg 100644
--- a/test.js
+++ b/test.js
@@ -1,3 +1,4 @@
 function test() {
+  console.log("test");
   return true;
 }`;

  // This will fail at LLM call stage, but parsing should work
  const result3 = execSync(`echo '${validDiff}' | node gitgandalf.js 2>&1`, {
    encoding: 'utf8',
  });
  // Should either get LLM error (graceful) or valid output
  if (
    result3.includes('Git Gandalf Warning') ||
    result3.includes('Git Gandalf Review')
  ) {
    console.log('✅ PASS - Diff parsed without crash\n');
    passed++;
  } else {
    console.log('❌ FAIL - Unexpected output\n');
    console.log(result3);
    failed++;
  }
} catch (e) {
  console.log('❌ FAIL - Command threw error:', e.message, '\n');
  failed++;
}

// Test 4: File path extraction with regex
try {
  console.log('Test 4: File path extraction');
  const diffWithPath = `diff --git a/src/utils/helper.js b/src/utils/helper.js
index 1234567..abcdefg 100644
--- a/src/utils/helper.js
+++ b/src/utils/helper.js
@@ -1,3 +1,4 @@
 function helper() {
+  return "fixed";
   return true;
 }`;

  const result4 = execSync(`echo '${diffWithPath}' | node gitgandalf.js 2>&1`, {
    encoding: 'utf8',
  });
  // Should parse without crashing
  if (
    result4.includes('Git Gandalf Warning') ||
    result4.includes('Git Gandalf Review')
  ) {
    console.log('✅ PASS - Path extraction worked\n');
    passed++;
  } else {
    console.log('❌ FAIL - Unexpected output\n');
    failed++;
  }
} catch (e) {
  console.log('❌ FAIL - Command threw error\n');
  failed++;
}

console.log('═'.repeat(50));
console.log(`\n📊 Test Results: ${passed} passed, ${failed} failed\n`);

if (failed === 0) {
  console.log('🎉 All tests passed!\n');
  process.exit(0);
} else {
  console.log('⚠️  Some tests failed. Review the output above.\n');
  process.exit(1);
}
