/**
 * Lightweight C Syntax Highlighter
 * No external dependencies - pure JS implementation
 * Designed for CKB (C Knowledge Base) project
 */

import { getExplanation } from './tokenExplanations.js';

// C Keywords (C89/C99/C11/C23)
const C_KEYWORDS = new Set([
  // C89
  'auto', 'break', 'case', 'char', 'const', 'continue', 'default', 'do',
  'double', 'else', 'enum', 'extern', 'float', 'for', 'goto', 'if',
  'int', 'long', 'register', 'return', 'short', 'signed', 'sizeof', 'static',
  'struct', 'switch', 'typedef', 'union', 'unsigned', 'void', 'volatile', 'while',
  // C99
  '_Bool', '_Complex', '_Imaginary', 'inline', 'restrict', '_Pragma',
  // C11
  '_Alignas', '_Alignof', '_Atomic', '_Generic', '_Noreturn', '_Static_assert', '_Thread_local',
  // C23
  'alignas', 'alignof', 'atomic', 'bool', 'constexpr', 'false', 'nullptr', 'static_assert', 'thread_local', 'true', 'typeof', 'typeof_unqual',
]);

// C Data Types (common ones)
const C_TYPES = new Set([
  'int', 'char', 'float', 'double', 'void', 'short', 'long', 'signed', 'unsigned',
  'size_t', 'ptrdiff_t', 'intmax_t', 'uintmax_t', 'intptr_t', 'uintptr_t',
  'int8_t', 'int16_t', 'int32_t', 'int64_t', 'uint8_t', 'uint16_t', 'uint32_t', 'uint64_t',
  'FILE', 'va_list', 'jmp_buf', 'time_t', 'clock_t', 'wchar_t', 'wint_t',
]);

// Common C library functions
const C_FUNCTIONS = new Set([
  // stdio
  'printf', 'scanf', 'fprintf', 'fscanf', 'sprintf', 'sscanf', 'snprintf', 'vprintf', 'vfprintf', 'vsprintf', 'vsnprintf',
  'getchar', 'putchar', 'getc', 'putc', 'fgetc', 'fputc', 'getchar_unlocked', 'putchar_unlocked',
  'fgets', 'fputs', 'gets', 'puts', 'ungetc',
  'fopen', 'fclose', 'freopen', 'fdopen', 'popen', 'pclose',
  'fread', 'fwrite', 'fseek', 'ftell', 'rewind', 'fgetpos', 'fsetpos', 'feof', 'ferror', 'clearerr', 'fileno',
  'perror', 'strerror',
  'setbuf', 'setvbuf', 'tmpfile', 'tmpnam', 'remove', 'rename',
  // stdlib
  'malloc', 'calloc', 'realloc', 'free', 'aligned_alloc', 'reallocarray',
  'abort', 'exit', 'atexit', 'at_quick_exit', 'quick_exit', '_Exit',
  'getenv', 'system', 'bsearch', 'qsort', 'abs', 'labs', 'llabs', 'div', 'ldiv', 'lldiv',
  'strtod', 'strtof', 'strtold', 'strtol', 'strtoll', 'strtoul', 'strtoull', 'atof', 'atoi', 'atol', 'atoll',
  'rand', 'srand', 'malloc_usable_size',
  // string
  'strcpy', 'strncpy', 'strcat', 'strncat', 'strcmp', 'strncmp', 'strcoll', 'strxfrm',
  'strlen', 'strchr', 'strrchr', 'strspn', 'strcspn', 'strpbrk', 'strstr', 'strtok', 'strtok_r',
  'memcpy', 'memmove', 'memcmp', 'memchr', 'memset', 'memccpy',
  'strdup', 'strndup', 'strerror', 'strerror_r',
  // math
  'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2', 'sinh', 'cosh', 'tanh', 'asinh', 'acosh', 'atanh',
  'exp', 'log', 'log10', 'pow', 'sqrt', 'cbrt', 'hypot', 'ceil', 'floor', 'trunc', 'round', 'fabs', 'fmod', 'remainder',
  // ctype
  'isalnum', 'isalpha', 'iscntrl', 'isdigit', 'isgraph', 'islower', 'isprint', 'ispunct', 'isspace', 'isupper', 'isxdigit',
  'tolower', 'toupper',
  // time
  'time', 'ctime', 'localtime', 'gmtime', 'mktime', 'difftime', 'asctime', 'strftime', 'clock',
  // assert
  'assert',
  // setjmp
  'setjmp', 'longjmp',
  // signal
  'signal', 'raise',
]);

// Preprocessor directives
const PREPROCESSOR_DIRECTIVES = new Set([
  'include', 'define', 'undef', 'if', 'ifdef', 'ifndef', 'else', 'elif', 'endif',
  'error', 'pragma', 'line', 'warning', 'region', 'endregion',
]);

// Operators that are meaningful and should be interactive
const INTERACTIVE_OPERATORS = new Set([
  '===', '!==', '==', '!=', '<=', '>=', '<', '>', '&&', '||', '++', '--',
  '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=',
  '<<', '>>', '&', '|', '^', '~', '!', '=', '+', '-', '*', '/', '%',
  '?', '->',
]);

// Punctuation that should NOT be interactive
const PUNCTUATION = new Set([';', ',', '.', '(', ')', '{', '}', '[', ']', ':']);

/**
 * Escape HTML special characters
 */
function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Check if a word is a C keyword
 */
function isKeyword(word) {
  return C_KEYWORDS.has(word);
}

/**
 * Check if a word is a C type
 */
function isType(word) {
  return C_TYPES.has(word);
}

/**
 * Check if a word is a known C function
 */
function isFunction(word) {
  return C_FUNCTIONS.has(word);
}

/**
 * Check if a word is a preprocessor directive
 */
function isPreprocessorDirective(word) {
  return PREPROCESSOR_DIRECTIVES.has(word);
}

/**
 * Tokenize C code for syntax highlighting
 * Returns array of { type, value } tokens
 */
export function tokenizeC(code) {
  const tokens = [];
  let i = 0;
  const len = code.length;

  while (i < len) {
    const char = code[i];

    // Whitespace
    if (/\s/.test(char)) {
      let j = i;
      while (j < len && /\s/.test(code[j])) j++;
      tokens.push({ type: 'whitespace', value: code.slice(i, j) });
      i = j;
      continue;
    }

    // Single-line comment //
    if (char === '/' && i + 1 < len && code[i + 1] === '/') {
      let j = i + 2;
      while (j < len && code[j] !== '\n') j++;
      tokens.push({ type: 'comment', value: code.slice(i, j) });
      i = j;
      continue;
    }

    // Multi-line comment /* */
    if (char === '/' && i + 1 < len && code[i + 1] === '*') {
      let j = i + 2;
      while (j + 1 < len && !(code[j] === '*' && code[j + 1] === '/')) j++;
      j += 2; // Include closing */
      tokens.push({ type: 'comment', value: code.slice(i, j) });
      i = j;
      continue;
    }

    // String literal "..." (handles escaped quotes)
    if (char === '"') {
      let j = i + 1;
      while (j < len) {
        if (code[j] === '\\' && j + 1 < len) {
          j += 2; // Skip escaped character
        } else if (code[j] === '"') {
          j++;
          break;
        } else {
          j++;
        }
      }
      tokens.push({ type: 'string', value: code.slice(i, j) });
      i = j;
      continue;
    }

    // Character literal '...' (handles escaped chars)
    if (char === "'") {
      let j = i + 1;
      while (j < len) {
        if (code[j] === '\\' && j + 1 < len) {
          j += 2;
        } else if (code[j] === "'") {
          j++;
          break;
        } else {
          j++;
        }
      }
      tokens.push({ type: 'char', value: code.slice(i, j) });
      i = j;
      continue;
    }

    // Preprocessor directive #...
    if (char === '#') {
      let j = i + 1;
      while (j < len && code[j] !== '\n') j++;
      const directive = code.slice(i, j);
      // Check if it's a known directive
      const match = directive.match(/^#\s*(\w+)/);
      if (match && isPreprocessorDirective(match[1])) {
        tokens.push({ type: 'preprocessor', value: directive });
      } else {
        tokens.push({ type: 'preprocessor', value: directive });
      }
      i = j;
      continue;
    }

    // Numbers (integers, floats, hex, octal, scientific)
    if (/\d/.test(char) || (char === '.' && i + 1 < len && /\d/.test(code[i + 1]))) {
      let j = i;
      let hasDot = false;
      let hasExp = false;

      // Hex or octal
      if (char === '0' && i + 1 < len) {
        const next = code[i + 1].toLowerCase();
        if (next === 'x' || next === 'X') {
          j = i + 2;
          while (j < len && /[0-9a-fA-F]/.test(code[j])) j++;
          // Check for integer suffixes
          while (j < len && /[uUlL]/.test(code[j])) j++;
          tokens.push({ type: 'number', value: code.slice(i, j) });
          i = j;
          continue;
        } else if (/[0-7]/.test(next)) {
          j = i + 1;
          while (j < len && /[0-7]/.test(code[j])) j++;
          while (j < len && /[uUlL]/.test(code[j])) j++;
          tokens.push({ type: 'number', value: code.slice(i, j) });
          i = j;
          continue;
        }
      }

      // Decimal/float
      while (j < len) {
        const c = code[j];
        if (/\d/.test(c)) {
          j++;
        } else if (c === '.' && !hasDot && !hasExp) {
          hasDot = true;
          j++;
        } else if ((c === 'e' || c === 'E') && !hasExp) {
          hasExp = true;
          j++;
          if (j < len && (code[j] === '+' || code[j] === '-')) j++;
        } else if ((c === 'f' || c === 'F' || c === 'l' || c === 'L') && (hasDot || hasExp)) {
          j++;
        } else if ((c === 'u' || c === 'U' || c === 'l' || c === 'L') && !hasDot && !hasExp) {
          j++;
        } else {
          break;
        }
      }
      tokens.push({ type: 'number', value: code.slice(i, j) });
      i = j;
      continue;
    }

    // Identifiers / Keywords / Types / Functions
    if (/[a-zA-Z_]/.test(char)) {
      let j = i;
      while (j < len && /[a-zA-Z0-9_]/.test(code[j])) j++;
      const word = code.slice(i, j);

      // Check if it's a function call (followed by '(' after optional whitespace)
      let k = j;
      while (k < len && code[k] === ' ') k++;
      const isFuncCall = k < len && code[k] === '(';

      if (isKeyword(word)) {
        tokens.push({ type: 'keyword', value: word });
      } else if (isType(word)) {
        tokens.push({ type: 'type', value: word });
      } else if (isFunction(word) && isFuncCall) {
        tokens.push({ type: 'function', value: word });
      } else {
        tokens.push({ type: 'identifier', value: word });
      }
      i = j;
      continue;
    }

    // Operators and punctuation (multi-char first)
    let matched = false;
    for (const op of ['===', '!==', '<<=', '>>=', '...', '<<', '>>', '<=', '>=', '==', '!=', '&&', '||',
      '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '++', '--', '->']) {
      if (code.slice(i, i + op.length) === op) {
        tokens.push({ type: 'operator', value: op });
        i += op.length;
        matched = true;
        break;
      }
    }
    if (matched) continue;

    // Single-char operators/punctuation
    if (/[=+\-*/%&|^~!<>?:;,.()\[\]{}]/.test(char)) {
      tokens.push({ type: 'operator', value: char });
      i++;
      continue;
    }

    // Fallback - single character
    tokens.push({ type: 'unknown', value: char });
    i++;
  }

  return tokens;
}

/**
 * Determine whether a token category + value should be interactive.
 * Punctuation (commas, braces, semicolons, etc.) is NOT interactive.
 */
function isInteractiveToken(tokenType, tokenValue) {
  // Comments are interactive (they explain code)
  if (tokenType === 'comment') return true;
  // Preprocessor directives are interactive
  if (tokenType === 'preprocessor') return true;
  // Keywords and types are interactive
  if (tokenType === 'keyword') return true;
  if (tokenType === 'type') return true;
  // Functions are interactive
  if (tokenType === 'function') return true;
  // Strings and char literals are interactive
  if (tokenType === 'string') return true;
  if (tokenType === 'char') return true;
  // Numbers are interactive
  if (tokenType === 'number') return true;
  // Operators: only meaningful ones, not punctuation
  if (tokenType === 'operator') {
    return INTERACTIVE_OPERATORS.has(tokenValue);
  }
  return false;
}

/**
 * Render tokens to HTML with syntax highlighting.
 * Interactive tokens get data-interactive="true" and their category as data-token-category.
 */
export function highlightC(code) {
  const tokens = tokenizeC(code);
  return tokens.map(token => {
    const escaped = escapeHtml(token.value);
    const interactive = isInteractiveToken(token.type, token.value);
    const attrs = interactive
      ? ` data-interactive="true" data-token-category="${token.type}" tabindex="0" aria-description="${escapeHtml(getExplanation(token.type, token.value))}"`
      : '';
    switch (token.type) {
      case 'keyword':
        return `<span class="token-keyword"${attrs}>${escaped}</span>`;
      case 'type':
        return `<span class="token-type"${attrs}>${escaped}</span>`;
      case 'function':
        return `<span class="token-function"${attrs}>${escaped}</span>`;
      case 'string':
        return `<span class="token-string"${attrs}>${escaped}</span>`;
      case 'char':
        return `<span class="token-char"${attrs}>${escaped}</span>`;
      case 'number':
        return `<span class="token-number"${attrs}>${escaped}</span>`;
      case 'comment':
        return `<span class="token-comment"${attrs}>${escaped}</span>`;
      case 'preprocessor':
        return `<span class="token-preprocessor"${attrs}>${escaped}</span>`;
      case 'operator':
        return `<span class="token-operator"${attrs}>${escaped}</span>`;
      case 'whitespace':
        return escaped;
      default:
        return escaped;
    }
  }).join('');
}

/**
 * Add line numbers to highlighted code
 */
export function addLineNumbers(highlightedCode, startLine = 1) {
  const lines = highlightedCode.split('\n');
  return lines.map((line, idx) => {
    const lineNum = startLine + idx;
    return `<span class="line-number" data-line="${lineNum}"></span>${line}`;
  }).join('\n');
}