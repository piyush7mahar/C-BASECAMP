/**
 * Context-aware explanations for C syntax tokens.
 * Reuses the Stage 4B tokenizer categories.
 * No external dependencies.
 */

// Default explanation per token category
const CATEGORY_EXPLANATIONS = {
  keyword: 'Keyword — a reserved word with special meaning in the C language.',
  type: 'Data type — defines the kind of data a variable or expression holds.',
  function: 'Function — a reusable block of code that performs a task.',
  operator: 'Operator — performs an operation on one or more operands.',
  string: 'String literal — text enclosed in double quotes.',
  char: 'Character literal — a single character in single quotes.',
  number: 'Numeric constant — a fixed numeric value.',
  comment: 'Comment — explanatory text ignored by the compiler.',
  preprocessor: 'Preprocessor directive — instruction processed before compilation.',
  identifier: 'Identifier — a programmer-defined name.',
};

// Token-specific explanations (override category defaults for well-known tokens)
const TOKEN_EXPLANATIONS = {
  // ---------- Keywords ----------
  if: 'Keyword — conditionally executes code when the expression is non-zero (true).',
  else: 'Keyword — provides an alternative branch when the if condition is false (zero).',
  for: 'Keyword — creates a loop with init, condition, and update expressions.',
  while: 'Keyword — repeats a block while the condition is non-zero.',
  do: 'Keyword — starts a do-while loop; the body runs at least once.',
  switch: 'Keyword — selects one of many code blocks based on an expression value.',
  case: 'Keyword — labels a branch in a switch statement.',
  default: 'Keyword — default branch in a switch when no case matches.',
  break: 'Keyword — exits the nearest enclosing loop or switch statement.',
  continue: 'Keyword — skips to the next iteration of the nearest loop.',
  return: 'Keyword — exits a function, optionally passing back a value.',
  int: 'Data type — stores integer (whole number) values.',
  char: 'Data type — stores a single character or small integer code.',
  float: 'Data type — stores single-precision floating-point numbers.',
  double: 'Data type — stores double-precision floating-point numbers.',
  void: 'Keyword — indicates no type, no return value, or no parameters.',
  struct: 'Keyword — defines a structure type grouping related variables.',
  union: 'Keyword — defines a union type where members share storage.',
  enum: 'Keyword — defines a set of named integer constants.',
  typedef: 'Keyword — creates an alias (new name) for an existing type.',
  static: 'Keyword — gives a variable static storage duration or internal linkage.',
  extern: 'Keyword — declares a variable or function defined in another file.',
  const: 'Keyword — declares a read-only variable.',
  sizeof: 'Keyword — compile-time operator returning size in bytes of a type/expression.',
  inline: 'Keyword — hints to the compiler to inline a function body.',
  restrict: 'Keyword — pointer aliasing hint (C99).',
  volatile: 'Keyword — tells the compiler a value may change unexpectedly.',
  signed: 'Keyword — signed integer type modifier.',
  unsigned: 'Keyword — unsigned integer type modifier.',
  short: 'Keyword — short integer type modifier.',
  long: 'Keyword — long integer type modifier.',
  auto: 'Keyword — automatic storage duration (default for local variables).',
  register: 'Keyword — hints to store in a CPU register (mostly ignored by modern compilers).',
  goto: 'Keyword — unconditional jump to a labeled statement.',
  _Bool: 'Keyword — boolean type (C99).',
  _Complex: 'Keyword — complex number type (C99).',
  _Imaginary: 'Keyword — imaginary number type (C99).',
  _Generic: 'Keyword — type-generic expression selection (C11).',
  _Static_assert: 'Keyword — compile-time assertion (C11).',
  _Alignas: 'Keyword — alignment specifier (C11).',
  _Alignof: 'Keyword — alignment query (C11).',
  _Atomic: 'Keyword — atomic type qualifier (C11).',
  _Thread_local: 'Keyword — thread-local storage duration (C11).',
  _Noreturn: 'Keyword — function does not return to its caller (C11).',
  bool: 'Keyword — boolean type alias (C23).',
  true: 'Keyword — boolean true literal (C23).',
  false: 'Keyword — boolean false literal (C23).',
  nullptr: 'Keyword — null pointer constant (C23).',
  static_assert: 'Keyword — compile-time assertion (C23).',
  thread_local: 'Keyword — thread-local storage duration (C23).',
  constexpr: 'Keyword — constant expression specifier (C23).',
  typeof: 'Keyword — queries the type of an expression (C23).',
  typeof_unqual: 'Keyword — unqualified type query (C23).',
  alignas: 'Keyword — alignment specifier (C23).',
  alignof: 'Keyword — alignment query (C23).',
  atomic: 'Keyword — atomic type qualifier (C23).',

  // ---------- Standard library functions ----------
  printf: 'Standard library function — prints formatted output to stdout.',
  scanf: 'Standard library function — reads formatted input from stdin.',
  fprintf: 'Standard library function — prints formatted output to a file stream.',
  fscanf: 'Standard library function — reads formatted input from a file stream.',
  sprintf: 'Standard library function — prints formatted output to a string.',
  snprintf: 'Standard library function — prints bounded formatted output to a string.',
  getchar: 'Standard library function — reads one character from stdin.',
  putchar: 'Standard library function — writes one character to stdout.',
  gets: 'Standard library function — reads a line from stdin (unsafe, removed in C11).',
  puts: 'Standard library function — writes a string followed by a newline to stdout.',
  fgets: 'Standard library function — reads a line from a stream into a string.',
  fputs: 'Standard library function — writes a string to a stream.',
  fopen: 'Standard library function — opens a file and returns a FILE pointer.',
  fclose: 'Standard library function — closes an open file stream.',
  fread: 'Standard library function — reads binary data from a stream.',
  fwrite: 'Standard library function — writes binary data to a stream.',
  fseek: 'Standard library function — sets the file position indicator.',
  ftell: 'Standard library function — returns the current file position.',
  rewind: 'Standard library function — resets the file position to the beginning.',
  malloc: 'Standard library function — allocates a block of memory on the heap.',
  calloc: 'Standard library function — allocates and zero-initializes memory.',
  realloc: 'Standard library function — resizes a previously allocated memory block.',
  free: 'Standard library function — deallocates previously allocated heap memory.',
  strlen: 'Standard library function — returns the length of a null-terminated string.',
  strcpy: 'Standard library function — copies a null-terminated string.',
  strncpy: 'Standard library function — copies at most n characters of a string.',
  strcat: 'Standard library function — concatenates two strings.',
  strncat: 'Standard library function — concatenates at most n characters of a string.',
  strcmp: 'Standard library function — compares two null-terminated strings.',
  strncmp: 'Standard library function — compares at most n characters of two strings.',
  strchr: 'Standard library function — finds the first occurrence of a character.',
  strrchr: 'Standard library function — finds the last occurrence of a character.',
  strstr: 'Standard library function — finds the first occurrence of a substring.',
  memset: 'Standard library function — fills a block of memory with a constant byte.',
  memcpy: 'Standard library function — copies a block of memory.',
  memmove: 'Standard library function — copies a block of memory (safe for overlap).',
  memcmp: 'Standard library function — compares two blocks of memory.',
  abs: 'Standard library function — returns the absolute value of an integer.',
  pow: 'Standard library function — raises a base to an exponent (returns double).',
  sqrt: 'Standard library function — returns the square root of a number.',
  sin: 'Standard library function — returns the sine of an angle (radians).',
  cos: 'Standard library function — returns the cosine of an angle (radians).',
  tan: 'Standard library function — returns the tangent of an angle (radians).',
  exp: 'Standard library function — returns e raised to a power.',
  log: 'Standard library function — returns the natural logarithm.',
  log10: 'Standard library function — returns the base-10 logarithm.',
  ceil: 'Standard library function — rounds up to the nearest integer.',
  floor: 'Standard library function — rounds down to the nearest integer.',
  time: 'Standard library function — returns the current calendar time.',
  exit: 'Standard library function — terminates the program with a status code.',
  assert: 'Standard library macro — tests a condition and aborts if false.',
  qsort: 'Standard library function — sorts an array using a comparator function.',
  bsearch: 'Standard library function — binary searches a sorted array.',
  rand: 'Standard library function — returns a pseudo-random integer.',
  srand: 'Standard library function — seeds the pseudo-random number generator.',
  atoi: 'Standard library function — converts a string to an integer.',
  atof: 'Standard library function — converts a string to a double.',
  atol: 'Standard library function — converts a string to a long integer.',
  strtol: 'Standard library function — converts a string to a long integer.',
  strtod: 'Standard library function — converts a string to a double.',
  isalpha: 'Standard library function — tests if a character is alphabetic.',
  isdigit: 'Standard library function — tests if a character is a decimal digit.',
  isalnum: 'Standard library function — tests if a character is alphanumeric.',
  isspace: 'Standard library function — tests if a character is whitespace.',
  islower: 'Standard library function — tests if a character is lowercase.',
  isupper: 'Standard library function — tests if a character is uppercase.',
  tolower: 'Standard library function — converts a character to lowercase.',
  toupper: 'Standard library function — converts a character to uppercase.',

  // ---------- Operators ----------
  '=': 'Assignment operator — stores the right-side value in the left-side variable.',
  '==': 'Equality operator — compares two values for equality (returns 1 or 0).',
  '!=': 'Inequality operator — compares two values for inequality (returns 1 or 0).',
  '+': 'Addition operator — adds two operands.',
  '-': 'Subtraction operator — subtracts the right operand from the left.',
  '*': 'Multiplication operator — multiplies two operands (or dereferences a pointer).',
  '/': 'Division operator — divides the left operand by the right.',
  '%': 'Remainder operator — returns the remainder of integer division.',
  '++': 'Increment operator — increases a variable by 1.',
  '--': 'Decrement operator — decreases a variable by 1.',
  '&&': 'Logical AND operator — returns 1 if both operands are non-zero.',
  '||': 'Logical OR operator — returns 1 if either operand is non-zero.',
  '!': 'Logical NOT operator — inverts the truth value of its operand.',
  '&': 'Bitwise AND operator — performs AND on each bit of the operands.',
  '|': 'Bitwise OR operator — performs OR on each bit of the operands.',
  '^': 'Bitwise XOR operator — performs XOR on each bit of the operands.',
  '~': 'Bitwise NOT operator — inverts each bit of its operand.',
  '<<': 'Left shift operator — shifts bits left, filling with zeros.',
  '>>': 'Right shift operator — shifts bits right.',
  '<': 'Less-than operator — returns 1 if left operand is less than right.',
  '>': 'Greater-than operator — returns 1 if left operand is greater than right.',
  '<=': 'Less-than-or-equal operator — returns 1 if left <= right.',
  '>=': 'Greater-than-or-equal operator — returns 1 if left >= right.',
  '+=': 'Compound assignment — adds right operand to left and stores the result.',
  '-=': 'Compound assignment — subtracts right operand from left and stores result.',
  '*=': 'Compound assignment — multiplies left by right and stores the result.',
  '/=': 'Compound assignment — divides left by right and stores the result.',
  '%=': 'Compound assignment — takes remainder of left / right and stores result.',
  '&=': 'Compound assignment — bitwise AND and store result.',
  '|=': 'Compound assignment — bitwise OR and store result.',
  '^=': 'Compound assignment — bitwise XOR and store result.',
  '<<=': 'Compound assignment — left shift and store result.',
  '>>=': 'Compound assignment — right shift and store result.',
  '->': 'Structure pointer operator — accesses a member through a pointer.',
  '?:': 'Conditional (ternary) operator — evaluates one of two expressions based on a condition.',
  ',': 'Comma operator — evaluates left, discards result, returns right.',
  '.': 'Member access operator — accesses a member of a structure or union.',
  '[': 'Array subscript operator — accesses an element of an array.',
  ']': 'Array subscript closing bracket.',
  '(': 'Function call or grouping opening parenthesis.',
  ')': 'Function call or grouping closing parenthesis.',
  '{': 'Block opening brace — starts a compound statement.',
  '}': 'Block closing brace — ends a compound statement.',
  ';': 'Statement terminator — marks the end of a C statement.',

  // ---------- Format strings ----------
  '"%d"': 'Format string — %d tells printf/scanf to handle a signed decimal integer.',
  '"%i"': 'Format string — %i tells printf/scanf to handle a signed integer.',
  '"%f"': 'Format string — %f tells printf to print a floating-point number.',
  '"%c"': 'Format string — %c tells printf to print a single character.',
  '"%s"': 'Format string — %s tells printf to print a null-terminated string.',
  '"%p"': 'Format string — %p tells printf to print a pointer address.',
  '"%ld"': 'Format string — %ld tells printf to print a long integer.',
  '"%lu"': 'Format string — %lu tells printf to print an unsigned long integer.',
  '"%zu"': 'Format string — %zu tells printf to print a size_t value.',
  '"%x"': 'Format string — %x tells printf to print a hexadecimal integer (lowercase).',
  '"%X"': 'Format string — %X tells printf to print a hexadecimal integer (uppercase).',
  '"%o"': 'Format string — %o tells printf to print an octal integer.',
  '"%e"': 'Format string — %e tells printf to print in scientific notation (lowercase).',
  '"%E"': 'Format string — %E tells printf to print in scientific notation (uppercase).',
  '"%g"': 'Format string — %g tells printf to print the shortest of %f or %e.',
  '"%u"': 'Format string — %u tells printf to print an unsigned decimal integer.',
  '"%%"': 'Format string — %% tells printf to print a literal percent sign.',
  '"%n"': 'Format string — %n writes the number of characters printed so far.',
};

function getDirectiveName(value) {
  const match = value.trim().match(/^#\s*(\w+)/);
  return match ? match[1] : null;
}

/**
 * Get a context-aware explanation for a token.
 *
 * @param {string} tokenType - Token type from the Stage 4B tokenizer
 * @param {string} tokenValue - Raw token text
 * @returns {string} Explanation string
 */
export function getExplanation(tokenType, tokenValue) {
  // 1. Check exact token match (e.g., "printf", "if", "%d", "#include")
  if (Object.hasOwn(TOKEN_EXPLANATIONS, tokenValue)) {
    return TOKEN_EXPLANATIONS[tokenValue];
  }

  // 2. Preprocessor directives — match by directive keyword
  if (tokenType === 'preprocessor') {
    const directive = getDirectiveName(tokenValue);
    if (directive && Object.hasOwn(TOKEN_EXPLANATIONS, directive)) {
      return TOKEN_EXPLANATIONS[directive];
    }
    return 'Preprocessor directive — instruction processed before compilation.';
  }

  // 3. Format strings (string literals starting with %)
  if (tokenType === 'string' && tokenValue.includes('%')) {
    if (Object.hasOwn(TOKEN_EXPLANATIONS, tokenValue)) {
      return TOKEN_EXPLANATIONS[tokenValue];
    }
    return 'Format string — contains conversion specifications (%) for formatted I/O.';
  }

  // 4. Fall back to category explanation
  return Object.hasOwn(CATEGORY_EXPLANATIONS, tokenType)
    ? CATEGORY_EXPLANATIONS[tokenType] : CATEGORY_EXPLANATIONS.identifier;
}

export { CATEGORY_EXPLANATIONS, TOKEN_EXPLANATIONS };