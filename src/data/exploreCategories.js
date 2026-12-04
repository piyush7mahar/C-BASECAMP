// Curated collection, not a replacement for the topics' primary categories.
const ADVANCED_IDS = new Set([
  'kw-const', 'kw-volatile', 'kw-static', 'kw-extern', 'comparison-static-extern',
  'faq-static-meaning', 'ptr-pointer-to-pointer', 'ptr-function-pointer', 'memory-layout',
]);

const DESCRIPTIONS = {
  Fundamentals: 'Program structure, tokens, identifiers, literals, and conversions.',
  'Data Types': 'Integer and floating-point types, type aliases, enums, and unions.',
  Operators: 'Arithmetic, comparisons, logical and bitwise operators, assignment, and sizeof.',
  'Control Flow': 'Decisions, loops, break, continue, and return.',
  Functions: 'Command-line arguments and the argc and argv parameters of main.',
  Recursion: 'Base cases, the call stack, factorial, and recursion versus iteration.',
  Arrays: 'One- and two-dimensional arrays, indexing, and passing arrays to functions.',
  Strings: 'Null termination, comparing and reversing strings, and arrays versus pointers.',
  Pointers: 'Addresses, null and void pointers, pointer levels, and function pointers.',
  Memory: 'Allocation, deallocation, and the layout of a C process.',
  Structures: 'Define a struct and work with grouped fields.',
  'File Handling': 'Open, close, read, and write files; compare text and binary streams.',
  Preprocessor: 'Includes, macros, conditional compilation, and header guards.',
  'Standard Library': 'Standard headers, input and output, string functions, and related examples.',
  'Data Structures': 'Linked lists, stacks, queues, binary trees, and binary search trees.',
  Algorithms: 'Sorting, searching, and depth- and breadth-first traversal.',
  Debugging: 'Diagnose undefined behavior, memory leaks, and segmentation faults.',
  Errors: 'Interpret compiler, linker, and runtime errors, from undeclared names to stack overflow.',
  Programs: 'The programs library and worked prime, palindrome, and stack programs.',
  'Storage Class': 'Learn how static and extern affect storage duration and linkage.',
  'Type Qualifier': 'Understand const and volatile.',
  'Advanced C': 'A cross-listed selection on qualifiers, linkage, pointer indirection, callbacks, and memory layout.',
};

// The same membership builds both the card count and the exact destination list.
export function getCategoryTopics(index, category) {
  if (!category) return [];
  const seen = new Set();
  return index.filter((topic) => {
    const member = topic.category === category || (category === 'Advanced C' && ADVANCED_IDS.has(topic.id));
    if (!member || !topic.id || !topic.title || seen.has(topic.id)) return false;
    seen.add(topic.id);
    return true;
  });
}

export function getExploreCategories(index) {
  const names = new Set([...Object.keys(DESCRIPTIONS), ...index.map((topic) => topic.category).filter(Boolean)]);
  return [...names].flatMap((name) => {
    const topics = getCategoryTopics(index, name);
    return topics.length ? [{ name, kind: name === 'Advanced C' ? 'collection' : 'category', description: Object.hasOwn(DESCRIPTIONS, name) ? DESCRIPTIONS[name] : `Browse indexed topics in ${name}.`, topics }] : [];
  });
}

export function getCategoryUrl(category) {
  return `/search?category=${encodeURIComponent(category)}`;
}
