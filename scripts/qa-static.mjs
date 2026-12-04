import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { index as generatedIndex, categories as generatedCategories } from './build-search-index.js';
import { INTERNAL_LESSON_TOPICS, TOPIC_ID_ALIASES } from '../src/data/catalogRules.js';
import { preprocessorTopics } from '../src/data/preprocessor.js';
import { getExploreCategories, getCategoryTopics, getCategoryUrl } from '../src/data/exploreCategories.js';

// Vite's React plugin already uses Babel; resolve its dependency without
// assuming npm hoists a transitive dependency to the top-level node_modules.
const require = createRequire(import.meta.url);
const reactPluginRequire = createRequire(require.resolve('@vitejs/plugin-react'));
const babelRequire = createRequire(reactPluginRequire.resolve('@babel/core'));
const { parse } = babelRequire('@babel/parser');
const root = fileURLToPath(new URL('../', import.meta.url));
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const { index, categories } = JSON.parse(read('src/data/search-index.json'));
assert.deepEqual(index, generatedIndex, 'Search index is stale; run npm run build:search-index.');
assert.deepEqual(categories, generatedCategories);
const getProp = (node) => node.key?.name ?? node.key?.value;
const jsxFiles = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((ent) => {
  const p = resolve(dir, ent.name);
  return ent.isDirectory() ? jsxFiles(p) : ['.js', '.jsx'].includes(extname(p)) ? [p] : [];
});
const programs = new Map(jsxFiles(resolve(root, 'src')).map((file) => [file, parse(readFileSync(file, 'utf8'), {
  sourceType: 'module', plugins: ['jsx'],
}).program]));
const programAt = (file) => programs.get(resolve(root, file));
function getDecl(program, name) {
  return program.body.flatMap((node) => (node.declaration || node).declarations || [])
    .find((decl) => decl.id.name === name)?.init;
}
function walk(node, visit) {
  if (!node || typeof node !== 'object') return;
  if (node.type) visit(node);
  for (const [key, child] of Object.entries(node)) {
    if (['loc','start','end','extra'].includes(key)) continue;
    if (Array.isArray(child)) child.forEach((entry) => walk(entry, visit));
    else walk(child, visit);
  }
}

const lessonModules = {
  'fundamentals.jsx': 'fundamentalsLessons', 'dataTypes.jsx': 'dataTypeLessons',
  'operators.jsx': 'operatorLessons', 'io.jsx': 'ioLessons', 'controlFlow.jsx': 'controlFlowLessons',
};
const lessonIds = new Set();
for (const [filename, exportName] of Object.entries(lessonModules)) {
  const program = programAt('src/data/lessons/' + filename);
  const lessons = getDecl(program, exportName);
  assert.equal(lessons?.type, 'ObjectExpression', filename + ': missing lesson definitions');
  for (const property of lessons.properties) {
    const id = getProp(property);
    const call = property.value;
    assert.equal(call?.callee?.name, 'createLesson', id + ': unexpected lesson definition');
    assert.equal(call.arguments[0]?.value, id, id + ': inconsistent registry key');
    const arg = call.arguments[1];
    const sections = getDecl(program, arg?.type === 'CallExpression' ? arg.callee?.object?.name : arg?.name);
    assert(sections?.elements?.length > 0, id + ': lesson has no sections');
    const sectionIds = sections.elements.map((entry) => entry?.properties?.find((prop) => getProp(prop) === 'id')?.value?.value);
    assert(sectionIds.every(Boolean), id + ': missing section IDs');
    assert.equal(new Set(sectionIds).size, sectionIds.length, id + ': duplicate section ID');
    lessonIds.add(id);
  }
}
const expanded = programAt('src/data/lessons/expanded.jsx');
const expandedTopics = getDecl(expanded, 'TOPICS')?.properties;
const expandedConfig = getDecl(expanded, 'CONFIG')?.properties;
assert(expandedTopics?.length && expandedConfig?.length);
const configById = new Map(expandedConfig.map((entry) => [getProp(entry), entry.value.properties]));
assert.equal(configById.size, expandedConfig.length, 'Duplicate expanded lesson config key');
assert.equal(new Set(expandedTopics.map(getProp)).size, expandedTopics.length, 'Duplicate expanded topic key');
assert.equal(expandedTopics.length, expandedConfig.length);
for (const item of expandedTopics) {
  const id = getProp(item);
  const fields = configById.get(id);
  for (const key of ['summary','syntax','code','output','explanation','mistakes','best','practice','viva']) {
    assert(fields?.some((prop) => getProp(prop) === key), id + ': missing expanded field ' + key);
  }
  lessonIds.add(id);
}
assert(getDecl(programAt('src/data/lessons/preprocessor.jsx'), 'preprocessorLessons'));
for (const lesson of preprocessorTopics) {
  assert(lesson.code && lesson.output && lesson.steps?.length && lesson.practice && lesson.viva?.length === 2, lesson.id);
  lessonIds.add(lesson.id);
}
const actualRegistry = getDecl(programAt('src/data/lessons/index.js'), 'lessonRegistry')?.properties;
const registrySources = new Set((actualRegistry || []).filter((n) => n.type === 'SpreadElement').map((n) => n.argument.name));
for (const name of [...Object.values(lessonModules), 'expandedLessons', 'preprocessorLessons']) {
  assert(registrySources.has(name), 'Runtime lesson registry does not include ' + name);
}

const ids = new Set(index.map((item) => item.id));
assert.equal(ids.size, index.length, 'Duplicate topic ID');
const topicRoutes = new Set(index.map((item) => item.route));
assert.equal(topicRoutes.size, index.length, 'Duplicate canonical route');
const titles = new Set();
for (const item of index) {
  for (const key of ['id','title','type','category','description','route','relatedIds']) assert(key in item, `${item.id}: missing ${key}`);
  assert(/^[a-z0-9-]+$/.test(item.id), 'Invalid topic ID ' + item.id);
  assert(/^\/(?:[a-z\d-]+\/)*[a-z\d-]+$/.test(item.route), 'Invalid canonical route ' + item.route);
  assert(lessonIds.has(item.id), item.id + ': no detailed lesson');
  const labels = item.title.trim().toLowerCase();
  assert(!titles.has(labels), 'Duplicate canonical title ' + item.title);
  titles.add(labels);
  for (const id of item.relatedIds) {
    assert(ids.has(id), `${item.id}: broken related topic ${id}`);
    assert(id !== item.id, item.id + ': self-link in related topics');
  }
  assert.equal(new Set(item.relatedIds).size, item.relatedIds.length, item.id + ': repeated relationship');
}
for (const id of lessonIds) assert(ids.has(id) || Object.hasOwn(INTERNAL_LESSON_TOPICS, id), 'Unclassified unindexed lesson: ' + id);
for (const [id, target] of Object.entries(INTERNAL_LESSON_TOPICS)) {
  assert(lessonIds.has(id) && ids.has(target) && !ids.has(id), id + ': invalid internal lesson mapping');
}
for (const [id, target] of Object.entries(TOPIC_ID_ALIASES)) {
  assert(!ids.has(id) && ids.has(target) && !topicRoutes.has('/topic/' + id), id + ': ambiguous alias');
}
const routeNodes = new Set();
const app = read('src/App.jsx');
walk(programAt('src/App.jsx'), (node) => {
  if (node.type === 'JSXOpeningElement' && node.name?.name === 'Route') {
    const path = node.attributes.find((attr) => attr.name?.name === 'path')?.value?.value;
    if (path) routeNodes.add(path);
  }
});
for (const route of ['/','/search','/explore','/index','/programs','/topic/:id','*']) assert(routeNodes.has(route), 'Missing router route: ' + route);
assert(app.includes('TOPIC_ID_ALIASES'), 'Router does not consume the topic aliases');
const hasTarget = (url) => {
  const path = new URL(url, 'https://internal.example').pathname;
  return routeNodes.has(path) || topicRoutes.has(path) ||
    (/^\/topic\/[^/]+$/.test(path) && (ids.has(path.slice(7)) || Object.hasOwn(TOPIC_ID_ALIASES, path.slice(7))));
};
for (const [file, program] of programs) {
  walk(program, (node) => {
    if (node.type === 'ImportDeclaration' && node.source.value.startsWith('.')) {
      const target = resolve(dirname(file), node.source.value);
      assert(['', '.js', '.jsx', '/index.js'].some((suffix) => existsSync(target + suffix)), file + ': broken import ' + node.source.value);
    }
    if (node.type !== 'JSXAttribute' || !['to', 'href'].includes(node.name?.name)) return;
    const literal = node.value?.value ?? node.value?.expression?.value;
    if (typeof literal === 'string' && literal.startsWith('/') && !literal.startsWith('//')) {
      assert(hasTarget(literal), file + ': unresolved navigation ' + literal);
    }
  });
}
const groups = getExploreCategories(index);
assert.equal(groups.filter((group) => group.kind === 'category').length, categories.length);
assert.deepEqual(groups.filter((group) => group.kind === 'category').flatMap((group) => group.topics.map((t) => t.id)).sort(), [...ids].sort());
for (const { name, topics } of groups) {
  assert(topics.length, 'Explore group has zero topics: ' + name);
  const url = new URL(getCategoryUrl(name), 'https://internal.example');
  assert.equal(url.pathname, '/search');
  assert.deepEqual(topics, getCategoryTopics(index, url.searchParams.get('category')));
}
for (const file of ['public/favicon.svg','public/robots.txt','public/_redirects']) assert(existsSync(resolve(root, file)), 'Missing public asset: ' + file);
assert(read('index.html').includes('href="/favicon.svg"'), 'Missing favicon declaration');
assert(!app.includes('<BrowserRouter>'), 'Nested BrowserRouter regression');
assert(!app.includes("fetch('/data/search-index.json')"), 'Runtime-index fetch regression');
assert(app.includes('ErrorBoundary'), 'Missing application error boundary');
assert(!read('src/pages/SearchResults.jsx').includes('s === 1'), 'Undefined pluralization variable regression');
console.log(`Static QA passed: ${ids.size} indexed detailed topics with unique routes; ${Object.keys(TOPIC_ID_ALIASES).length} legacy alias; all related IDs, ${groups.length} Explore groups, static navigation and public assets verified.`);
