# C Basecamp: Explore and header audit

## Cause and fixes

- **Counts and destinations disagreed.** The old Explore configuration counted exact string matches on `item.category`, then sent users to a fuzzy Search query for the card label. The Search page applied no category requirement to those links and could return related but off-category matches. Its limit also differed from the catalog count. The old routes had no membership guarantee.
- **Files → File Handling:** The old label did not match the 9 indexed File Handling entries. It now uses the actual category name and returns all 9 entries, not a fuzzy result list.
- **Fundamentals:** 5 lessons already existed in the detailed registry with no indexed routes. They are now searchable and clickable. Their existing lesson content was not rewritten.
- **Preprocessor:** Only passing references to directives existed; no dedicated searchable detailed lessons were indexed. Added 8 complete lessons.
- **Advanced C:** Material already existed across Type Qualifier, Storage Class, Pointers and Memory, but nothing had the exact category “Advanced C.” The card now explicitly cross-lists 9 existing lessons without cloning or moving them.
- **Practice:** Removed as a topic-count category. Exercises and viva questions live inside detailed lessons; the Quick Links area now points to a lesson with macro practice and viva. No exercises were deleted.
- **Database Integration:** Removed. No dedicated SQL, ODBC, or database-integration lesson was in the searchable index or detailed registry; no content invented.
- **Errors, Storage Class, and Type Qualifier:** Surfaced these nonempty indexed categories that the old Explore configuration omitted.
- **Routes:** Fixed the old route collision for two different `sizeof` lesson entries. The original `/operators/sizeof` still opens `kw-sizeof`; `op-sizeof` now opens at `/topic/op-sizeof`. Both entries and lessons are preserved.
- **Defense:** Card counts and destination membership share a single selector over the searchable index. An empty category is never rendered. Unknown category URLs fall back to normal Search browsing. The category view does not run a fuzzy query. Plain keyword Search still uses the original search engine and ranking.

## Lessons added

**New**: `#include`; `#define` and object-like macros; function-like macros; conditional compilation with `#if/#elif/#else/#endif`; macro presence with `#ifdef/#ifndef/defined`; include guards; predefined macros; and macro pitfalls and best practices. Each has syntax, working C code and output, explanations, mistakes, recommended practice, an exercise and viva.

**Re-indexed existing lessons**: Structure of a C Program; C Tokens; C Identifiers; C Literals; Type Conversion and Casting.

**Total:** 164 distinct indexed topics, 21 primary categories, 22 Explore cards. Advanced C cross-lists existing entries and does not increase the unique total. The route fix was the only change to the original 151 index records. No original detailed lesson module was modified.

## Complete category totals

| Category | Old displayed | Final |
|---|---:|---:|
| Fundamentals | 0 | 5 |
| Data Types | 14 | 14 |
| Operators | 23 | 23 |
| Control Flow | 11 | 11 |
| Functions | 1 | 1 |
| Recursion | 4 | 4 |
| Arrays | 5 | 5 |
| Strings | 5 | 5 |
| Pointers | 11 | 11 |
| Memory | 7 | 7 |
| Structures | 1 | 1 |
| Files → File Handling | 0 | 9 |
| Preprocessor | 0 | 8 |
| Standard Library | 25 | 25 |
| Data Structures | 5 | 5 |
| Algorithms | 6 | 6 |
| Debugging | 6 | 6 |
| Programs | 4 | 4 |
| Practice | 0 | Not a topic card |
| Advanced C | 0 | 9 |
| Database Integration | 0 | Not a topic card |
| Errors | Not shown | 8 |
| Storage Class | Not shown | 4 |
| Type Qualifier | Not shown | 2 |

## Exact category membership (topic IDs)

- **Fundamentals (5):** `func-main`, `tokens`, `identifiers`, `literals`, `type-conversion`
- **Data Types (14):** `kw-int`, `kw-float`, `kw-char`, `kw-double`, `kw-void`, `kw-unsigned`, `kw-signed`, `kw-long`, `kw-long-long`, `kw-short`, `kw-typedef`, `kw-enum`, `kw-union`, `comparison-struct-union`
- **Operators (23):** `kw-sizeof`, `op-multiply`, `op-address-of`, `op-arrow`, `op-dot`, `op-increment`, `op-decrement`, `op-equal`, `op-not-equal`, `op-and`, `op-or`, `op-not`, `op-bitwise-and`, `op-bitwise-or`, `op-bitwise-xor`, `op-bitwise-not`, `op-shift-left`, `op-shift-right`, `op-assign`, `op-compound-assign`, `op-ternary`, `op-sizeof`, `faq-arrow`
- **Control Flow (11):** `kw-return`, `kw-if`, `kw-else`, `kw-switch`, `kw-break`, `kw-continue`, `kw-for`, `kw-while`, `kw-do-while`, `kw-nested-loops`, `comparison-for-while`
- **Functions (1):** `faq-command-line-arguments`
- **Recursion (4):** `algo-recursion`, `algo-factorial`, `comparison-recursion-iteration`, `faq-how-recursion-works`
- **Arrays (5):** `arr-array`, `arr-2d-array`, `faq-array-index-zero`, `faq-sizeof-array-function`, `faq-how-pass-array-to-function`
- **Strings (5):** `arr-string`, `comparison-char-array-pointer`, `faq-string-compare`, `faq-null-terminator`, `faq-reverse-string`
- **Pointers (11):** `ptr-pointer`, `ptr-pointer-to-pointer`, `ptr-void-pointer`, `ptr-function-pointer`, `ptr-null`, `ptr-struct-pointer`, `comparison-array-pointer`, `faq-void-pointer`, `faq-pointer-star`, `faq-pointer-double-star`, `faq-how-return-pointer-from-function`
- **Memory (7):** `func-malloc`, `func-calloc`, `func-realloc`, `func-free`, `memory-heap`, `memory-layout`, `comparison-malloc-calloc`
- **Structures (1):** `struct-struct`
- **File Handling (9):** `func-fopen`, `func-fclose`, `func-fprintf`, `func-fscanf`, `fh-file-handling`, `comparison-text-binary`, `faq-eof`, `faq-how-read-file`, `faq-how-write-file`
- **Preprocessor (8):** `pp-include`, `pp-define`, `pp-function-macros`, `pp-conditional`, `pp-defined`, `pp-guards`, `pp-predefined`, `pp-pitfalls`
- **Standard Library (25):** `func-printf`, `func-scanf`, `func-fgets`, `func-strlen`, `func-strcmp`, `func-strcpy`, `header-stdio`, `header-stdlib`, `header-string`, `header-ctype`, `header-math`, `header-stdint`, `header-stdbool`, `header-stddef`, `header-time`, `header-errno`, `header-assert`, `header-limits`, `header-float`, `comparison-fgets-scanf`, `faq-scanf-skip`, `faq-fgets-newline`, `faq-ampersand-scanf`, `faq-format-zu`, `faq-why-scanf-not-working`
- **Data Structures (5):** `ds-linked-list`, `ds-stack`, `ds-queue`, `ds-binary-tree`, `ds-bst`
- **Algorithms (6):** `algo-binary-search`, `algo-bubble-sort`, `algo-quick-sort`, `algo-merge-sort`, `algo-dfs`, `algo-bfs`
- **Debugging (6):** `error-memory-leak`, `error-segfault`, `error-double-free`, `error-undefined-behavior`, `error-debugging`, `faq-segfault`
- **Errors (8):** `error-eof`, `error-undeclared`, `error-stack-overflow`, `error-undefined-reference`, `error-incompatible-pointer-type`, `error-conflicting-types`, `error-multiple-definition`, `error-format-mismatch`
- **Programs (4):** `faq-programs-library`, `program-prime-number`, `program-palindrome`, `program-stack-using-array`
- **Storage Class (4):** `kw-static`, `kw-extern`, `comparison-static-extern`, `faq-static-meaning`
- **Type Qualifier (2):** `kw-const`, `kw-volatile`
- **Advanced C (9):** `kw-static`, `kw-extern`, `kw-const`, `kw-volatile`, `ptr-pointer-to-pointer`, `ptr-function-pointer`, `memory-layout`, `comparison-static-extern`, `faq-static-meaning`

## Other requested updates

- Header mountain art has brighter icy-blue ridges and snowcaps, using the reference as visual direction. It remains behind the existing layout; the search input shape, position and styling rules were not edited.
- Homepage hero includes light falling snow. Snow is hidden under reduced motion or when homepage motion is paused. No other pages add snowfall.
- Search suggestions have a light entrance, clearer hover and keyboard focus. Separately, the behavior fix in `Header.jsx` closes the dropdown on an outside pointer press, focus moving outside, Escape, or selection. Inside clicks can still select suggestions. Clicking or refocusing search opens it again; dismissal does not clear the query.

## Files changed or added

- Explore and routing through Search: `src/pages/Explore.jsx`, `src/pages/SearchResults.jsx`, `src/data/exploreCategories.js`.
- Index and content: `src/data/search-index.json`, `src/data/fundamentalsIndex.js`, `src/data/preprocessor.js`, `src/data/lessons/index.js`, `src/data/lessons/preprocessor.jsx`, `scripts/build-search-index.js`.
- Header behavior: `src/components/Header.jsx`. Visual changes: `src/assets/basecamp-header.svg`, `src/styles/basecamp-finish.css`, `src/pages/Home.jsx`.
- Checks and documentation: `scripts/qa-static.mjs`, `scripts/qa-explore.mjs`, `scripts/qa-preprocessor.mjs`, `scripts/qa-explore-browser.mjs`, `README-FIRST.txt`, `EXPLORE-AUDIT.md`.

## Verification and limitations

- **Passed:** JSX parsing/relative imports; all 22 exact category links and counts; 164 distinct IDs and routes; detailed registry renders for the new lessons, with shared code highlighting; 11 GCC C11 runs for the new examples and branch variants; 118 previously expanded programs compiled and matched output.
- **Passed in a component harness:** Category and result rendering, one ordinary Search query render, new preprocessor lesson path into the detailed component, and dropdown open, inside/outside click, Escape, keyboard-focus transitions, reopen, selection and listener cleanup. Router/browser events and search matching were mocked. This is not evidence of a live browser pass or a check of actual Fuse ranking for new aliases.
- **Build attempted but blocked:** `npm ci` encountered HTTP 403 fetching dependencies. `npm run build` then could not find the Vite executable. No app bundler finished, and no full browser run was possible here. A browser smoke-test script and exact local commands are included.
- **Visual check:** the updated header SVG was rendered independently and compared with the old art. Header layout and snow were not visually checked in a live browser.
