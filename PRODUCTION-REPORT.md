# C Basecamp production polish (before the accounts update)

The current account and foreground snow changes are documented in AUTH-SETUP.md
and AUTH-VERIFICATION.md. This report records the earlier baseline.

**Status: source candidate; do not treat as browser-verified production.**
Built from the uploaded `website 2.zip`. Its source tree matched the earlier
Explore/visual update; the original ZIP was retained as a backup. Its
pre-existing `dist` was never used as proof of a run on the edited source.

## Bugs and changes

| Area | Root cause | Change |
|---|---|---|
| Header popup | UI had a dismissal mechanism, but no managed arrow/selection state; Enter submitted the whole term | Popup tracks the active option, ArrowDown/Up changes it and Enter opens it; Escape/outside click/focus departure still closes without erasing the query; real submit button and Ctrl/Cmd+K |
| Search visuals | Equal-weight pills/badges and native yellow marks overwhelmed results | Compact navy/lavender command panel: five popular topics, three quick paths, actual recents only; typed rows show title then category/type; only actual literal matches receive a lavender emphasis |
| Search semantics | Navigating results were button-like articles; inherited typo keys could return non-string values | Actual navigable links, labelled forms, combobox/listbox/options and active descendant; guarded typo lookup with unchanged Fuse weights, plus two identical duplicate keys removed |
| Logo and scrolling | Same-path logo navigation did not reset scroll; the Home anchor used a delayed local scroll handler | Proper logo Link scrolls to top on Home, route changes reset elsewhere; Learning Path keeps its hash and avoids a double scroll; reduced motion honored |
| 404 and direct topics | 404 query input had no handler; topic lookup via effect briefly rendered the missing/previous topic | Real 404 search form and immediate synchronous topic resolution |
| Categories and content | Original exact-label counts had been combined with fuzzy links; upload already held the data-backed fix | Retained exact counted membership, distinguished canonical cards from the curated Advanced C collection, added one Preprocessor overview; no zero counts or invented database material |
| Relationships and duplicates | 91 invalid reference occurrences across 53 IDs; two searchable sizeof records for one concept | Every reference now resolves. Consolidated sizeof lessons without losing the example; both legacy paths remain routable. Re-indexed two orphan lessons and classified the rest; full rationale in DATA-AUDIT.md |
| Lesson accessibility | Mouse transitions could miss another token; focused tooltips could clip and lacked a description link; some focus styles were absent; Copy fallback could falsely report success | Focusable tokens with associated tooltip, Escape, sizing, hover/focus retention; visible focus rings, accurate Copy result, skip link, labelled inputs, improved direct lesson hash navigation |
| Motion/art | Some pseudo-element pause selectors were invalid; linked-list artwork could be clearer | Targeted pause and reduced-motion corrections, retained original Himalayan world and all seven concept visuals; linked-list nodes visibly separate data/next and end at NULL |
| Metadata/assets | One global title, missing favicon, no configured production origin or fallback | Per-page title/descriptions/social tags; static metadata output per real route; favicon, robots, opt-in sitemap/canonicals via VITE_SITE_URL; SPA fallback rules and documentation |
| Repository | Uploaded Windows cache and pre-existing build output do not belong in source | Exclude node_modules, dist, desktop.ini, local env and logs. Retained the existing package lock |

## Files and audit

- Header/search: `src/components/{Header,SearchHighlight}.jsx`, `src/pages/SearchResults.jsx`, `src/utils/search.js`, `src/styles/search-polish.css`.
- Navigation/SEO: `src/App.jsx`, `src/main.jsx`, `src/components/RouteEffects.jsx`, `src/pages/{Home,Index,NotFound,TopicPage}.jsx`, `src/utils/pageMetadata.js`, `index.html`, `vite.config.js`, `scripts/generate-site.mjs`.
- Taxonomy/content: `src/pages/Explore.jsx`, `src/data/{catalogRules,exploreCategories,preprocessor,recoveredIndex}.js`, `src/data/search-index.json`, `src/data/lessons/{index.js,preprocessor.jsx}`, `scripts/build-search-index.js`; see `DATA-AUDIT.md` for before/after counts, exact preprocessor topics and per-ID decisions.
- Lesson/visual: `src/components/lesson/{Callout,CodeExample,LessonLayout,LessonSection,SyntaxBlock,TokenTooltip}.jsx`, `src/components/CoreBlockScene.jsx`, `src/utils/{syntaxHighlight,tokenExplanations}.js`, `src/styles/{main,adventure,lesson-panel-motion,basecamp-finish}.css`.
- Public/deployment: `public/{favicon.svg,robots.txt,_redirects}`, `.gitignore`, `.env.example`, `DEPLOYMENT.md`, `README-FIRST.txt`.
- QA: `scripts/{qa-static,qa-explore,qa-delivery,qa-preprocessor,qa-recovered-examples,qa-explore-browser}.mjs` and metadata-only additional npm commands. Package dependencies and package lock unchanged.

The layered `main`, `adventure`, `meadow-life`, `storybook` and related
animation styles contain overlapping visual rules. Only broken pause selectors
and verified interaction styles were changed. A future consolidation should
measure visual diffs before removing fallback selectors. This pass did not
add live analytics, a backend, a database collection, or a production domain.

## What actually ran

- Static QA and actual recorded-route/category validation: **166** indexed
  lessons, **22** nonempty cards, **0** unresolved relationships, one preserved
  sizeof alias, all static public dependencies present.
- React/React Router rendered six top-level page variants and all **166**
  lesson routes in a Node server-render check of the actual components.
- Real Fuse regression suite: **124/124**. Sampled ordinary and Preprocessor
  aliases also resolved across results and suggestions.
- The 12 Preprocessor C11 compile/run cases and two re-indexed examples
  passed. CSS parses; component-level keyboard, link, tooltip and motion
  checks used simulated events, not a real browser.
- Full `npm run build` **blocked**. The upload has Windows native Rollup
  packages. The cloud could not install the Linux dependency:
  npm registry requests returned HTTP 403; Vite reported the missing
  `@rollup/rollup-linux-x64-gnu` module. No Vite output for this revision was built.
- Live Playwright/manual verification **blocked**. No actual Chromium was
  available, and the standard browser download also returned HTTP 403.
  The browser suite is included; responsive screenshots and real keyboard
  traversal remain to be run. Production bundler warnings cannot yet be assessed.
