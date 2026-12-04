import assert from 'node:assert/strict';
import fs from 'node:fs';
import { getExploreCategories, getCategoryTopics, getCategoryUrl } from '../src/data/exploreCategories.js';
import { preprocessorIndex, preprocessorTopics } from '../src/data/preprocessor.js';
import { fundamentalsIndex } from '../src/data/fundamentalsIndex.js';
const { index } = JSON.parse(fs.readFileSync(new URL('../src/data/search-index.json', import.meta.url)));
const groups = getExploreCategories(index);
assert.equal(new Set(index.map(x => x.id)).size, index.length);
assert.equal(new Set(index.map(x => x.route)).size, index.length);
assert.deepEqual(getExploreCategories([]), []);
const counts = new Map();
for (const { name, topics, kind } of groups) {
  const url = new URL(getCategoryUrl(name), 'https://basecamp.test');
  assert.equal(url.pathname, '/search');
  assert(!url.searchParams.has('q'));
  assert(topics.length > 0);
  assert.equal(new Set(topics.map(t => t.id)).size, topics.length);
  assert.deepEqual(getCategoryTopics(index, url.searchParams.get('category')), topics);
  assert(['collection', 'category'].includes(kind));
  if (kind === 'category') assert.deepEqual(topics, index.filter(t => t.category === name));
  counts.set(name, topics.length);
}
const primary = groups.filter(g => g.kind === 'category').flatMap(g => g.topics);
assert.equal(primary.length, index.length, 'All indexed topics are covered once by primary categories');
assert.equal(counts.get('File Handling'), 9);
assert.equal(counts.get('Advanced C'), 9);
assert.equal(groups.find(g => g.name === 'Advanced C').kind, 'collection');
assert.equal(counts.get('Fundamentals'), fundamentalsIndex.length);
assert.equal(groups.find(g => g.name === 'Fundamentals').kind, 'category');
assert.equal(counts.get('Preprocessor'), preprocessorIndex.length);
for (const expected of ['Storage Class', 'Type Qualifier', 'Errors']) assert(counts.has(expected));
for (const obsolete of ['Files', 'Practice', 'Database Integration']) assert(!counts.has(obsolete));
assert.deepEqual(getCategoryTopics(index, 'not-a-category'), []);
for (const { id, aliases } of [...preprocessorIndex, ...fundamentalsIndex]) {
  const row = index.find(x => x.id === id);
  assert(row, id);
  assert.equal(row.route, '/topic/' + id);
  assert.deepEqual(row.aliases, aliases);
  assert(row.relatedIds.every(r => index.some(x => x.id === r)));
}
assert(preprocessorTopics.every(t => t.code && t.output && t.practice && t.viva.length === 2));
for (const [name, count] of counts) console.log(`${name}: ${count}`);
console.log(`Passed: ${index.length} unique topics, ${groups.length} non-empty exact category routes.`);
