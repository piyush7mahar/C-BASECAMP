import { getCategoryTopics, getExploreCategories } from '../data/exploreCategories.js';

export const SEARCH_TYPES = ['keyword', 'function', 'operator', 'header', 'lesson', 'concept', 'example', 'program', 'error', 'data-structure', 'algorithm', 'question', 'comparison', 'practice', 'project', 'glossary'];
export const SEARCH_DIFFICULTIES = ['beginner', 'intermediate', 'advanced'];

const categoryKey = (name) => name.trim().toLowerCase().replace(/[\s-]+/g, ' ');
const refinement = (value, allowed) => {
  const key = value?.trim().toLowerCase().replace(/[\s_-]+/g, '-');
  return allowed.includes(key) ? key : '';
};

export function resolveSearchCategory(value, categories) {
  const key = categoryKey(value || '');
  return categories.find(({ name }) => categoryKey(name) === key) || null;
}

export function readHeaderQuery({ pathname, search }) {
  return /^\/search\/*$/i.test(pathname) ? (new URLSearchParams(search).get('q') || '').trim() : '';
}

export function readSearchRoute(search, categories) {
  const params = new URLSearchParams(search);
  const rawCategory = (params.get('category') || '').trim();
  const category = resolveSearchCategory(rawCategory, categories)?.name || '';
  return {
    query: (params.get('q') || '').trim(),
    category,
    invalidCategory: category ? '' : rawCategory,
    type: refinement(params.get('type'), SEARCH_TYPES),
    difficulty: refinement(params.get('difficulty'), SEARCH_DIFFICULTIES),
  };
}

export function searchRoute({ query = '', category = '', type = '', difficulty = '' } = {}) {
  const values = [['q', query.trim()], ['category', category], ['type', type], ['difficulty', difficulty]];
  const params = values.filter(([, value]) => value).map(([name, value]) => `${name}=${encodeURIComponent(value)}`);
  return '/search' + (params.length ? `?${params.join('&')}` : '');
}

export function searchCategories(index) {
  return getExploreCategories(index).map(({ name }) => ({ name })).sort((a, b) => a.name.localeCompare(b.name));
}

export function selectSearchResults(engine, { query, category, invalidCategory, type, difficulty }, textMatch) {
  if (invalidCategory) return { base: [], results: [], categoryTotal: 0 };
  const categoryTopics = category ? getCategoryTopics(engine.index, category) : engine.index;
  const membership = query && category ? new Set(categoryTopics.map(({ id }) => id)) : null;
  const base = query
    ? textMatch.filter(({ id }) => !membership || membership.has(id))
    : categoryTopics;
  return { base, categoryTotal: categoryTopics.length, results: base.filter((item) =>
    (!type || item.type === type) && (!difficulty || item.difficulty === difficulty)) };
}
