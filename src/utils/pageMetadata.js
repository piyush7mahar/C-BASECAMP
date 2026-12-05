import { SITE_NAME } from '../brand.js';
import { COMMUNITY_PRIVACY_PATH, LEGAL_PAGES } from '../data/legalPages.js';

const DEFAULT_LEGAL_ORIGIN = 'https://c-basecamp.netlify.app';

const PAGES = {
  '/': ['Learn C, one summit at a time', 'Learn C with step-by-step lessons, code, and worked examples in a Himalayan pixel-art basecamp.'],
  '/search': ['Search the C Knowledge Base', 'Find C language concepts, functions, operators, examples, and errors.'],
  '/explore': ['Explore C Topics', 'Browse C lessons by category, from fundamentals to preprocessor directives and advanced concepts.'],
  '/programs': ['C Programs & Examples', 'Browse complete C programs and worked examples to practice core programming skills.'],
  '/playground': ['C Playground', 'Write and experiment with C code in the C Basecamp editor.'],
  '/neel-run': ['Neel’s Himalayan Run', 'Guide Neel through snowy Himalayan ridges and dodge C programming obstacles.'],
  '/index': ['A–Z Index of C Topics', 'Find C language topics, symbols, library functions, and common errors alphabetically.'],
};

const AUTH_PAGES = {
  '/login': ['Log In', 'Log in to your C Basecamp account.'],
  '/signup': ['Sign Up', 'Create a C Basecamp account.'],
  '/forgot-password': ['Forgot Password', 'Request a password reset.'],
  '/reset-password': ['Reset Password', 'Choose a new password for your C Basecamp account.'],
  '/auth/confirm': ['Email Confirmation', 'Confirm your C Basecamp email address.'],
  '/auth/callback': ['Authentication', 'Return to C Basecamp after confirming your account or signing in.'],
  '/account': ['Your Account', 'View and update your C Basecamp profile.'],
};

const COMMUNITY_PAGES = {
  '/community': ['Find Learners', 'Find other C Basecamp learners.'],
  '/messages': ['Messages', 'Your private C Basecamp conversations.'],
  '/notifications': ['Notifications', 'Review pending C Basecamp follow requests.'],
  [COMMUNITY_PRIVACY_PATH]: ['Community Privacy', 'Manage who can message and follow you.'],
};

export function getAuthPagePaths() { return Object.keys(AUTH_PAGES); }

export function normalizePath(pathname) {
  return pathname.replace(/\/+$/, '') || '/';
}

export function siteOrigin(value) {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    if (!['https:', 'http:'].includes(url.protocol) || url.pathname !== '/' ||
        url.username || url.password || url.search || url.hash) return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function canonicalTopicPath(id) {
  return '/topic/' + encodeURIComponent(id);
}

export function getMetadata(pathname, index, origin, idAliases = {}) {
  const path = normalizePath(pathname);
  const id = path.startsWith('/topic/') ? path.slice('/topic/'.length) : null;
  const canonicalId = id && Object.hasOwn(idAliases, id) ? idAliases[id] : id;
  const topic = id
    ? index.find((item) => item.id === canonicalId)
    : index.find((item) => item.route === path);
  const authPage = Object.hasOwn(AUTH_PAGES, path) ? AUTH_PAGES[path] : null;
  const community = Object.hasOwn(COMMUNITY_PAGES, path) ? COMMUNITY_PAGES[path]
    : /^\/u\/[A-Za-z0-9_]{3,24}$/.test(path) ? ['Learner Profile', 'A public C Basecamp learner profile.'] : null;
  const legal = Object.hasOwn(LEGAL_PAGES, path) ? LEGAL_PAGES[path] : null;
  const listed = Object.hasOwn(PAGES, path) ? PAGES[path] : legal ? [legal.title, legal.description] : authPage || community;
  const isNotFound = !topic && !listed;
  const pageTitle = topic ? `${topic.title} | C Programming Reference` : listed?.[0] || 'Page Not Found';
  const description = topic?.description || listed?.[1] || 'This page or C lesson does not exist. Browse the C Basecamp index to find what you need.';
  const canonicalPath = topic ? canonicalTopicPath(topic.id) : listed ? path : null;
  const noIndex = path === '/search' || path === '/neel-run' || Boolean(authPage || community) || isNotFound;
  const title = `${pageTitle} | ${SITE_NAME}`;
  const canonicalOrigin = origin || (legal && DEFAULT_LEGAL_ORIGIN);
  const canonical = !noIndex && canonicalPath && canonicalOrigin ? canonicalOrigin + canonicalPath : null;
  return {
    title,
    tags: [
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:type', content: topic ? 'article' : 'website' },
      { name: 'twitter:card', content: 'summary' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      ...(canonical ? [{ rel: 'canonical', href: canonical }, { property: 'og:url', content: canonical }] : []),
      ...(noIndex ? [{ name: 'robots', content: 'noindex,follow' }] : []),
    ],
  };
}

export function getIndexablePaths(index) {
  return ['/', '/explore', '/programs', '/index', '/playground', ...Object.keys(LEGAL_PAGES), ...index.map(({ id }) => canonicalTopicPath(id))];
}
