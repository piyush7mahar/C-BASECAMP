import Fuse from 'fuse.js';

/**
 * Search index item metadata schema:
 * {
 *   id, title, type, category, description,
 *   keywords, aliases, tags, difficulty, route,
 *   headings, content, relatedIds
 * }
 */

// Fuse.js options tuned for C programming search
export const FUSE_OPTIONS = {
  threshold: 0.35, // lower = stricter match, allow some fuzziness
  includeScore: true,
  includeMatches: true,
  minMatchCharLength: 1,
  ignoreLocation: true,
  ignoreFieldNorm: true,
  keys: [
    { name: 'title', weight: 0.40 },
    { name: 'aliases', weight: 0.20 },
    { name: 'keywords', weight: 0.18 },
    { name: 'category', weight: 0.08 },
    { name: 'description', weight: 0.08 },
    { name: 'tags', weight: 0.04 },
    { name: 'content', weight: 0.04 },
    { name: 'headings', weight: 0.06 },
  ],
};

// Common C typo corrections -> correct term
export const TYPO_CORRECTIONS = {
  pritnf: 'printf',
  printnf: 'printf',
  prntf: 'printf',
  maloc: 'malloc',
  mallloc: 'malloc',
  strcut: 'struct',
  strct: 'struct',
  recusrion: 'recursion',
  recurssion: 'recursion',
  ponter: 'pointer',
  poiner: 'pointer',
  functon: 'function',
  funciton: 'function',
  varible: 'variable',
  heaader: 'header',
  libary: 'library',
  memeory: 'memory',
  alocate: 'allocate',
  allcate: 'allocate',
  segfault: 'segmentation fault',
  undefind: 'undefined',
  undefiend: 'undefined',
  enum: 'enum',
  typedef: 'typedef',
  stdio: 'stdio',
  stlib: 'stdlib',
  strign: 'string',
  aray: 'array',
  matix: 'matrix',
  linkedlist: 'linked list',
  binarytree: 'binary tree',
};

export function normalizeQuery(q) {
  return q.trim().toLowerCase();
}

export function getTypoSuggestion(query) {
  const norm = normalizeQuery(query);
  return Object.hasOwn(TYPO_CORRECTIONS, norm) ? TYPO_CORRECTIONS[norm] : null;
}

export function buildSearchEngine(index) {
  const fuse = new Fuse(index, FUSE_OPTIONS);

  const byId = new Map(index.map((item) => [item.id, item]));
  const byRoute = new Map(index.map((item) => [item.route, item]));

  function search(query, options = {}) {
    const { limit = 20, typeFilter, categoryFilter, difficultyFilter } = options;
    const q = normalizeQuery(query);

    if (!q) {
      return { results: [], suggestion: null, total: 0, query: '' };
    }

    // Typo check
    const suggestion = getTypoSuggestion(q);

    let results = fuse.search(q);

    // Apply filters
    if (typeFilter) {
      results = results.filter((r) => r.item.type === typeFilter);
    }
    if (categoryFilter) {
      results = results.filter((r) => r.item.category === categoryFilter);
    }
    if (difficultyFilter) {
      results = results.filter((r) => r.item.difficulty === difficultyFilter);
    }

    results = results.slice(0, limit).map((r) => ({
      ...r.item,
      score: r.score,
      matches: r.matches,
    }));

    return {
      results,
      suggestion: suggestion && suggestion !== q ? suggestion : null,
      total: results.length,
      query: q,
    };
  }

  function getSuggestions(query, limit = 8) {
    const q = normalizeQuery(query);
    if (!q || q.length < 2) return [];
    const results = fuse.search(q);
    return results
      .slice(0, limit)
      .map((r) => ({
        id: r.item.id,
        title: r.item.title,
        type: r.item.type,
        category: r.item.category,
        route: r.item.route,
        description: r.item.description,
        score: r.score,
      }));
  }

  function findById(id) {
    return byId.get(id);
  }

  function findByRoute(route) {
    return byRoute.get(route);
  }

  return { search, getSuggestions, findById, findByRoute, index };
}

export function rankAndGroup(results) {
  // Group by type for display while preserving rank within groups
  const groups = {};
  results.forEach((r) => {
    if (!groups[r.type]) groups[r.type] = [];
    groups[r.type].push(r);
  });
  // Order types by priority
  const typePriority = [
    'keyword', 'function', 'operator', 'header', 'lesson',
    'concept', 'example', 'program', 'error', 'data-structure',
    'algorithm', 'question', 'comparison', 'practice', 'project', 'glossary',
  ];
  const ordered = typePriority
    .filter((t) => groups[t])
    .map((t) => ({ type: t, items: groups[t] }));
  Object.keys(groups)
    .filter((t) => !typePriority.includes(t))
    .forEach((t) => ordered.push({ type: t, items: groups[t] }));
  return ordered;
}

export function highlightText(text, query, maxLength = 160) {
  if (!query || !text) return text || '';
  const q = normalizeQuery(query);
  const lower = text.toLowerCase();
  const idx = lower.indexOf(q);
  if (idx === -1) return text.slice(0, maxLength);

  const start = Math.max(0, idx - 40);
  const end = Math.min(text.length, idx + q.length + 80);
  let snippet = text.slice(start, end);

  // Highlight the match term (case-insensitive)
  const regex = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  snippet = snippet.replace(regex, '<mark>$1</mark>');

  if (start > 0) snippet = '…' + snippet;
  if (end < text.length) snippet = snippet + '…';
  return snippet;
}

export function getBreadcrumb(item, index) {
  const parts = [];
  // Build from category > title
  if (item.category) parts.push(item.category);
  parts.push(item.title);
  return parts;
}

export default { buildSearchEngine, FUSE_OPTIONS, TYPO_CORRECTIONS, normalizeQuery, getTypoSuggestion, rankAndGroup, highlightText, getBreadcrumb };
