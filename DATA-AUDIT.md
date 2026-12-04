# C Basecamp: catalog and route audit

Compared with the exact uploaded **website 2.zip**. Its existing Explore repairs are retained.

| Integrity check | Uploaded | Polished |
| --- | ---: | ---: |
| Searchable topics | 164 | 166 |
| Dangling related-ID occurrences | 91 | 0 |
| Different dangling related IDs | 53 | 0 |
| Duplicate route collisions | 0 | 0 |
| Duplicate result titles | 2 | 0 |
| Duplicate canonical concepts found in this audit | 1 (sizeof) | 0 |
| Unclassified unindexed lesson records | 13 | 0 |
| Empty displayed Explore cards | 0 | 0 |

## Explore membership

The count and clicked filter use the same catalog membership function. Fundamentals stays a canonical category because five independently indexed lessons already have that category. Advanced C is labeled a curated collection; its nine members retain their primary categories and are not counted twice toward the searchable total. The previous File Handling naming fix remains. Practice remains a quick link to lesson exercises rather than a fake count. Database Integration is not shown because there are no dedicated SQL/ODBC entries.

| Explore card | Membership | Uploaded | Final |
| --- | --- | ---: | ---: |
| Fundamentals | category | 5 | 5 |
| Data Types | category | 14 | 14 |
| Operators | category | 23 | 23 |
| Control Flow | category | 11 | 11 |
| Functions | category | 1 | 1 |
| Recursion | category | 4 | 4 |
| Arrays | category | 5 | 5 |
| Strings | category | 5 | 5 |
| Pointers | category | 11 | 11 |
| Memory | category | 7 | 7 |
| Structures | category | 1 | 1 |
| File Handling | category | 9 | 9 |
| Preprocessor | category | 8 | 9 |
| Standard Library | category | 25 | 26 |
| Data Structures | category | 5 | 5 |
| Algorithms | category | 6 | 6 |
| Debugging | category | 6 | 6 |
| Errors | category | 8 | 8 |
| Programs | category | 4 | 4 |
| Storage Class | category | 4 | 4 |
| Type Qualifier | category | 2 | 2 |
| Advanced C | collection | 9 | 9 |

## Changes to lessons and links

- **Preprocessor:** Added *The C Preprocessor: Overview* connecting preprocessing to compiling and linking. It includes a runnable sample, syntax, walkthrough, practice and viva. Kept the eight existing lessons covering `#include`; `#define`, object-like macros and `#undef`; function-like macros; `#if/#elif/#else/#endif`; `#ifdef/#ifndef/defined`; include guards; predefined macros; and macro pitfalls/best practices.
- **Recovered lessons:** Published *Operator Precedence and Associativity* and a focused *getchar() and putchar()* topic using existing material. Corrected the precedence explanation and a chained-comparison example with a wrong expected value and a missing format argument. Fixed the character I/O example that attempted to continue reading after already reaching EOF; it now echoes and counts each byte during one pass.
- **Canonical `sizeof`:** The uploaded archive already had unique route strings but still returned two results for the same concept. The comprehensive `kw-sizeof` keeps `/operators/sizeof`; the previously published `/topic/op-sizeof` is an alias pointing to `/topic/kw-sizeof`. The extra worked example and practice/viva were incorporated into the canonical lesson. The size lesson now distinguishes variable-length array behavior and labels the platform-dependent sizes in its output. Both uses of `&` keep their original routes and now have distinct labels: address-of and bitwise AND.
- **Related IDs:** Existing targets were reused when pedagogically appropriate. Unsupported distractor references were removed rather than routing to an unrelated topic. The replacement rules deduplicate relationships and prevent self-links; a new unclassified reference fails index generation.

**Resolved old references:** `kw-string` → `arr-string`; `ptr-char-pointer` → `comparison-char-array-pointer`; `kw-long-double` → `kw-float`; `op-modulo` → `op-multiply`; `storage-class` → `comparison-static-extern`; `memory-heap-stack` → `memory-layout`; `header-files` → `pp-include`; `linkage` → `comparison-static-extern`; `ptr-const-pointer` → `kw-const`; `preprocessor-define` → `pp-define`; `memory` → `memory-layout`; `fmt-zu` → `faq-format-zu`; `func-function` → `func-main`; `op-comparison` → `op-equal`; `kw-loop` → `kw-for`; `kw-infinite-loop` → `kw-while`; `ptr-dereference` → `ptr-pointer`; `op-logical` → `op-and`; `fmt-specifiers` → `error-format-mismatch`; `func-gets` → `func-fgets`; `func-strcspn` → `faq-fgets-newline`; `error-null` → `ptr-null`; `keyword-void` → `kw-void`; `kw-struct` → `struct-struct`; `kw-recursion` → `algo-recursion`; `call-stack` → `memory-layout`; `algo-divide-conquer` → `algo-merge-sort`; `func-factorial` → `algo-factorial`; `kw-function` → `func-main`; `ptr-array-pointer` → `comparison-array-pointer`; `func-fgetc` → `fh-file-handling`; `stack-vs-heap` → `memory-layout`; `array-out-of-bounds` → `arr-array`; `error-implicit-declaration` → `error-undeclared`; `func-fread` → `comparison-text-binary`; `func-fwrite` → `comparison-text-binary`; `program-reverse-string` → `arr-string`; `programs` → `faq-programs-library`; `lessons` → `func-main`; `func-fputs` → `func-fgets`; `error-dangling-pointer` → `ptr-pointer`. `func-getchar` now resolves directly because it is indexed. `op-sizeof` related references now resolve to `kw-sizeof`.

**Unsupported references removed:** `embedded`, `func-sprintf`, `func-strncpy`, `func-fflush`, `func-abort`, `algo-linear-search`, `algo-selection-sort`, `ds-graph`, `algo-qsort`, `algo-matrix-multiplication`, `func-fputc`. See `src/data/catalogRules.js` for rationale.

**Intentionally internal/shared lesson records:** `fmt-specifiers` → `func-printf`; `func-putchar` → `func-getchar`; `func-puts` → `func-fgets`; `op-add` → `op-multiply`; `op-subtract` → `op-multiply`; `op-divide` → `op-multiply`; `op-modulo` → `op-multiply`; `op-less` → `op-equal`; `op-greater` → `op-equal`; `op-less-equal` → `op-equal`; `op-greater-equal` → `op-equal`; `op-sizeof` → `kw-sizeof`. The two previously orphaned lessons listed above are now independently indexed.

## Reproducible QA

- `npm run qa:static`: verifies catalog generation matches checked-in data, unique IDs/titles/routes, detailed registry coverage, classified internal lessons, related references, route aliases, static navigation/imports, public assets, and Explore group membership.
- `node scripts/qa-explore.mjs`: verifies every count and destination, primary partition, cross-listed collection, and linked preprocessor entries.
- `node scripts/test-search.js`: 124 passing real Fuse search, typo tolerance, and ranking assertions.
- `node scripts/qa-preprocessor.mjs`: all 12 strict GCC C11 runs matched outputs across nine lessons.
- `node scripts/qa-recovered-examples.mjs`: both corrected examples extracted directly from the lesson JSX passed strict GCC C11 checks and matched outputs.
