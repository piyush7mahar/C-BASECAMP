/**
 * Comprehensive search quality tests for requirement #38.
 * Tests all required queries plus typos, verifying ranked results.
 */
import fs from 'fs';
import path from 'path';
import { buildSearchEngine } from './../src/utils/search.js';

const index = JSON.parse(fs.readFileSync(path.resolve('src/data/search-index.json'), 'utf8'));

const se = buildSearchEngine(index.index);

const queries = [
  // Requirement 38 - core queries
  'int',
  'int **',
  'pointer',
  'pointer to pointer',
  'malloc',
  'malloc vs calloc',
  'printf',
  '%zu',
  '*',
  '&',
  '->',
  'recursion',
  'factorial recursion',
  'array',
  '2d array',
  'reverse array',
  'string',
  'strcmp',
  'structure',
  'struct',
  'union',
  'enum',
  'typedef',
  'file',
  'fopen',
  'EOF',
  'linked list',
  'stack',
  'queue',
  'BST',
  'DFS',
  'quick sort',
  'segmentation fault',
  'undefined behavior',
  'scanf skipping input',
  'how to reverse a string',
  'why do I need & in scanf',
  'char array vs char pointer',
  // Natural language queries
  'how pointers work',
  'how to allocate memory',
  'difference between malloc and calloc',
  'difference between array and pointer',
  'difference between structure and union',
  'how recursion works',
  'how to read a file',
  'how to write a file',
  'how to sort an array',
  'how to pass array to function',
  'how to return pointer from function',
  'what is int **',
  'why segmentation fault happens',
  'why scanf is not working',
  'why fgets reads newline',
  'how to remove newline from string',
  'what does static mean',
  'what does %zu mean',
  'what is EOF',
  'what is NULL',
  'what is void pointer',
  'how linked list works',
  // Program intent searches
  'prime number program',
  'factorial program',
  'palindrome program',
  'reverse string',
  'matrix multiplication',
  'student structure',
  'file read program',
  'file write program',
  'linked list insertion',
  'stack using array',
  'queue using linked list',
  'binary search',
  // Errors
  'undefined reference',
  'expected ;',
  'undeclared identifier',
  'implicit declaration',
  'incompatible pointer type',
  'conflicting types',
  'multiple definition',
  'array out of bounds',
  'format mismatch',
  'stack overflow',
  'memory leak',
  'double free',
  'use after free',
  // Headers
  'stdio.h',
  'stdlib.h',
  'string.h',
  'math.h',
  'ctype.h',
  'stdint.h',
  'stdbool.h',
  'stddef.h',
  'time.h',
  'limits.h',
  'float.h',
  'errno.h',
  'assert.h',
  // Data structures / algorithms
  'linked list',
  'binary tree',
  'graph',
  'merge sort',
  'linear search',
  // Keywords
  'static',
  'extern',
  'volatile',
  'const',
  'sizeof',
  'macros',
  'header files',
  'command line arguments',
];

const typos = [
  ['pritnf', 'printf'],
  ['maloc', 'malloc'],
  ['strcut', 'struct'],
  ['recusrion', 'recursion'],
  ['ponter', 'pointer'],
];

let passed = 0;
let failed = 0;
const failures = [];

function check(query, opts = {}) {
  const { minResults = 1, mustIncludeTitle, mustNotIncludeTitle, expectFirst, checkSuggestion = false } = opts;
  const res = se.search(query);
  let ok = true;
  let reason = '';

  if (res.results.length < minResults) {
    ok = false; reason = `only ${res.results.length} result(s)`;
  }
  if (ok && expectFirst && res.results[0] && res.results[0].title !== expectFirst) {
    ok = false; reason = `expected first "${expectFirst}", got "${res.results[0] ? res.results[0].title : 'none'}"`;
  }
  if (ok && mustIncludeTitle) {
    const found = res.results.some((r) => r.title === mustIncludeTitle);
    if (!found) { ok = false; reason = `missing "${mustIncludeTitle}"`; }
  }
  if (ok && mustNotIncludeTitle) {
    const found = res.results.some((r) => r.title === mustNotIncludeTitle);
    if (found) { ok = false; reason = `unexpectedly included "${mustNotIncludeTitle}"`; }
  }

  if (ok) { passed++; return { ok: true, res }; }
  failed++;
  failures.push({ query, reason, res: res.results.map((r) => r.title) });
  return { ok: false, res };
}

console.log('='.repeat(70));
console.log('SEARCH QUALITY TESTS (requirement #38)');
console.log('='.repeat(70));

for (const q of queries) {
  check(q);
}

// Typo tolerance tests
console.log('\n--- Typo tolerance ---');
for (const [typo, expected] of typos) {
  const res = se.search(typo);
  const suggestion = res.suggestion;
  const top = res.results[0];
  const ok = suggestion === expected || (top && top.title === expected);
  if (ok) { passed++; }
  else {
    failed++;
    failures.push({ query: typo, reason: `expected suggestion/first "${expected}", got suggestion="${suggestion}" first="${top ? top.title : 'none'}"`, res: res.results.map((r) => r.title) });
  }
}

// Verify key queries rank correctly
console.log('\n--- Ranking verification ---');
const rankingChecks = [
  { q: 'printf', expectFirst: 'printf()' },
  { q: 'pointer', expectFirst: 'pointer' },
  { q: 'malloc', expectFirst: 'malloc()' },
  { q: 'int', expectFirst: 'int' },
  { q: 'recursion', expectFirst: 'recursion' },
  { q: 'array', expectFirst: 'array' },
  { q: 'struct', expectFirst: 'structure' },
  { q: 'segmentation fault', expectFirst: 'segmentation fault' },
];
for (const { q, expectFirst } of rankingChecks) {
  check(q, { expectFirst });
}

console.log('\n=== RESULTS ===');
console.log(`Passed: ${passed}`);
console.log(`Failed: ${failed}`);
console.log(`Total:  ${passed + failed}`);

if (failures.length > 0) {
  console.log('\n--- FAILURES ---');
  for (const f of failures) {
    console.log(`\nQuery: "${f.query}"`);
    console.log(`  Reason: ${f.reason}`);
    console.log(`  Results: [${f.res.slice(0, 6).join(', ')}]`);
  }
  process.exit(1);
} else {
  console.log('\nAll search quality tests passed!');
}
