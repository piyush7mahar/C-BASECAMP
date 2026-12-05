import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getCategoryTopics } from '../src/data/exploreCategories.js';
import { buildSearchEngine } from '../src/utils/search.js';
import { SEARCH_TYPES, SEARCH_DIFFICULTIES, readHeaderQuery, readSearchRoute, searchCategories, searchRoute, selectSearchResults } from '../src/utils/searchRoute.js';

const { index } = JSON.parse(readFileSync(new URL('../src/data/search-index.json', import.meta.url)));
const engine = buildSearchEngine(index);
const categories = searchCategories(index);
function route(url) {
  const { search } = new URL(url, 'https://example.invalid');
  const state = readSearchRoute(search, categories);
  const hits = state.query ? engine.search(state.query, { limit: index.length }).results : [];
  return { ...state, ...selectSearchResults(engine, state, hits) };
}

const queries = {
  Fundamentals: 'Fundamentals', else: 'Control Flow', malloc: 'Memory', printf: 'Standard Library',
  pointer: 'Pointers', pointers: 'Pointers', array: 'Arrays', arrays: 'Arrays',
  recursion: 'Recursion', 'file handling': 'File Handling', 'segmentation fault': 'Debugging',
  'linked list': 'Data Structures', structure: 'Structures', struct: 'Structures',
  string: 'Strings', strings: 'Strings', function: 'Functions', functions: 'Functions',
};
for (const [query, category] of Object.entries(queries)) {
  const result = route(searchRoute({ query }));
  assert(result.results.some((item) => item.category === category), `${query}: no match in ${category}`);
  console.log(`${query}: ${result.results.length} results, expected category present`);
}
assert.equal(route('/search?q=Fundamentals').results.filter((item) => item.category === 'Fundamentals').length, 5);
for (const { name } of categories) {
  const expected = getCategoryTopics(index, name).map(({ id }) => id);
  assert.deepEqual(route(searchRoute({ category: name.toLowerCase().replaceAll(' ', '-') })).results.map(({ id }) => id), expected);
  assert.deepEqual(route(searchRoute({ category: name.toLowerCase() })).results.map(({ id }) => id), expected);
}
assert.equal(route('/search').results.length, 166);
assert.equal(categories.length, 22);
assert.equal(route('/search?category=Not-a-real-category').invalidCategory, 'Not-a-real-category');
assert.equal(route('/search?category=Not-a-real-category&q=malloc').results.length, 0);
assert.equal(route('/search?category=Pointers&type=operator').results.length, 0);
assert.equal(route('/search?category=Pointers&type=operator').base.length, 11);
assert(route('/search?category=Pointers&difficulty=advanced').results.every(({ difficulty }) => difficulty === 'advanced'));
const narrowed = route('/search?q=malloc&type=function');
assert(narrowed.results.length && narrowed.results.every(({ type }) => type === 'function'));
const combined = route('/search?q=pointer&category=Pointers');
assert(combined.results.length && combined.results.every(({ category }) => category === 'Pointers'));
assert.equal(searchRoute({ query: '  int ** & +  ' }), '/search?q=int%20**%20%26%20%2B');
assert.equal(searchRoute({ query: '  ' }), '/search');

// Verify the full UI type/difficulty vocabulary against actual index metadata.
assert(index.every((item) => SEARCH_TYPES.includes(item.type) && SEARCH_DIFFICULTIES.includes(item.difficulty)));
for (const type of ['', ...SEARCH_TYPES]) {
  const actual = route(searchRoute({ type }));
  assert.deepEqual(actual.results.map(({ id }) => id), index.filter((item) => !type || item.type === type).map(({ id }) => id));
  console.log(`Type ${type || 'All'}: ${actual.results.length}`);
}
for (const difficulty of ['', ...SEARCH_DIFFICULTIES]) {
  const actual = route(searchRoute({ difficulty }));
  assert.deepEqual(actual.results.map(({ id }) => id), index.filter((item) => !difficulty || item.difficulty === difficulty).map(({ id }) => id));
  console.log(`Difficulty ${difficulty || 'All'}: ${actual.results.length}`);
}
for (const [category, type, difficulty] of [
  ['Fundamentals', 'lesson'], ['Fundamentals', 'algorithm'], ['Control Flow', 'keyword'],
  ['Pointers', 'concept'], ['Pointers', '', 'advanced'], ['Arrays', 'example'],
  ['File Handling', 'function'], ['Algorithms', 'algorithm'], ['Programs', 'program'],
  ['Fundamentals', '', 'beginner'], ['Pointers', '', 'intermediate'], ['Memory', '', 'advanced'],
  ['Pointers', 'concept', 'advanced'],
]) {
  const topics = getCategoryTopics(index, category);
  const { results, categoryTotal } = route(searchRoute({ category, type, difficulty }));
  assert.equal(categoryTotal, topics.length);
  assert.deepEqual(results.map(({ id }) => id), topics.filter((item) => (!type || item.type === type)
    && (!difficulty || item.difficulty === difficulty)).map(({ id }) => id));
  console.log(`${[category, type, difficulty].filter(Boolean).join(' + ')}: ${results.length} of ${categoryTotal}`);
}
assert.equal(route('/search?category=Fundamentals&type=algorithm').categoryTotal, 5);
assert.equal(route('/search?category=Fundamentals&type=algorithm').results.length, 0);
assert.equal(route('/search?type=Data_Structure').type, 'data-structure');

for (const [pathname, search, expected] of [
  ['/search', '?q=else', 'else'], ['/search', '?category=Pointers', ''],
  ['/SEARCH/', '?q=%20malloc%20', 'malloc'], ['/search', '?q=ptr&category=Pointers', 'ptr'],
  ...['/', '/explore', '/topic/kw-else', '/programs', '/index', '/account', '/community', '/messages',
    '/notifications', '/privacy', '/terms', '/playground', '/neel-run'].map((path) => [path, '?q=else', '']),
]) {
  assert.equal(readHeaderQuery({ pathname, search }), expected);
}
console.log('PASS search URL resolution, real Fuse queries, and 22 category memberships.');
