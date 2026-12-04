// These detailed lessons were already present but lacked searchable routes.
const existing = [
  ['func-main', 'Structure of a C Program', 'Explore main(), headers, declarations, statements, and the build process.', ['main', 'program structure', 'entry point', 'first C program', 'compilation']],
  ['tokens', 'C Tokens', 'Recognize keywords, identifiers, constants, string literals, and punctuators.', ['tokens', 'lexical elements', 'lexical analysis']],
  ['identifiers', 'C Identifiers', 'Name program entities and distinguish spelling rules, scope, and linkage.', ['identifiers', 'variable names', 'naming rules', 'scope', 'linkage']],
  ['literals', 'C Literals', 'Read integer, floating-point, character, and string literals and their suffixes.', ['literals', 'integer constants', 'numeric bases', 'hexadecimal', 'escape sequence']],
  ['type-conversion', 'Type Conversion and Casting', 'Trace implicit conversions and explicit casts in C expressions.', ['type conversion', 'casting', 'implicit conversion', 'explicit cast', 'integer promotion']],
];

export const fundamentalsIndex = existing.map(([id, title, description, aliases]) => ({
  id, title, type: 'lesson', category: 'Fundamentals', description, aliases, keywords: aliases,
  tags: ['fundamentals'], difficulty: 'beginner', route: `/topic/${id}`, content: description,
  relatedIds: existing.map(([other]) => other).filter((other) => other !== id),
}));
