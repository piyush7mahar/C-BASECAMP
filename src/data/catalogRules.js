// One searchable topic per concept. Keep the previously published topic ID
// routable without putting the duplicate into Search or A–Z.
export const TOPIC_ID_ALIASES = Object.freeze({
  'op-sizeof': 'kw-sizeof',
});

// These registry records intentionally share a family lesson or contribute a
// section to a canonical lesson. They are not additional searchable topics.
export const INTERNAL_LESSON_TOPICS = Object.freeze({
  'fmt-specifiers': 'func-printf',
  'func-putchar': 'func-getchar',
  'func-puts': 'func-fgets',
  'op-add': 'op-multiply',
  'op-subtract': 'op-multiply',
  'op-divide': 'op-multiply',
  'op-modulo': 'op-multiply',
  'op-less': 'op-equal',
  'op-greater': 'op-equal',
  'op-less-equal': 'op-equal',
  'op-greater-equal': 'op-equal',
  'op-sizeof': TOPIC_ID_ALIASES['op-sizeof'],
});

// Tabulate decisions for legacy index references that have no indexed record.
// A null entry is intentionally unsupported; it must not be sent to a vaguely
// related page merely to keep a link. A new unknown reference fails generation.
export const LEGACY_RELATED_DECISIONS = Object.freeze({
  'kw-string': 'arr-string',
  'ptr-char-pointer': 'comparison-char-array-pointer',
  'kw-long-double': 'kw-float', // shared floating-point lesson covers long double
  'op-modulo': 'op-multiply', // includes a dedicated remainder section
  'storage-class': 'comparison-static-extern',
  'memory-heap-stack': 'memory-layout',
  'header-files': 'pp-include',
  linkage: 'comparison-static-extern',
  'ptr-const-pointer': 'kw-const', // mentions both const pointer forms
  'preprocessor-define': 'pp-define',
  embedded: null, // no embedded-programming lesson
  memory: 'memory-layout',
  'fmt-zu': 'faq-format-zu',
  'func-function': 'func-main', // covers declarations, calls and definitions
  'op-comparison': 'op-equal', // shared relational lesson
  'kw-loop': 'kw-for',
  'kw-infinite-loop': 'kw-while',
  'ptr-dereference': 'ptr-pointer',
  'op-logical': 'op-and',
  'func-sprintf': null, // no sprintf reference; do not equate buffer output and stdout
  'fmt-specifiers': 'error-format-mismatch',
  'func-gets': 'func-fgets', // the line I/O lesson explains why gets was removed
  'func-strcspn': 'faq-fgets-newline', // newline-removal example
  'error-null': 'ptr-null',
  'func-strncpy': null, // strcpy is not a bounded-copy lesson
  'func-fflush': null, // no dedicated flush lesson
  'keyword-void': 'kw-void',
  'kw-struct': 'struct-struct',
  'func-abort': null, // no standalone abort lesson
  'kw-recursion': 'algo-recursion',
  'call-stack': 'memory-layout',
  'algo-linear-search': null, // the search algorithms indexed here do not cover linear search directly
  'algo-selection-sort': null, // bubble sort is not selection sort
  'algo-divide-conquer': 'algo-merge-sort',
  'ds-graph': null, // existing DFS/BFS lessons are not a graph primer
  'func-factorial': 'algo-factorial',
  'algo-qsort': null, // generic sorting lessons do not demonstrate the library API
  'kw-function': 'func-main',
  'ptr-array-pointer': 'comparison-array-pointer',
  'algo-matrix-multiplication': null, // no separate matrix multiplication lesson
  'func-fgetc': 'fh-file-handling',
  'stack-vs-heap': 'memory-layout',
  'array-out-of-bounds': 'arr-array',
  'error-implicit-declaration': 'error-undeclared',
  'func-fread': 'comparison-text-binary',
  'func-fwrite': 'comparison-text-binary',
  'program-reverse-string': 'arr-string',
  programs: 'faq-programs-library',
  lessons: 'func-main',
  'func-fputs': 'func-fgets',
  'func-fputc': null, // putchar/stdout and fputc/arbitrary stream are distinct
  'error-dangling-pointer': 'ptr-pointer', // its deeper example explains lifetime
});

export function resolveRelatedIds({ id, relatedIds = [] }, knownIds) {
  const resolved = new Set();
  for (const relatedId of relatedIds) {
    let target = TOPIC_ID_ALIASES[relatedId] || relatedId;
    if (!knownIds.has(target)) {
      if (!Object.hasOwn(LEGACY_RELATED_DECISIONS, target)) throw new Error(`${id}: unclassified related topic ${target}`);
      target = LEGACY_RELATED_DECISIONS[target];
      if (target && !knownIds.has(target)) throw new Error(`${id}: invalid replacement topic ${target}`);
    }
    if (target && target !== id) resolved.add(target);
  }
  return [...resolved];
}
