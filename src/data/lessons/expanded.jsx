/**
 * Expanded lesson library for all searchable topics not covered by the original lesson modules.
 */
import {
  CodeExample, SyntaxBlock, DefinitionBlock, KeyConcept, InfoCallout,
  CommonMistakesCallout, BestPracticesCallout, PracticeSection, VivaSection,
} from '../../components/lesson';

const TOPICS = {
  "kw-static": {
    "id": "kw-static",
    "title": "static",
    "category": "Storage Class",
    "description": "The static keyword gives variables/functions internal linkage or preserves local variable value between calls.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "kw-extern": {
    "id": "kw-extern",
    "title": "extern",
    "category": "Storage Class",
    "description": "The extern keyword declares a variable or function defined in another translation unit.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "kw-volatile": {
    "id": "kw-volatile",
    "title": "volatile",
    "category": "Type Qualifier",
    "description": "The volatile keyword tells the compiler a variable may change unexpectedly, preventing optimization.",
    "difficulty": "advanced",
    "prototype": ""
  },
  "kw-typedef": {
    "id": "kw-typedef",
    "title": "typedef",
    "category": "Data Types",
    "description": "The typedef keyword creates an alias for an existing type, improving readability.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "kw-enum": {
    "id": "kw-enum",
    "title": "enum",
    "category": "Data Types",
    "description": "The enum keyword defines enumerated types - a set of named integer constants.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "kw-return": {
    "id": "kw-return",
    "title": "return",
    "category": "Control Flow",
    "description": "The return keyword exits a function and optionally returns a value to the caller.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "op-address-of": {
    "id": "op-address-of",
    "title": "&",
    "category": "Operators",
    "description": "The & symbol is overloaded: address-of operator and bitwise AND operator.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "op-arrow": {
    "id": "op-arrow",
    "title": "->",
    "category": "Operators",
    "description": "The -> operator accesses a member of a structure through a pointer (structure pointer arrow operator).",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "op-dot": {
    "id": "op-dot",
    "title": ".",
    "category": "Operators",
    "description": "The . (dot) operator accesses a member of a structure or union directly.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "op-sizeof": {
    "id": "op-sizeof",
    "title": "sizeof",
    "category": "Operators",
    "description": "The sizeof operator returns size in bytes of a type or expression at compile time.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "func-malloc": {
    "id": "func-malloc",
    "title": "malloc()",
    "category": "Memory",
    "description": "malloc() allocates a block of memory on the heap. Defined in <stdlib.h>. Returns void*.",
    "difficulty": "beginner",
    "prototype": "void *malloc(size_t size);"
  },
  "func-calloc": {
    "id": "func-calloc",
    "title": "calloc()",
    "category": "Memory",
    "description": "calloc() allocates memory for an array of elements, initializing all bytes to zero. Defined in <stdlib.h>.",
    "difficulty": "beginner",
    "prototype": "void *calloc(size_t nmemb, size_t size);"
  },
  "func-realloc": {
    "id": "func-realloc",
    "title": "realloc()",
    "category": "Memory",
    "description": "realloc() resizes a previously allocated heap block. Defined in <stdlib.h>.",
    "difficulty": "intermediate",
    "prototype": "void *realloc(void *ptr, size_t size);"
  },
  "func-free": {
    "id": "func-free",
    "title": "free()",
    "category": "Memory",
    "description": "free() deallocates a previously allocated heap block. Defined in <stdlib.h>.",
    "difficulty": "beginner",
    "prototype": "void free(void *ptr);"
  },
  "func-strlen": {
    "id": "func-strlen",
    "title": "strlen()",
    "category": "Standard Library",
    "description": "strlen() returns the length of a null-terminated string (not including the null terminator). Defined in <string.h>.",
    "difficulty": "beginner",
    "prototype": "size_t strlen(const char *s);"
  },
  "func-strcmp": {
    "id": "func-strcmp",
    "title": "strcmp()",
    "category": "Standard Library",
    "description": "strcmp() compares two null-terminated strings lexicographically. Defined in <string.h>.",
    "difficulty": "beginner",
    "prototype": "int strcmp(const char *s1, const char *s2);"
  },
  "func-strcpy": {
    "id": "func-strcpy",
    "title": "strcpy()",
    "category": "Standard Library",
    "description": "strcpy() copies a null-terminated string from source to destination. Defined in <string.h>.",
    "difficulty": "beginner",
    "prototype": "char *strcpy(char *restrict dest, const char *restrict src);"
  },
  "func-fopen": {
    "id": "func-fopen",
    "title": "fopen()",
    "category": "File Handling",
    "description": "fopen() opens a file and returns a FILE pointer. Defined in <stdio.h>.",
    "difficulty": "beginner",
    "prototype": "FILE *fopen(const char *restrict filename, const char *restrict mode);"
  },
  "func-fclose": {
    "id": "func-fclose",
    "title": "fclose()",
    "category": "File Handling",
    "description": "fclose() closes an open file stream. Defined in <stdio.h>.",
    "difficulty": "beginner",
    "prototype": "int fclose(FILE *stream);"
  },
  "func-fprintf": {
    "id": "func-fprintf",
    "title": "fprintf()",
    "category": "File Handling",
    "description": "fprintf() writes formatted output to a file stream. Defined in <stdio.h>.",
    "difficulty": "beginner",
    "prototype": "int fprintf(FILE *restrict stream, const char *restrict format, ...);"
  },
  "func-fscanf": {
    "id": "func-fscanf",
    "title": "fscanf()",
    "category": "File Handling",
    "description": "fscanf() reads formatted input from a file stream. Defined in <stdio.h>.",
    "difficulty": "beginner",
    "prototype": "int fscanf(FILE *restrict stream, const char *restrict format, ...);"
  },
  "header-stdio": {
    "id": "header-stdio",
    "title": "stdio.h",
    "category": "Standard Library",
    "description": "stdio.h - Standard Input/Output header with printf, scanf, file I/O, and stdin/stdout/stderr.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "header-stdlib": {
    "id": "header-stdlib",
    "title": "stdlib.h",
    "category": "Standard Library",
    "description": "stdlib.h - Standard library with malloc, calloc, realloc, free, exit, atoi, rand, srand, qsort, bsearch.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "header-string": {
    "id": "header-string",
    "title": "string.h",
    "category": "Standard Library",
    "description": "string.h - String handling functions: strlen, strcmp, strcpy, strcat, strchr, strstr, memcpy, memset.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "header-ctype": {
    "id": "header-ctype",
    "title": "ctype.h",
    "category": "Standard Library",
    "description": "ctype.h - Character classification and conversion: isalpha, isdigit, isspace, toupper, tolower, isalnum.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "header-math": {
    "id": "header-math",
    "title": "math.h",
    "category": "Standard Library",
    "description": "math.h - Mathematical functions: sqrt, pow, sin, cos, tan, floor, ceil, fabs, log, exp.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "header-stdint": {
    "id": "header-stdint",
    "title": "stdint.h",
    "category": "Standard Library",
    "description": "stdint.h - Fixed-width integer types: int8_t, int16_t, int32_t, int64_t, uint8_t, etc.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "header-stdbool": {
    "id": "header-stdbool",
    "title": "stdbool.h",
    "category": "Standard Library",
    "description": "stdbool.h - Boolean type support: bool, true, false macros (C99).",
    "difficulty": "beginner",
    "prototype": ""
  },
  "header-stddef": {
    "id": "header-stddef",
    "title": "stddef.h",
    "category": "Standard Library",
    "description": "stddef.h - Standard definitions: ptrdiff_t, size_t, NULL, offsetof.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "header-time": {
    "id": "header-time",
    "title": "time.h",
    "category": "Standard Library",
    "description": "time.h - Time manipulation: time, clock, difftime, mktime, strftime, localtime, gmtime, time_t, struct tm.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "header-errno": {
    "id": "header-errno",
    "title": "errno.h",
    "category": "Standard Library",
    "description": "errno.h - Error reporting: errno variable, perror, strerror, error codes (EDOM, ERANGE, EILSEQ).",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "header-assert": {
    "id": "header-assert",
    "title": "assert.h",
    "category": "Standard Library",
    "description": "assert.h - Debug assertions: assert macro to test assumptions during development.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "header-limits": {
    "id": "header-limits",
    "title": "limits.h",
    "category": "Standard Library",
    "description": "limits.h - Integral type limits: CHAR_BIT, INT_MIN, INT_MAX, LONG_MIN, LONG_MAX, etc.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "header-float": {
    "id": "header-float",
    "title": "float.h",
    "category": "Standard Library",
    "description": "float.h - Floating-point limits: FLT_MIN, FLT_MAX, DBL_DIG, DBL_EPSILON, etc.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "ds-linked-list": {
    "id": "ds-linked-list",
    "title": "linked list",
    "category": "Data Structures",
    "description": "A linked list is a linear collection of nodes where each node points to the next, enabling dynamic insertion/deletion.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "ds-stack": {
    "id": "ds-stack",
    "title": "stack",
    "category": "Data Structures",
    "description": "A stack is a LIFO (last-in first-out) data structure with push and pop operations.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "ds-queue": {
    "id": "ds-queue",
    "title": "queue",
    "category": "Data Structures",
    "description": "A queue is a FIFO (first-in first-out) data structure with enqueue and dequeue operations.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "ds-binary-tree": {
    "id": "ds-binary-tree",
    "title": "binary tree",
    "category": "Data Structures",
    "description": "A binary tree is a hierarchical structure where each node has at most two children (left and right).",
    "difficulty": "advanced",
    "prototype": ""
  },
  "ds-bst": {
    "id": "ds-bst",
    "title": "binary search tree",
    "category": "Data Structures",
    "description": "A BST is a binary tree where left subtree values are less than the node and right subtree values are greater.",
    "difficulty": "advanced",
    "prototype": ""
  },
  "algo-binary-search": {
    "id": "algo-binary-search",
    "title": "binary search",
    "category": "Algorithms",
    "description": "Binary search finds a target in a sorted array by repeatedly halving the search interval. O(log n).",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "algo-bubble-sort": {
    "id": "algo-bubble-sort",
    "title": "bubble sort",
    "category": "Algorithms",
    "description": "Bubble sort repeatedly swaps adjacent elements if they are in the wrong order. O(n^2).",
    "difficulty": "beginner",
    "prototype": ""
  },
  "algo-quick-sort": {
    "id": "algo-quick-sort",
    "title": "quick sort",
    "category": "Algorithms",
    "description": "Quick sort is a divide-and-conquer sorting algorithm using a pivot. Average O(n log n).",
    "difficulty": "advanced",
    "prototype": ""
  },
  "algo-merge-sort": {
    "id": "algo-merge-sort",
    "title": "merge sort",
    "category": "Algorithms",
    "description": "Merge sort is a stable divide-and-conquer sort with guaranteed O(n log n).",
    "difficulty": "advanced",
    "prototype": ""
  },
  "algo-dfs": {
    "id": "algo-dfs",
    "title": "DFS",
    "category": "Algorithms",
    "description": "DFS (Depth-First Search) traverses a graph/tree by exploring as far as possible along each branch before backtracking.",
    "difficulty": "advanced",
    "prototype": ""
  },
  "algo-bfs": {
    "id": "algo-bfs",
    "title": "BFS",
    "category": "Algorithms",
    "description": "BFS (Breadth-First Search) traverses a graph/tree level by level using a queue.",
    "difficulty": "advanced",
    "prototype": ""
  },
  "algo-recursion": {
    "id": "algo-recursion",
    "title": "recursion",
    "category": "Recursion",
    "description": "Recursion is when a function calls itself to solve a smaller instance of the same problem.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "algo-factorial": {
    "id": "algo-factorial",
    "title": "factorial using recursion",
    "category": "Recursion",
    "description": "Factorial computed recursively: n! = n * (n-1)! with base case 0! = 1.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "ptr-pointer": {
    "id": "ptr-pointer",
    "title": "pointer",
    "category": "Pointers",
    "description": "A pointer is a variable that stores the memory address of another variable.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "ptr-pointer-to-pointer": {
    "id": "ptr-pointer-to-pointer",
    "title": "pointer to pointer",
    "category": "Pointers",
    "description": "A pointer to pointer (int **) stores the address of another pointer. Also called double pointer.",
    "difficulty": "advanced",
    "prototype": ""
  },
  "ptr-void-pointer": {
    "id": "ptr-void-pointer",
    "title": "void pointer",
    "category": "Pointers",
    "description": "A void pointer (void *) is a generic pointer that can point to any data type.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "ptr-function-pointer": {
    "id": "ptr-function-pointer",
    "title": "function pointer",
    "category": "Pointers",
    "description": "A function pointer stores the address of a function, enabling callbacks and generic interfaces.",
    "difficulty": "advanced",
    "prototype": ""
  },
  "ptr-null": {
    "id": "ptr-null",
    "title": "NULL",
    "category": "Pointers",
    "description": "NULL is a macro representing a null pointer constant - a pointer that points to nothing.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "arr-array": {
    "id": "arr-array",
    "title": "array",
    "category": "Arrays",
    "description": "An array is a collection of elements of the same type stored in contiguous memory locations.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "arr-2d-array": {
    "id": "arr-2d-array",
    "title": "2D array",
    "category": "Arrays",
    "description": "A 2D array (matrix) is an array of arrays, stored in row-major contiguous memory.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "arr-string": {
    "id": "arr-string",
    "title": "string",
    "category": "Strings",
    "description": "A C string is a null-terminated array of characters ending with \\0.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "struct-struct": {
    "id": "struct-struct",
    "title": "structure",
    "category": "Structures",
    "description": "A structure (struct) groups variables of different types under one name, accessed via . or ->.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "kw-union": {
    "id": "kw-union",
    "title": "union",
    "category": "Data Types",
    "description": "A union stores different data types in the same memory location; only one member active at a time.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "ptr-struct-pointer": {
    "id": "ptr-struct-pointer",
    "title": "pointer to structure",
    "category": "Pointers",
    "description": "A pointer to a structure accesses members with the -> operator.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "fh-file-handling": {
    "id": "fh-file-handling",
    "title": "file handling",
    "category": "File Handling",
    "description": "File handling in C uses FILE* streams and functions like fopen, fclose, fgets, fprintf for reading/writing files.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "error-eof": {
    "id": "error-eof",
    "title": "EOF",
    "category": "Errors",
    "description": "EOF (End-Of-File) is a macro (-1) indicating end of input/file. Returned by getc, fgetc, fscanf, etc.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "memory-heap": {
    "id": "memory-heap",
    "title": "stack vs heap",
    "category": "Memory",
    "description": "Stack vs heap: stack is automatic/fast for local variables; heap is dynamic/manual via malloc/free.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "memory-layout": {
    "id": "memory-layout",
    "title": "memory layout",
    "category": "Memory",
    "description": "C program memory layout: text/code segment, data segment, BSS, heap, stack.",
    "difficulty": "advanced",
    "prototype": ""
  },
  "error-memory-leak": {
    "id": "error-memory-leak",
    "title": "memory leak",
    "category": "Debugging",
    "description": "A memory leak occurs when allocated heap memory is never freed, gradually consuming memory.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "error-segfault": {
    "id": "error-segfault",
    "title": "segmentation fault",
    "category": "Debugging",
    "description": "Segmentation fault occurs when a program accesses memory it is not allowed to (NULL dereference, out-of-bounds, use-after-free).",
    "difficulty": "beginner",
    "prototype": ""
  },
  "error-double-free": {
    "id": "error-double-free",
    "title": "double free",
    "category": "Debugging",
    "description": "Double free occurs when free() is called on the same pointer twice, causing undefined behavior.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "error-undefined-behavior": {
    "id": "error-undefined-behavior",
    "title": "undefined behavior",
    "category": "Debugging",
    "description": "Undefined behavior (UB) is behavior the C standard does not define - program may crash, produce wrong results, or appear to work.",
    "difficulty": "advanced",
    "prototype": ""
  },
  "error-debugging": {
    "id": "error-debugging",
    "title": "debugging",
    "category": "Debugging",
    "description": "Debugging C programs with gdb, valgrind, compiler warnings (-Wall -Wextra), and sanitizers.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "error-undeclared": {
    "id": "error-undeclared",
    "title": "undeclared identifier",
    "category": "Errors",
    "description": "The undeclared identifier compiler error means a variable/function is used without being declared first.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "error-stack-overflow": {
    "id": "error-stack-overflow",
    "title": "stack overflow",
    "category": "Errors",
    "description": "Stack overflow occurs when the call stack exceeds its limit, usually from deep or infinite recursion.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "comparison-malloc-calloc": {
    "id": "comparison-malloc-calloc",
    "title": "malloc vs calloc",
    "category": "Memory",
    "description": "Comparison of malloc and calloc: malloc does not initialize, calloc zero-initializes and takes two args.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "comparison-struct-union": {
    "id": "comparison-struct-union",
    "title": "structure vs union",
    "category": "Data Types",
    "description": "Comparison of struct and union: struct members occupy separate memory, union members share memory.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "comparison-array-pointer": {
    "id": "comparison-array-pointer",
    "title": "array vs pointer",
    "category": "Pointers",
    "description": "Comparison of array and pointer: arrays are fixed contiguous blocks; pointers hold addresses and can be reassigned.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "comparison-static-extern": {
    "id": "comparison-static-extern",
    "title": "static vs extern",
    "category": "Storage Class",
    "description": "Comparison of static and extern: static limits linkage/persists; extern declares external definition.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "comparison-char-array-pointer": {
    "id": "comparison-char-array-pointer",
    "title": "char array vs char pointer",
    "category": "Strings",
    "description": "Comparison of char array and char pointer: char array is modifiable storage; char pointer may point to read-only string literal.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "comparison-for-while": {
    "id": "comparison-for-while",
    "title": "for vs while",
    "category": "Control Flow",
    "description": "Comparison of for and while loops: for when iteration count known; while when condition-based.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "comparison-recursion-iteration": {
    "id": "comparison-recursion-iteration",
    "title": "recursion vs iteration",
    "category": "Recursion",
    "description": "Comparison of recursion and iteration: recursion uses call stack; iteration uses loops.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "comparison-text-binary": {
    "id": "comparison-text-binary",
    "title": "text file vs binary file",
    "category": "File Handling",
    "description": "Comparison of text and binary files: text mode translates newlines; binary mode reads raw bytes.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "comparison-fgets-scanf": {
    "id": "comparison-fgets-scanf",
    "title": "fgets vs scanf",
    "category": "Standard Library",
    "description": "Comparison of fgets and scanf for reading input: fgets reads whole lines safely; scanf leaves newline in buffer.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "faq-segfault": {
    "id": "faq-segfault",
    "title": "Why am I getting segmentation fault?",
    "category": "Debugging",
    "description": "Common causes of segmentation faults and how to fix them.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "faq-scanf-skip": {
    "id": "faq-scanf-skip",
    "title": "Why does scanf skip input?",
    "category": "Standard Library",
    "description": "scanf leaves the newline character in the input buffer, causing subsequent character/string reads to skip.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "faq-fgets-newline": {
    "id": "faq-fgets-newline",
    "title": "Why does fgets read newline?",
    "category": "Standard Library",
    "description": "fgets keeps the trailing newline as part of the string; remove it with strcspn.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "faq-ampersand-scanf": {
    "id": "faq-ampersand-scanf",
    "title": "Why do I need & in scanf?",
    "category": "Standard Library",
    "description": "scanf needs the address of the variable to store the value; & provides the memory address.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "faq-string-compare": {
    "id": "faq-string-compare",
    "title": "Why can't I compare strings using ==?",
    "category": "Strings",
    "description": "With char arrays, == compares pointer addresses, not contents. Use strcmp().",
    "difficulty": "beginner",
    "prototype": ""
  },
  "faq-void-pointer": {
    "id": "faq-void-pointer",
    "title": "What is void pointer?",
    "category": "Pointers",
    "description": "A void* is a generic pointer that can hold the address of any type but must be cast before dereferencing.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "faq-pointer-star": {
    "id": "faq-pointer-star",
    "title": "What is *p?",
    "category": "Pointers",
    "description": "*p dereferences a pointer - accesses the value stored at the address p holds.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "faq-pointer-double-star": {
    "id": "faq-pointer-double-star",
    "title": "What is **p?",
    "category": "Pointers",
    "description": "**p dereferences a pointer to a pointer - accesses the final value after two levels of indirection.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "faq-arrow": {
    "id": "faq-arrow",
    "title": "What does -> mean?",
    "category": "Operators",
    "description": "-> accesses a structure member through a pointer; shorthand for (*ptr).member.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "faq-format-zu": {
    "id": "faq-format-zu",
    "title": "What does %zu mean?",
    "category": "Standard Library",
    "description": "%zu is the format specifier for size_t, the type returned by sizeof.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "faq-null-terminator": {
    "id": "faq-null-terminator",
    "title": "What is \\0?",
    "category": "Strings",
    "description": "\\0 is the null terminator marking the end of a C string.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "faq-eof": {
    "id": "faq-eof",
    "title": "What is EOF?",
    "category": "File Handling",
    "description": "EOF is a macro (-1) indicating end-of-file, returned by input functions.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "faq-array-index-zero": {
    "id": "faq-array-index-zero",
    "title": "Why does array index start at 0?",
    "category": "Arrays",
    "description": "C arrays are 0-indexed because the index is an offset from the base address; element i is at address base + i*size.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "faq-sizeof-array-function": {
    "id": "faq-sizeof-array-function",
    "title": "Why does sizeof array change inside function?",
    "category": "Arrays",
    "description": "Arrays decay to pointers when passed to functions, so sizeof gives pointer size instead of array size.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "faq-static-meaning": {
    "id": "faq-static-meaning",
    "title": "What does static mean?",
    "category": "Storage Class",
    "description": "static has different meanings: local static persists between calls; static global/function has internal linkage.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "faq-reverse-string": {
    "id": "faq-reverse-string",
    "title": "How to reverse a string",
    "category": "Strings",
    "description": "Reverse a C string in place by swapping characters from both ends toward the middle.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "faq-programs-library": {
    "id": "faq-programs-library",
    "title": "C Programs Library",
    "category": "Programs",
    "description": "Searchable library of complete C programs organized by category.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "faq-how-recursion-works": {
    "id": "faq-how-recursion-works",
    "title": "How recursion works",
    "category": "Recursion",
    "description": "Explain how recursion works: a function calls itself with a base case to terminate.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "faq-how-read-file": {
    "id": "faq-how-read-file",
    "title": "How to read a file",
    "category": "File Handling",
    "description": "How to read a file in C using fopen, fgets, fgetc, fscanf and fclose.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "faq-how-write-file": {
    "id": "faq-how-write-file",
    "title": "How to write a file",
    "category": "File Handling",
    "description": "How to write to a file in C using fopen, fprintf, fputs, fputc and fclose.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "faq-how-pass-array-to-function": {
    "id": "faq-how-pass-array-to-function",
    "title": "How to pass array to function",
    "category": "Arrays",
    "description": "How to pass an array to a function in C - arrays decay to pointers, pass size separately.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "faq-how-return-pointer-from-function": {
    "id": "faq-how-return-pointer-from-function",
    "title": "How to return pointer from function",
    "category": "Pointers",
    "description": "How to return a pointer from a function in C - avoid returning pointers to local variables.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "faq-why-scanf-not-working": {
    "id": "faq-why-scanf-not-working",
    "title": "Why scanf is not working",
    "category": "Standard Library",
    "description": "Common reasons scanf appears to skip or not work: newline left in buffer, missing &, wrong format specifier.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "program-prime-number": {
    "id": "program-prime-number",
    "title": "Prime number program",
    "category": "Programs",
    "description": "C program to check if a number is prime using loops.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "program-palindrome": {
    "id": "program-palindrome",
    "title": "Palindrome program",
    "category": "Programs",
    "description": "C program to check if a string or number is a palindrome.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "program-stack-using-array": {
    "id": "program-stack-using-array",
    "title": "Stack using array",
    "category": "Programs",
    "description": "C program implementing a stack using an array with push and pop.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "error-undefined-reference": {
    "id": "error-undefined-reference",
    "title": "undefined reference",
    "category": "Errors",
    "description": "Linker error: undefined reference to a function or variable - defined but not linked, or declared but not defined.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "error-incompatible-pointer-type": {
    "id": "error-incompatible-pointer-type",
    "title": "incompatible pointer type",
    "category": "Errors",
    "description": "Compiler warning/error: incompatible pointer type when assigning or passing pointers of different types.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "error-conflicting-types": {
    "id": "error-conflicting-types",
    "title": "conflicting types",
    "category": "Errors",
    "description": "Compiler error: conflicting types for a function - declaration and definition do not match.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "error-multiple-definition": {
    "id": "error-multiple-definition",
    "title": "multiple definition",
    "category": "Errors",
    "description": "Linker error: multiple definition of a variable or function - defined in more than one translation unit.",
    "difficulty": "intermediate",
    "prototype": ""
  },
  "error-format-mismatch": {
    "id": "error-format-mismatch",
    "title": "format mismatch",
    "category": "Errors",
    "description": "Format string mismatch in printf/scanf - wrong conversion specifier for the argument type.",
    "difficulty": "beginner",
    "prototype": ""
  },
  "faq-command-line-arguments": {
    "id": "faq-command-line-arguments",
    "title": "Command line arguments",
    "category": "Functions",
    "description": "Command line arguments in C: argc and argv parameters of main(), accessing program arguments.",
    "difficulty": "beginner",
    "prototype": ""
  }
};

const CONFIG = {
  "kw-static": {
    "summary": "The static keyword gives variables/functions internal linkage or preserves local variable value between calls.",
    "syntax": "/* static: see the worked example below */",
    "code": "#include <stdio.h>\n\nvoid visit(void) {\n    static int count = 0;\n    count++;\n    printf(\"%d\\n\", count);\n}\n\nint main(void) {\n    visit();\n    visit();\n    visit();\n    return 0;\n}",
    "output": "1\n2\n3",
    "explanation": [
      "static affects how an object is declared, accessed, stored, or optimized.",
      "Always distinguish scope (where a name is visible) from storage duration (how long the object exists)."
    ],
    "mistakes": [
      "Using static without understanding its type, lifetime, or valid inputs.",
      "Ignoring compiler warnings related to this construct."
    ],
    "best": [
      "Keep uses of static small and explicit while learning.",
      "Compile with warnings enabled and test edge cases."
    ],
    "practice": [
      "Write a small program that demonstrates static.",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does static solve in C?",
      "What is one common mistake involving static?"
    ]
  },
  "kw-extern": {
    "summary": "The extern keyword declares a variable or function defined in another translation unit.",
    "syntax": "extern int total;  /* declaration */\nint total = 7;    /* a definition in one source file */",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int score = 12;\n    {\n        /* Block declaration referring to the file-scope total below. */\n        extern int total;\n        printf(\"%d\\n\", score + total);\n    }\n    return 0;\n}\n\nint total = 7;",
    "output": "19",
    "explanation": [
      "The extern declaration makes the externally linked object visible without creating a second object.",
      "In a multi-file project, put the extern declaration in a header and the initialized definition in just one .c file."
    ],
    "mistakes": [
      "In a multi-file project, put the extern declaration in a header and the initialized definition in just one .c file."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "kw-volatile": {
    "summary": "volatile marks accesses as observable; it is used for objects such as certain hardware registers, not as a substitute for atomics.",
    "syntax": "volatile int device_status;",
    "code": "#include <stdio.h>\n\nint main(void) {\n    volatile int device_status = 1;\n    int snapshot = device_status;\n    printf(\"%d\\n\", snapshot);\n    return 0;\n}",
    "output": "1",
    "explanation": [
      "The volatile-qualified read tells the implementation that the access is observable, as needed for some device registers. This local variable is a small stand-in.",
      "volatile does not make operations atomic, does not provide thread synchronization, and does not prevent all optimization."
    ],
    "mistakes": [
      "volatile does not make operations atomic, does not provide thread synchronization, and does not prevent all optimization."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "kw-typedef": {
    "summary": "The typedef keyword creates an alias for an existing type, improving readability.",
    "syntax": "typedef existing_type Alias;",
    "code": "#include <stdio.h>\n\nint main(void) {\n    typedef unsigned long Count;\n    Count total = 42;\n    printf(\"%lu\\n\", total);\n    return 0;\n}",
    "output": "42",
    "explanation": [
      "Count is another name for unsigned long; it does not create a new distinct type.",
      "Use the format specifier for the underlying type."
    ],
    "mistakes": [
      "Use the format specifier for the underlying type."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "kw-enum": {
    "summary": "The enum keyword defines enumerated types - a set of named integer constants.",
    "syntax": "enum Light { RED, YELLOW, GREEN };",
    "code": "#include <stdio.h>\n\nint main(void) {\n    enum Light { RED, YELLOW, GREEN };\n    enum Light light = GREEN;\n    printf(\"%s: %d\\n\", light == GREEN ? \"Go\" : \"Stop\", (int)light);\n    return 0;\n}",
    "output": "Go: 2",
    "explanation": [
      "Without explicit initializers the constants are 0, 1 and 2.",
      "An enum does not validate numeric input for you. Validate before converting."
    ],
    "mistakes": [
      "An enum does not validate numeric input for you. Validate before converting."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "kw-return": {
    "summary": "The return keyword exits a function and optionally returns a value to the caller.",
    "syntax": "return expression;  /* or return; for void */",
    "code": "#include <stdio.h>\nstatic int square(int n) {\n    return n * n;\n}\nint main(void) {\n    printf(\"%d\\n\", square(5));\n    return 0;\n}",
    "output": "25",
    "explanation": [
      "return hands a value to the caller and ends this call.",
      "The returned expression is converted to the declared return type. Do not omit the return value on a reachable path in a non-void function."
    ],
    "mistakes": [
      "The returned expression is converted to the declared return type. Do not omit the return value on a reachable path in a non-void function."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "op-address-of": {
    "summary": "The & symbol is overloaded: address-of operator and bitwise AND operator.",
    "syntax": "&x          /* unary: address-of */\na & b       /* binary: bitwise AND */",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int x = 10;\n    int *p = &x;\n    printf(\"%d %u\\n\", *p, 6u & 3u);\n    return 0;\n}",
    "output": "10 2",
    "explanation": [
      "Unary & asks for an object’s address. Binary & intersects the set bits in two integers.",
      "The operators have different meanings; & is not the Boolean short-circuit operator &&."
    ],
    "mistakes": [
      "The operators have different meanings; & is not the Boolean short-circuit operator &&."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "op-arrow": {
    "summary": "The -> operator accesses a member of a structure through a pointer (structure pointer arrow operator).",
    "syntax": "pointer->member  /* equivalent to (*pointer).member */",
    "code": "#include <stdio.h>\n\nint main(void) {\n    struct Point { int x; int y; } point = {3, 4};\n    struct Point *p = &point;\n    p->x = 9;\n    printf(\"%d %d\\n\", point.x, (*p).x);\n    return 0;\n}",
    "output": "9 9",
    "explanation": [
      "The arrow combines dereferencing and selecting a member. Both expressions access point.x in this example.",
      "Using p.member on a pointer or dereferencing an invalid pointer is incorrect."
    ],
    "mistakes": [
      "Using p.member on a pointer or dereferencing an invalid pointer is incorrect."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "op-dot": {
    "summary": "The . (dot) operator accesses a member of a structure or union directly.",
    "syntax": "object.member",
    "code": "#include <stdio.h>\n\nint main(void) {\n    struct Point { int x; int y; } p = {3, 4};\n    printf(\"%d\\n\", p.x + p.y);\n    return 0;\n}",
    "output": "7",
    "explanation": [
      "The dot selects a named member on a structure or union object.",
      "Use -> instead when the expression is a pointer to that object."
    ],
    "mistakes": [
      "Use -> instead when the expression is a pointer to that object."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "op-sizeof": {
    "summary": "sizeof returns the size of an object or type in C bytes. For a variable-length array, the result can be determined at runtime.",
    "syntax": "sizeof expression\nsizeof(type)",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int a[4] = {1, 2, 3, 4};\n    printf(\"%zu %zu\\n\", sizeof(char), sizeof a / sizeof a[0]);\n    return 0;\n}",
    "output": "1 4",
    "explanation": [
      "sizeof reports an object or type size in C bytes and returns size_t. Divide the array size by the element size to count elements in its declaring scope.",
      "sizeof usually does not evaluate its operand, but variable-length arrays can require evaluation. The array count idiom does not work on a pointer."
    ],
    "mistakes": [
      "sizeof usually does not evaluate its operand, but variable-length arrays can require evaluation. The array count idiom does not work on a pointer."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "func-malloc": {
    "summary": "malloc() allocates a block of memory on the heap. Defined in <stdlib.h>. Returns void*.",
    "syntax": "int *a = malloc(n * sizeof *a);",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    size_t n = 4;\n    int *a = malloc(n * sizeof *a);\n    if (a == NULL) return 1;\n    for (size_t i = 0; i < n; i++) a[i] = (int)(i + 1);\n    printf(\"%d %d\\n\", a[0], a[3]);\n    \n    free(a);\n    a = NULL;\n    return 0;\n}",
    "output": "1 4",
    "explanation": [
      "Allocate enough bytes for all elements and write values before reading them.",
      "Dynamic memory belongs to the program until it is freed or the process ends."
    ],
    "mistakes": [
      "Dereferencing an allocation result before checking for NULL.",
      "Using memory after free or losing the only pointer to allocated storage."
    ],
    "best": [
      "Use sizeof *ptr to keep allocation size tied to the pointer type.",
      "Pair every successful allocation with a clear ownership/free plan."
    ],
    "practice": [
      "Write a small program that demonstrates malloc().",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does malloc() solve in C?",
      "What is one common mistake involving malloc()?"
    ]
  },
  "func-calloc": {
    "summary": "calloc() allocates memory for an array of elements, initializing all bytes to zero. Defined in <stdlib.h>.",
    "syntax": "calloc(count, element_size)\nmalloc(count * element_size)",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int *a = calloc(3, sizeof *a);\n    int *b = malloc(3 * sizeof *b);\n    if (!a || !b) { free(a); free(b); return 1; }\n    b[0] = 7;\n    printf(\"%d %d\\n\", a[0], b[0]);\n    free(a); free(b);\n    return 0;\n}",
    "output": "0 7",
    "explanation": [
      "calloc zeroes all bytes. malloc does not initialize the block; b[0] is written before reading it.",
      "Check for allocation failure, do not read indeterminate data, and guard the size multiplication for dynamic counts."
    ],
    "mistakes": [
      "Check for allocation failure, do not read indeterminate data, and guard the size multiplication for dynamic counts."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "func-realloc": {
    "summary": "realloc() resizes a previously allocated heap block. Defined in <stdlib.h>.",
    "syntax": "tmp = realloc(ptr, new_size);",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int *a = malloc(sizeof *a);\n    if (!a) return 1;\n    a[0] = 7;\n    int *next = realloc(a, 2 * sizeof *a);\n    if (!next) { free(a); return 1; }\n    a = next; a[1] = 9;\n    printf(\"%d %d\\n\", a[0], a[1]);\n    free(a);\n    return 0;\n}",
    "output": "7 9",
    "explanation": [
      "realloc preserves the old elements that fit and may move the allocation. The new slot must be initialized.",
      "For a nonzero new size, keep the original pointer until the call succeeds; do not rely on old aliases after success."
    ],
    "mistakes": [
      "For a nonzero new size, keep the original pointer until the call succeeds; do not rely on old aliases after success."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "func-free": {
    "summary": "free() deallocates a previously allocated heap block. Defined in <stdlib.h>.",
    "syntax": "free(owned_pointer);\nowned_pointer = NULL;",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int *a = malloc(sizeof *a);\n    if (!a) return 1;\n    *a = 7;\n    printf(\"saved %d\\n\", *a);\n    free(a);\n    a = NULL;\n    free(a); /* No effect for a null pointer. */\n    return 0;\n}",
    "output": "saved 7",
    "explanation": [
      "The allocated object has one owner. The first free ends its lifetime; resetting this variable to NULL makes the second call harmless.",
      "Do not lose the last owning pointer or free a block twice. Other pointers to the freed block do not automatically become NULL."
    ],
    "mistakes": [
      "Do not lose the last owning pointer or free a block twice. Other pointers to the freed block do not automatically become NULL."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "func-strlen": {
    "summary": "strlen() returns the length of a null-terminated string (not including the null terminator). Defined in <string.h>.",
    "syntax": "size_t strlen(const char *s);",
    "code": "#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    const char s[] = \"C language\";\n    printf(\"%zu\\n\", strlen(s));\n    return 0;\n}",
    "output": "10",
    "explanation": [
      "This example introduces strlen() in a small, compilable C program.",
      "Focus on what the construct does, what type of value it works with, and what can go wrong at runtime or compile time."
    ],
    "mistakes": [
      "Using strlen() without understanding its type, lifetime, or valid inputs.",
      "Ignoring compiler warnings related to this construct."
    ],
    "best": [
      "Keep uses of strlen() small and explicit while learning.",
      "Compile with warnings enabled and test edge cases."
    ],
    "practice": [
      "Write a small program that demonstrates strlen().",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does strlen() solve in C?",
      "What is one common mistake involving strlen()?"
    ]
  },
  "func-strcmp": {
    "summary": "strcmp() compares two null-terminated strings lexicographically. Defined in <string.h>.",
    "syntax": "int strcmp(const char *s1, const char *s2);",
    "code": "#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    printf(\"%d\\n\", strcmp(\"cat\", \"cat\"));\n    printf(\"%d\\n\", strcmp(\"cat\", \"dog\") < 0);\n    return 0;\n}",
    "output": "0\n1",
    "explanation": [
      "This example introduces strcmp() in a small, compilable C program.",
      "Focus on what the construct does, what type of value it works with, and what can go wrong at runtime or compile time."
    ],
    "mistakes": [
      "Using strcmp() without understanding its type, lifetime, or valid inputs.",
      "Ignoring compiler warnings related to this construct."
    ],
    "best": [
      "Keep uses of strcmp() small and explicit while learning.",
      "Compile with warnings enabled and test edge cases."
    ],
    "practice": [
      "Write a small program that demonstrates strcmp().",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does strcmp() solve in C?",
      "What is one common mistake involving strcmp()?"
    ]
  },
  "func-strcpy": {
    "summary": "strcpy() copies a null-terminated string from source to destination. Defined in <string.h>.",
    "syntax": "char *strcpy(char *dest, const char *src);",
    "code": "#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char dest[20];\n    strcpy(dest, \"hello\");\n    printf(\"%s\\n\", dest);\n    return 0;\n}",
    "output": "hello",
    "explanation": [
      "This example introduces strcpy() in a small, compilable C program.",
      "Focus on what the construct does, what type of value it works with, and what can go wrong at runtime or compile time."
    ],
    "mistakes": [
      "Using strcpy() without understanding its type, lifetime, or valid inputs.",
      "Ignoring compiler warnings related to this construct."
    ],
    "best": [
      "Keep uses of strcpy() small and explicit while learning.",
      "Compile with warnings enabled and test edge cases."
    ],
    "practice": [
      "Write a small program that demonstrates strcpy().",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does strcpy() solve in C?",
      "What is one common mistake involving strcpy()?"
    ]
  },
  "func-fopen": {
    "summary": "fopen() opens a file and returns a FILE pointer. Defined in <stdio.h>.",
    "syntax": "FILE *fopen(const char *restrict filename, const char *restrict mode);",
    "code": "#include <stdio.h>\n\nint main(void) {\n    FILE *fp = fopen(\"data.txt\", \"w\");\n    if (fp == NULL) {\n        perror(\"data.txt\");\n        return 1;\n    }\n\n    int wrote = fprintf(fp, \"C file handling\\n\");\n    if (fclose(fp) == EOF || wrote < 0) return 1;\n\n    fp = fopen(\"data.txt\", \"r\");\n    if (fp == NULL) return 1;\n\n    char line[80];\n    int read_ok = fgets(line, sizeof line, fp) != NULL;\n    if (fclose(fp) == EOF || !read_ok) return 1;\n    printf(\"%s\", line);\n    return 0;\n}",
    "output": "C file handling",
    "explanation": [
      "fopen returns a FILE * stream or NULL on failure.",
      "Always close streams you successfully open. Check input/output return values when correctness matters."
    ],
    "mistakes": [
      "Using a FILE * after fopen returned NULL.",
      "Using while (!feof(fp)) instead of testing the read operation itself."
    ],
    "best": [
      "Check fopen and I/O return values.",
      "Choose text/binary modes intentionally and close files on every exit path."
    ],
    "practice": [
      "Write a small program that demonstrates fopen().",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does fopen() solve in C?",
      "What is one common mistake involving fopen()?"
    ]
  },
  "func-fclose": {
    "summary": "fclose() closes an open file stream. Defined in <stdio.h>.",
    "syntax": "int fclose(FILE *stream);",
    "code": "#include <stdio.h>\n\nint main(void) {\n    FILE *fp = fopen(\"data.txt\", \"w\");\n    if (fp == NULL) {\n        perror(\"data.txt\");\n        return 1;\n    }\n\n    int wrote = fprintf(fp, \"C file handling\\n\");\n    if (fclose(fp) == EOF || wrote < 0) return 1;\n\n    fp = fopen(\"data.txt\", \"r\");\n    if (fp == NULL) return 1;\n\n    char line[80];\n    int read_ok = fgets(line, sizeof line, fp) != NULL;\n    if (fclose(fp) == EOF || !read_ok) return 1;\n    printf(\"%s\", line);\n    return 0;\n}",
    "output": "C file handling",
    "explanation": [
      "fopen returns a FILE * stream or NULL on failure.",
      "Always close streams you successfully open. Check input/output return values when correctness matters."
    ],
    "mistakes": [
      "Using a FILE * after fopen returned NULL.",
      "Using while (!feof(fp)) instead of testing the read operation itself."
    ],
    "best": [
      "Check fopen and I/O return values.",
      "Choose text/binary modes intentionally and close files on every exit path."
    ],
    "practice": [
      "Write a small program that demonstrates fclose().",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does fclose() solve in C?",
      "What is one common mistake involving fclose()?"
    ]
  },
  "func-fprintf": {
    "summary": "fprintf() writes formatted output to a file stream. Defined in <stdio.h>.",
    "syntax": "fprintf(stream, \"%s %d\\n\", name, mark);\nfscanf(stream, \"%19s %d\", name, &mark);",
    "code": "#include <stdio.h>\nint main(void) {\n    FILE *f = tmpfile();\n    if (f == NULL) return 1;\n    int wrote = fprintf(f, \"%s %d\\n\", \"Piyush\", 95);\n    if (wrote < 0 || fseek(f, 0, SEEK_SET) != 0) { fclose(f); return 1; }\n    char name[20];\n    int mark;\n    int fields = fscanf(f, \"%19s %d\", name, &mark);\n    int close_result = fclose(f);\n    if (fields != 2 || close_result == EOF) return 1;\n    printf(\"%s %d\\n\", name, mark);\n    return 0;\n}",
    "output": "Piyush 95",
    "explanation": [
      "The example writes one text record into a temporary stream, repositions to the start, and reads exactly two fields.",
      "Check fprintf, fseek, fscanf and fclose. %19s leaves a byte for the terminator; space-containing names require line-based parsing."
    ],
    "mistakes": [
      "Check fprintf, fseek, fscanf and fclose. %19s leaves a byte for the terminator; space-containing names require line-based parsing."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "func-fscanf": {
    "summary": "fscanf() reads formatted input from a file stream. Defined in <stdio.h>.",
    "syntax": "fprintf(stream, \"%s %d\\n\", name, mark);\nfscanf(stream, \"%19s %d\", name, &mark);",
    "code": "#include <stdio.h>\nint main(void) {\n    FILE *f = tmpfile();\n    if (f == NULL) return 1;\n    int wrote = fprintf(f, \"%s %d\\n\", \"Piyush\", 95);\n    if (wrote < 0 || fseek(f, 0, SEEK_SET) != 0) { fclose(f); return 1; }\n    char name[20];\n    int mark;\n    int fields = fscanf(f, \"%19s %d\", name, &mark);\n    int close_result = fclose(f);\n    if (fields != 2 || close_result == EOF) return 1;\n    printf(\"%s %d\\n\", name, mark);\n    return 0;\n}",
    "output": "Piyush 95",
    "explanation": [
      "The example writes one text record into a temporary stream, repositions to the start, and reads exactly two fields.",
      "Check fprintf, fseek, fscanf and fclose. %19s leaves a byte for the terminator; space-containing names require line-based parsing."
    ],
    "mistakes": [
      "Check fprintf, fseek, fscanf and fclose. %19s leaves a byte for the terminator; space-containing names require line-based parsing."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "header-stdio": {
    "summary": "stdio.h - Standard Input/Output header with printf, scanf, file I/O, and stdin/stdout/stderr.",
    "syntax": "#include <stdio.h>",
    "code": "#include <stdio.h>\n\nint main(void) {\n    puts(\"hello\");\n    return 0;\n}",
    "output": "hello",
    "explanation": [
      "puts sends a string plus a newline to standard output.",
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "mistakes": [
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "header-stdlib": {
    "summary": "stdlib.h - Standard library with malloc, calloc, realloc, free, exit, atoi, rand, srand, qsort, bsearch.",
    "syntax": "#include <stdlib.h>",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    printf(\"%d\\n\", abs(-9));\n    return 0;\n}",
    "output": "9",
    "explanation": [
      "abs returns the magnitude of a representable int.",
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "mistakes": [
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "header-string": {
    "summary": "string.h - String handling functions: strlen, strcmp, strcpy, strcat, strchr, strstr, memcpy, memset.",
    "syntax": "#include <string.h>",
    "code": "#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    printf(\"%zu\\n\", strlen(\"code\"));\n    return 0;\n}",
    "output": "4",
    "explanation": [
      "strlen counts bytes before the zero terminator.",
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "mistakes": [
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "header-ctype": {
    "summary": "ctype.h - Character classification and conversion: isalpha, isdigit, isspace, toupper, tolower, isalnum.",
    "syntax": "#include <ctype.h>",
    "code": "#include <stdio.h>\n#include <ctype.h>\n\nint main(void) {\n    printf(\"%d\\n\", isdigit((unsigned char)'7') != 0);\n    return 0;\n}",
    "output": "1",
    "explanation": [
      "isdigit returns nonzero for digits; normalize the result to 0 or 1.",
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "mistakes": [
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "header-math": {
    "summary": "math.h - Mathematical functions: sqrt, pow, sin, cos, tan, floor, ceil, fabs, log, exp.",
    "syntax": "#include <math.h>",
    "code": "#include <stdio.h>\n#include <math.h>\n\nint main(void) {\n    volatile double x = 16.0;\n    printf(\"%.0f\\n\", sqrt(x));\n    return 0;\n}",
    "output": "4",
    "explanation": [
      "sqrt returns the square root; some toolchains require linking with -lm.",
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "mistakes": [
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "header-stdint": {
    "summary": "stdint.h - Fixed-width integer types: int8_t, int16_t, int32_t, int64_t, uint8_t, etc.",
    "syntax": "#include <stdint.h>",
    "code": "#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    uint_least32_t n = 123;\n    printf(\"%d\\n\", n == 123u);\n    return 0;\n}",
    "output": "1",
    "explanation": [
      "uint_least32_t is an unsigned integer type with at least 32 value bits.",
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "mistakes": [
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "header-stdbool": {
    "summary": "stdbool.h - Boolean type support: bool, true, false macros (C99).",
    "syntax": "#include <stdbool.h>",
    "code": "#include <stdio.h>\n#include <stdbool.h>\n\nint main(void) {\n    bool ready = true;\n    puts(ready ? \"ready\" : \"wait\");\n    return 0;\n}",
    "output": "ready",
    "explanation": [
      "In C11 stdbool.h defines bool, true and false for Boolean expressions.",
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "mistakes": [
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "header-stddef": {
    "summary": "stddef.h - Standard definitions: ptrdiff_t, size_t, NULL, offsetof.",
    "syntax": "#include <stddef.h>",
    "code": "#include <stdio.h>\n#include <stddef.h>\n\nint main(void) {\n    int v[3] = {0};\n    ptrdiff_t gap = &v[2] - &v[0];\n    printf(\"%td\\n\", gap);\n    return 0;\n}",
    "output": "2",
    "explanation": [
      "ptrdiff_t is the signed type of a valid pointer difference.",
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "mistakes": [
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "header-time": {
    "summary": "time.h - Time manipulation: time, clock, difftime, mktime, strftime, localtime, gmtime, time_t, struct tm.",
    "syntax": "#include <time.h>",
    "code": "#include <stdio.h>\n#include <time.h>\n\nint main(void) {\n    printf(\"%.0f\\n\", difftime((time_t)9, (time_t)4));\n    return 0;\n}",
    "output": "5",
    "explanation": [
      "difftime gives the difference between two calendar times as double. This result assumes the ordinary seconds-based time_t representation used by this demonstration.",
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "mistakes": [
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "header-errno": {
    "summary": "errno.h - Error reporting: errno variable, perror, strerror, error codes (EDOM, ERANGE, EILSEQ).",
    "syntax": "#include <errno.h>",
    "code": "#include <stdio.h>\n#include <errno.h>\n#include <stdlib.h>\n\nint main(void) {\n    errno = 0;\n    char *end;\n    long n = strtol(\"9999999999999999999999999999999999999999999999999\", &end, 10);\n    (void)n;\n    puts(errno == ERANGE && *end == '\\0' ? \"out of range\" : \"check range\");\n    return 0;\n}",
    "output": "out of range",
    "explanation": [
      "Clear errno before calling strtol and inspect the result and end pointer. The example overflows ordinary long representations.",
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "mistakes": [
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "header-assert": {
    "summary": "assert.h - Debug assertions: assert macro to test assumptions during development.",
    "syntax": "#include <assert.h>",
    "code": "#include <stdio.h>\n#include <assert.h>\n\nint main(void) {\n    int n = 2 + 3;\n    assert(n == 5);\n    printf(\"%d\\n\", n);\n    return 0;\n}",
    "output": "5",
    "explanation": [
      "assert aborts if its expression is false when enabled; defining NDEBUG disables the test.",
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "mistakes": [
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "header-limits": {
    "summary": "limits.h - Integral type limits: CHAR_BIT, INT_MIN, INT_MAX, LONG_MIN, LONG_MAX, etc.",
    "syntax": "#include <limits.h>",
    "code": "#include <stdio.h>\n#include <limits.h>\n\nint main(void) {\n    printf(\"%d\\n\", CHAR_BIT >= 8);\n    return 0;\n}",
    "output": "1",
    "explanation": [
      "CHAR_BIT gives bits in one C byte; it must be at least 8.",
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "mistakes": [
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "header-float": {
    "summary": "float.h - Floating-point limits: FLT_MIN, FLT_MAX, DBL_DIG, DBL_EPSILON, etc.",
    "syntax": "#include <float.h>",
    "code": "#include <stdio.h>\n#include <float.h>\n\nint main(void) {\n    printf(\"%d\\n\", DBL_DIG >= 10);\n    return 0;\n}",
    "output": "1",
    "explanation": [
      "DBL_DIG is the decimal precision guarantee for double and is at least 10.",
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "mistakes": [
      "Include the right header for declarations and macros. Do not assume identical type ranges or runtime behavior on every system."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "ds-linked-list": {
    "summary": "A linked list is a linear collection of nodes where each node points to the next, enabling dynamic insertion/deletion.",
    "syntax": "struct Node { int value; struct Node *next; };",
    "code": "#include <stdio.h>\nstruct Node { int value; struct Node *next; };\nint main(void) {\n    struct Node second = {20, NULL};\n    struct Node first = {10, &second};\n    for (struct Node *p = &first; p; p = p->next)\n        printf(\"%d\\n\", p->value);\n    return 0;\n}",
    "output": "10\n20",
    "explanation": [
      "Each node stores a value plus the address of the next node. Start at the head, and follow next until NULL.",
      "Traversing takes O(n); never follow an uninitialized link. These two nodes are local, so do not return their addresses."
    ],
    "mistakes": [
      "Traversing takes O(n); never follow an uninitialized link. These two nodes are local, so do not return their addresses."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Insert a third node after first and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "ds-stack": {
    "summary": "A stack is a LIFO (last-in first-out) data structure with push and pop operations.",
    "syntax": "push: stack[n++] = value;\npop:  value = stack[--n];",
    "code": "#include <stdio.h>\n\nint main(void) {\n    enum { CAP = 3 };\n    int stack[CAP];\n    size_t n = 0;\n    if (n < CAP) stack[n++] = 10;\n    if (n < CAP) stack[n++] = 20;\n    if (n) printf(\"pop %d\\n\", stack[--n]);\n    if (n) printf(\"peek %d\\n\", stack[n-1]);\n    return 0;\n}",
    "output": "pop 20\npeek 10",
    "explanation": [
      "A stack removes the most recently pushed item first (LIFO). Here n is the number of items, not the last index.",
      "Check capacity before each push, and check n > 0 before reading or popping."
    ],
    "mistakes": [
      "Check capacity before each push, and check n > 0 before reading or popping."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "ds-queue": {
    "summary": "A queue is a FIFO (first-in first-out) data structure with enqueue and dequeue operations.",
    "syntax": "tail = (front + count) % capacity;\nfront = (front + 1) % capacity;",
    "code": "#include <stdio.h>\n\nint main(void) {\n    enum { CAP = 3 };\n    int q[CAP] = {0};\n    size_t front = 0, count = 0;\n    q[(front + count++) % CAP] = 10;\n    q[(front + count++) % CAP] = 20;\n    while (count > 0) {\n        printf(\"%d\\n\", q[front]);\n        front = (front + 1) % CAP;\n        --count;\n    }\n    return 0;\n}",
    "output": "10\n20",
    "explanation": [
      "A queue removes the oldest item first (FIFO). The modulo wraps indices around the fixed-size array.",
      "The example enqueues two items into three slots. A reusable enqueue must check count < capacity first."
    ],
    "mistakes": [
      "The example enqueues two items into three slots. A reusable enqueue must check count < capacity first."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "ds-binary-tree": {
    "summary": "A binary tree is a hierarchical structure where each node has at most two children (left and right).",
    "syntax": "struct Node { int value; const struct Node *left, *right; };",
    "code": "#include <stdio.h>\nstruct Node { int value; const struct Node *left, *right; };\nstatic void inorder(const struct Node *p) {\n    if (!p) return;\n    inorder(p->left);\n    printf(\"%d\\n\", p->value);\n    inorder(p->right);\n}\nint main(void) {\n    const struct Node low = {3, NULL, NULL}, high = {9, NULL, NULL};\n    const struct Node root = {6, &low, &high};\n    inorder(&root);\n    return 0;\n}",
    "output": "3\n6\n9",
    "explanation": [
      "In-order traversal visits left subtree, root, then right subtree. The tree shown is also a binary search tree: keys on the left are smaller and keys on the right are larger.",
      "A general binary tree need not follow any ordering; sorted in-order output relies on the BST invariant. A null node is the base case."
    ],
    "mistakes": [
      "A general binary tree need not follow any ordering; sorted in-order output relies on the BST invariant. A null node is the base case."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change the left node to 12. What prints, and is the tree still a BST?",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "ds-bst": {
    "summary": "A BST is a binary tree where left subtree values are less than the node and right subtree values are greater.",
    "syntax": "struct Node { int value; const struct Node *left, *right; };",
    "code": "#include <stdio.h>\nstruct Node { int value; const struct Node *left, *right; };\nstatic void inorder(const struct Node *p) {\n    if (!p) return;\n    inorder(p->left);\n    printf(\"%d\\n\", p->value);\n    inorder(p->right);\n}\nint main(void) {\n    const struct Node low = {3, NULL, NULL}, high = {9, NULL, NULL};\n    const struct Node root = {6, &low, &high};\n    inorder(&root);\n    return 0;\n}",
    "output": "3\n6\n9",
    "explanation": [
      "In-order traversal visits left subtree, root, then right subtree. The tree shown is also a binary search tree: keys on the left are smaller and keys on the right are larger.",
      "A general binary tree need not follow any ordering; sorted in-order output relies on the BST invariant. A null node is the base case."
    ],
    "mistakes": [
      "A general binary tree need not follow any ordering; sorted in-order output relies on the BST invariant. A null node is the base case."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change the left node to 12. What prints, and is the tree still a BST?",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "algo-binary-search": {
    "summary": "Binary search finds a target in a sorted array by repeatedly halving the search interval. O(log n).",
    "syntax": "mid = lo + (hi - lo) / 2;",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int a[] = {1, 2, 4, 5, 8};\n    int lo = 0, hi = 4, target = 5, found = -1;\n    while (lo <= hi) {\n        int mid = lo + (hi - lo) / 2;\n        if (a[mid] == target) { found = mid; break; }\n        if (a[mid] < target) lo = mid + 1;\n        else hi = mid - 1;\n    }\n    printf(\"index = %d\\n\", found);\n    return 0;\n}",
    "output": "index = 3",
    "explanation": [
      "Start with a sorted array. After comparing the middle, keep only the half that could still contain the target. Each step shrinks the interval; runtime is O(log n).",
      "If no match exists, lo eventually exceeds hi. On unsorted input the half-discarding rule is invalid."
    ],
    "mistakes": [
      "If no match exists, lo eventually exceeds hi. On unsorted input the half-discarding rule is invalid."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Trace lo, mid and hi when searching for 3.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "algo-bubble-sort": {
    "summary": "Bubble sort repeatedly swaps adjacent elements if they are in the wrong order. O(n^2).",
    "syntax": "/* bubble sort: define input, invariant, termination, and complexity */",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int a[] = {5, 1, 4, 2, 8};\n    int n = (int)(sizeof a / sizeof a[0]);\n\n    for (int i = 0; i < n - 1; i++)\n        for (int j = 0; j < n - 1 - i; j++)\n            if (a[j] > a[j + 1]) {\n                int tmp = a[j]; a[j] = a[j + 1]; a[j + 1] = tmp;\n            }\n\n    for (int i = 0; i < n; i++) printf(\"%d \", a[i]);\n    printf(\"\\n\");\n    return 0;\n}",
    "output": "1 2 4 5 8",
    "explanation": [
      "Each pass compares and swaps adjacent out-of-order items. After the first pass with 5,1,4,2,8, the final 8 is fixed.",
      "Correctness and complexity both matter: know the operation count and required memory."
    ],
    "mistakes": [
      "Off-by-one loop bounds.",
      "Using an algorithm whose preconditions are not satisfied, such as binary search on unsorted data."
    ],
    "best": [
      "State preconditions and complexity.",
      "Test empty, one-element, duplicate, and already-sorted cases where applicable."
    ],
    "practice": [
      "Write a small program that demonstrates bubble sort.",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does bubble sort solve in C?",
      "What is one common mistake involving bubble sort?"
    ]
  },
  "algo-quick-sort": {
    "summary": "Quick sort is a divide-and-conquer sorting algorithm using a pivot. Average O(n log n).",
    "syntax": "partition around a pivot;\nquick(left); quick(right);",
    "code": "#include <stdio.h>\nstatic void quick(int *a, int lo, int hi) {\n    if (lo >= hi) return;\n    int pivot = a[hi], cut = lo;\n    for (int j = lo; j < hi; ++j) {\n        if (a[j] <= pivot) {\n            int t = a[j]; a[j] = a[cut]; a[cut++] = t;\n        }\n    }\n    int t = a[hi]; a[hi] = a[cut]; a[cut] = t;\n    quick(a, lo, cut - 1);\n    quick(a, cut + 1, hi);\n}\nint main(void) {\n    int a[] = {5,1,4,2,8};\n    quick(a, 0, 4);\n    for (int i=0; i<5; ++i) printf(\"%d%c\", a[i], i==4 ? '\\n' : ' ');\n    return 0;\n}",
    "output": "1 2 4 5 8",
    "explanation": [
      "Partition places the pivot in its final position, with no larger values to the left. Recur on the two smaller parts.",
      "This pivot rule can take O(n²), for example on already sorted input; balanced splits yield O(n log n)."
    ],
    "mistakes": [
      "This pivot rule can take O(n²), for example on already sorted input; balanced splits yield O(n log n)."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "algo-merge-sort": {
    "summary": "Merge sort is a stable divide-and-conquer sort with guaranteed O(n log n).",
    "syntax": "sort both halves, then merge into a temporary array",
    "code": "#include <stdio.h>\nstatic void sort(int *a, int *tmp, int lo, int hi) {\n    if (hi - lo < 2) return;\n    int mid = lo + (hi - lo) / 2;\n    sort(a, tmp, lo, mid);\n    sort(a, tmp, mid, hi);\n    int i = lo, j = mid;\n    for (int k = lo; k < hi; ++k)\n        tmp[k] = j == hi || (i < mid && a[i] <= a[j]) ? a[i++] : a[j++];\n    for (int k = lo; k < hi; ++k) a[k] = tmp[k];\n}\nint main(void) {\n    int a[] = {5,1,4,2,8}, tmp[5];\n    sort(a, tmp, 0, 5);\n    for (int i=0; i<5; ++i) printf(\"%d%c\", a[i], i==4 ? '\\n' : ' ');\n    return 0;\n}",
    "output": "1 2 4 5 8",
    "explanation": [
      "This implementation uses half-open intervals [lo, hi). Merge takes the next smallest value and favors the left on ties, preserving stability.",
      "The temporary array needs space for the input. Time is O(n log n) and auxiliary array space is O(n)."
    ],
    "mistakes": [
      "The temporary array needs space for the input. Time is O(n log n) and auxiliary array space is O(n)."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "algo-dfs": {
    "summary": "DFS (Depth-First Search) traverses a graph/tree by exploring as far as possible along each branch before backtracking.",
    "syntax": "mark current; recursively visit unseen neighbors;",
    "code": "#include <stdio.h>\nenum { N = 4 };\nstatic const int edges[N][N] = {{0,1,1,0},{1,0,0,1},{1,0,0,0},{0,1,0,0}};\nstatic void dfs(int v, int *seen) {\n    seen[v] = 1;\n    printf(\"%d\\n\", v);\n    for (int u = 0; u < N; ++u)\n        if (edges[v][u] && !seen[u]) dfs(u, seen);\n}\nint main(void) {\n    int seen[N] = {0};\n    dfs(0, seen);\n    return 0;\n}",
    "output": "0\n1\n3\n2",
    "explanation": [
      "DFS follows one route as far as possible before backtracking. Here it goes 0 → 1 → 3 before returning to 2.",
      "Mark before recursion or cyclic graphs can revisit nodes forever. This adjacency-matrix implementation can scan O(V²) entries."
    ],
    "mistakes": [
      "Mark before recursion or cyclic graphs can revisit nodes forever. This adjacency-matrix implementation can scan O(V²) entries."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "algo-bfs": {
    "summary": "BFS (Breadth-First Search) traverses a graph/tree level by level using a queue.",
    "syntax": "enqueue start; repeatedly dequeue and enqueue unseen neighbors;",
    "code": "#include <stdio.h>\n\nint main(void) {\n    enum { N = 4 };\n    int edges[N][N] = {{0,1,1,0},{1,0,0,1},{1,0,0,0},{0,1,0,0}};\n    int q[N], seen[N] = {0}, head = 0, tail = 0;\n    seen[0] = 1; q[tail++] = 0;\n    while (head < tail) {\n        int v = q[head++];\n        printf(\"%d\\n\", v);\n        for (int u = 0; u < N; ++u)\n            if (edges[v][u] && !seen[u]) { seen[u] = 1; q[tail++] = u; }\n    }\n    return 0;\n}",
    "output": "0\n1\n2\n3",
    "explanation": [
      "The queue processes vertices by distance from start in an unweighted graph. Mark vertices as soon as they are enqueued.",
      "Marking too late can enqueue the same vertex multiple times. This matrix version scans O(V²) entries in a connected graph."
    ],
    "mistakes": [
      "Marking too late can enqueue the same vertex multiple times. This matrix version scans O(V²) entries in a connected graph."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "algo-recursion": {
    "summary": "Recursion is when a function calls itself to solve a smaller instance of the same problem.",
    "syntax": "return_type function(parameters) {\n    if (base_case) return base_value;\n    return function(smaller_problem);\n}",
    "code": "#include <stdio.h>\n\nint factorial(int n) {\n    if (n <= 1) return 1;\n    return n * factorial(n - 1);\n}\n\nint main(void) {\n    printf(\"%d\\n\", factorial(5));\n    return 0;\n}",
    "output": "120",
    "explanation": [
      "Every recursive solution needs a base case that stops further calls.",
      "Each call has its own stack frame; deep or non-terminating recursion can overflow the stack."
    ],
    "mistakes": [
      "Missing or unreachable base case.",
      "Recursing without making the problem smaller."
    ],
    "best": [
      "State the base case first.",
      "Prefer iteration when it is simpler and avoids unnecessary stack depth."
    ],
    "practice": [
      "Write a small program that demonstrates recursion.",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does recursion solve in C?",
      "What is one common mistake involving recursion?"
    ]
  },
  "algo-factorial": {
    "summary": "Factorial computed recursively: n! = n * (n-1)! with base case 0! = 1.",
    "syntax": "return_type function(parameters) {\n    if (base_case) return base_value;\n    return function(smaller_problem);\n}",
    "code": "#include <stdio.h>\n\nint factorial(int n) {\n    if (n <= 1) return 1;\n    return n * factorial(n - 1);\n}\n\nint main(void) {\n    printf(\"%d\\n\", factorial(5));\n    return 0;\n}",
    "output": "120",
    "explanation": [
      "Every recursive solution needs a base case that stops further calls.",
      "Each call has its own stack frame; deep or non-terminating recursion can overflow the stack."
    ],
    "mistakes": [
      "Missing or unreachable base case.",
      "Recursing without making the problem smaller."
    ],
    "best": [
      "State the base case first.",
      "Prefer iteration when it is simpler and avoids unnecessary stack depth."
    ],
    "practice": [
      "Write a small program that demonstrates factorial using recursion.",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does factorial using recursion solve in C?",
      "What is one common mistake involving factorial using recursion?"
    ]
  },
  "ptr-pointer": {
    "summary": "A pointer is a variable that stores the memory address of another variable.",
    "syntax": "type *pointer;\nint x = 10;\nint *p = &x;",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int x = 10;\n    int *p = &x;\n\n    printf(\"x = %d\\n\", x);\n    printf(\"*p = %d\\n\", *p);\n\n    *p = 25;\n    printf(\"after *p = 25, x = %d\\n\", x);\n    return 0;\n}",
    "output": "x = 10\n*p = 10\nafter *p = 25, x = 25",
    "explanation": [
      "Picture p → x. &x produces the address of x, and p stores that address; x still contains its own integer value.",
      "*p dereferences the pointer and accesses the int stored at that address. Writing through *p changes x."
    ],
    "mistakes": [
      "Dereferencing an uninitialized or NULL pointer.",
      "Keeping a pointer to an object after that object's lifetime has ended."
    ],
    "best": [
      "Initialize pointers immediately or set them to NULL.",
      "Check allocation results before dereferencing and respect object lifetimes."
    ],
    "practice": [
      "Use a pointer to swap two integers in a function.",
      "Traverse an integer array using pointer arithmetic."
    ],
    "viva": [
      "What is the difference between p and *p?",
      "What do & and * mean in pointer expressions?"
    ]
  },
  "ptr-pointer-to-pointer": {
    "summary": "A pointer to pointer (int **) stores the address of another pointer. Also called double pointer.",
    "syntax": "type **pp;\nint *p = &x;\nint **pp = &p;",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int x = 7;\n    int *p = &x;\n    int **pp = &p;\n\n    printf(\"%d %d %d\\n\", x, *p, **pp);\n    **pp = 42;\n    printf(\"x = %d\\n\", x);\n    return 0;\n}",
    "output": "7 7 7\nx = 42",
    "explanation": [
      "pp stores the address of pointer p.",
      "*pp is p, while **pp reaches the original int x."
    ],
    "mistakes": [
      "Confusing the number of * operators required to reach the final object.",
      "Passing int * where a function expects int **."
    ],
    "best": [
      "Draw each pointer level when learning double pointers.",
      "Use double pointers when a function must modify a caller's pointer."
    ],
    "practice": [
      "Write a function that receives int ** and changes the caller's pointer.",
      "Trace x, p, and pp on paper with addresses."
    ],
    "viva": [
      "Why would a function need a pointer to pointer?",
      "What is the type of *pp when pp is int **?"
    ]
  },
  "ptr-void-pointer": {
    "summary": "A void pointer (void *) is a generic pointer that can point to any data type.",
    "syntax": "void *p;\np = &object;\n/* convert to the correct object pointer type before dereferencing */",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int value = 99;\n    void *raw = &value;\n    int *p = raw;\n\n    printf(\"%d\\n\", *p);\n    return 0;\n}",
    "output": "99",
    "explanation": [
      "void * can hold the address of any object type in C.",
      "A void pointer has no pointed-to object type, so it cannot be dereferenced directly."
    ],
    "mistakes": [
      "Trying to dereference void * directly.",
      "Converting to the wrong pointer type and then dereferencing."
    ],
    "best": [
      "Keep track of the actual object type associated with a void pointer.",
      "Use typed pointers whenever generic storage is not required."
    ],
    "practice": [
      "Store the address of a double in void * and recover it safely.",
      "Explain why malloc returns void *."
    ],
    "viva": [
      "Can void * be dereferenced directly?",
      "Why is void * useful in generic C APIs?"
    ]
  },
  "ptr-function-pointer": {
    "summary": "A function pointer stores the address of a function, enabling callbacks and generic interfaces.",
    "syntax": "return_type (*name)(parameter_types);\nint (*op)(int, int) = add;",
    "code": "#include <stdio.h>\n\nint add(int a, int b) { return a + b; }\nint multiply(int a, int b) { return a * b; }\n\nint main(void) {\n    int (*op)(int, int) = add;\n    printf(\"%d\\n\", op(3, 4));\n\n    op = multiply;\n    printf(\"%d\\n\", op(3, 4));\n    return 0;\n}",
    "output": "7\n12",
    "explanation": [
      "A function pointer stores the address of a compatible function and can call it indirectly.",
      "The pointer's return type and parameter types must be compatible with the functions assigned to it."
    ],
    "mistakes": [
      "Declaring the pointer with the wrong parentheses or incompatible function type.",
      "Calling through an uninitialized function pointer."
    ],
    "best": [
      "Use typedef when a complex function-pointer type is repeated.",
      "Keep callback signatures explicit and documented."
    ],
    "practice": [
      "Write a small program that demonstrates function pointer.",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does function pointer solve in C?",
      "What is one common mistake involving function pointer?"
    ]
  },
  "ptr-null": {
    "summary": "NULL is a macro representing a null pointer constant - a pointer that points to nothing.",
    "syntax": "int *p = NULL;\nif (p != NULL) { /* safe to dereference p */ }",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int value = 12;\n    int *p = NULL;\n\n    if (p == NULL) puts(\"p is not pointing to an int yet\");\n\n    p = &value;\n    if (p != NULL) printf(\"%d\\n\", *p);\n    return 0;\n}",
    "output": "p is not pointing to an int yet\n12",
    "explanation": [
      "NULL is a null pointer constant used to represent 'no valid object/function address'.",
      "Testing a pointer against NULL is valid; dereferencing a null pointer is undefined behavior."
    ],
    "mistakes": [
      "Using NULL without understanding its type, lifetime, or valid inputs.",
      "Ignoring compiler warnings related to this construct."
    ],
    "best": [
      "Keep uses of NULL small and explicit while learning.",
      "Compile with warnings enabled and test edge cases."
    ],
    "practice": [
      "Write a small program that demonstrates NULL.",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does NULL solve in C?",
      "What is one common mistake involving NULL?"
    ]
  },
  "arr-array": {
    "summary": "An array is a collection of elements of the same type stored in contiguous memory locations.",
    "syntax": "type name[size];\ntype name[size] = {value1, value2, ...};",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int marks[5] = {78, 91, 84, 69, 95};\n    int sum = 0;\n\n    for (int i = 0; i < 5; i++) {\n        sum += marks[i];\n        printf(\"marks[%d] = %d\\n\", i, marks[i]);\n    }\n\n    printf(\"Average = %.1f\\n\", sum / 5.0);\n    return 0;\n}",
    "output": "marks[0] = 78\nmarks[1] = 91\nmarks[2] = 84\nmarks[3] = 69\nmarks[4] = 95\nAverage = 83.4",
    "explanation": [
      "The array has four fixed-size, contiguous elements. The last index is 3, not 4.",
      "Valid indexes for five elements are 0 through 4. The loop visits each element exactly once."
    ],
    "mistakes": [
      "Accessing index 5 in a five-element array.",
      "Using an uninitialized index or writing past the array boundary."
    ],
    "best": [
      "Use a named size or derive the element count with sizeof when the array is in the same scope.",
      "Keep loop bounds tied to the actual number of elements."
    ],
    "practice": [
      "Read 10 integers into an array and print the largest value.",
      "Reverse an array in place without creating a second array."
    ],
    "viva": [
      "Why does array indexing begin at zero?",
      "What happens to an array parameter when passed to a function?"
    ]
  },
  "arr-2d-array": {
    "summary": "A 2D array (matrix) is an array of arrays, stored in row-major contiguous memory.",
    "syntax": "type matrix[rows][cols];\nint a[2][3] = {{1,2,3},{4,5,6}};",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int a[2][3] = {{1, 2, 3}, {4, 5, 6}};\n\n    for (int r = 0; r < 2; r++) {\n        for (int c = 0; c < 3; c++) {\n            printf(\"%d \", a[r][c]);\n        }\n        printf(\"\\n\");\n    }\n    return 0;\n}",
    "output": "1 2 3\n4 5 6",
    "explanation": [
      "The declaration int a[2][3] creates two rows of three integers. The inner loop walks across each row: a[1][0] is 4.",
      "The first index selects a row; the second selects a column."
    ],
    "mistakes": [
      "Swapping row and column bounds in nested loops.",
      "Passing a 2D array without specifying the later dimension in the parameter type."
    ],
    "best": [
      "Use named ROWS and COLS values.",
      "Keep nested-loop bounds consistent with the declared dimensions."
    ],
    "practice": [
      "Read and print a 3x3 matrix.",
      "Add two 2x2 matrices and print the result."
    ],
    "viva": [
      "How is a 2D array stored in memory?",
      "Why must the column size usually be known when passing a 2D array?"
    ]
  },
  "arr-string": {
    "summary": "A C string is a null-terminated array of characters ending with \\0.",
    "syntax": "char text[] = \"hello\";  /* includes terminating '\\0' */",
    "code": "#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char word[] = \"Himalaya\";\n    printf(\"%s\\n\", word);\n    printf(\"length = %zu\\n\", strlen(word));\n    return 0;\n}",
    "output": "Himalaya\nlength = 8",
    "explanation": [
      "A C string is a char sequence terminated by the null character '\\0'.",
      "strlen counts characters before the terminator; it does not count '\\0'."
    ],
    "mistakes": [
      "Forgetting space for the terminating null character.",
      "Comparing strings with == instead of strcmp."
    ],
    "best": [
      "Track destination buffer sizes when copying or reading strings.",
      "Prefer bounded input such as fgets for line input."
    ],
    "practice": [
      "Count vowels in a string without using strlen inside the loop condition.",
      "Reverse a string in place."
    ],
    "viva": [
      "What marks the end of a C string?",
      "Why does == not compare string contents?"
    ]
  },
  "struct-struct": {
    "summary": "A structure (struct) groups variables of different types under one name, accessed via . or ->.",
    "syntax": "struct Student {\n    char name[32];\n    int roll;\n    float marks;\n};",
    "code": "#include <stdio.h>\n\nstruct Student {\n    char name[20];\n    int roll;\n    float marks;\n};\n\nint main(void) {\n    struct Student s = {\"Piyush\", 1, 91.5f};\n    printf(\"%s %d %.1f\\n\", s.name, s.roll, s.marks);\n    return 0;\n}",
    "output": "Piyush 1 91.5",
    "explanation": [
      "A structure groups values of different types into one object.",
      "The dot operator selects a member from a structure object."
    ],
    "mistakes": [
      "Using -> on a structure object instead of a structure pointer.",
      "Copying text into a char array without respecting its capacity."
    ],
    "best": [
      "Use meaningful member names and initialize all members.",
      "Use typedef only when it improves readability; understand the underlying struct type."
    ],
    "practice": [
      "Create an array of five Student structures and print the highest marks.",
      "Pass a structure pointer to a function and update one member."
    ],
    "viva": [
      "What is the difference between . and ->?",
      "Can a structure contain another structure?"
    ]
  },
  "kw-union": {
    "summary": "A union stores different data types in the same memory location; only one member active at a time.",
    "syntax": "struct Pair { int number; char letter; };\nunion Cell { int number; char letter; };",
    "code": "#include <stdio.h>\n\nint main(void) {\n    struct Pair { int number; char letter; } pair = {7, 'A'};\n    union Cell { int number; char letter; } cell = {.number = 7};\n    printf(\"%d %c %d\\n\", pair.number, pair.letter, cell.number);\n    cell.letter = 'B';\n    printf(\"%c\\n\", cell.letter);\n    return 0;\n}",
    "output": "7 A 7\nB",
    "explanation": [
      "The structure holds both values simultaneously. The union uses overlapping storage and changes its stored member from number to letter.",
      "Track which union member was written. Do not assume a union holds separate values or use structure size as a portable file format."
    ],
    "mistakes": [
      "Track which union member was written. Do not assume a union holds separate values or use structure size as a portable file format."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "ptr-struct-pointer": {
    "summary": "A pointer to a structure accesses members with the -> operator.",
    "syntax": "struct Student s;\nstruct Student *p = &s;\np->marks = 90.0f;  /* same as (*p).marks */",
    "code": "#include <stdio.h>\n\nstruct Student { int roll; float marks; };\n\nint main(void) {\n    struct Student s = {7, 88.5f};\n    struct Student *p = &s;\n\n    p->marks = 93.0f;\n    printf(\"%d %.1f\\n\", p->roll, p->marks);\n    return 0;\n}",
    "output": "7 93.0",
    "explanation": [
      "The -> operator accesses a structure member through a pointer.",
      "p->member is equivalent to (*p).member, with clearer syntax."
    ],
    "mistakes": [
      "Using pointer to structure without understanding its type, lifetime, or valid inputs.",
      "Ignoring compiler warnings related to this construct."
    ],
    "best": [
      "Keep uses of pointer to structure small and explicit while learning.",
      "Compile with warnings enabled and test edge cases."
    ],
    "practice": [
      "Write a small program that demonstrates pointer to structure.",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does pointer to structure solve in C?",
      "What is one common mistake involving pointer to structure?"
    ]
  },
  "fh-file-handling": {
    "summary": "File handling in C uses FILE* streams and functions like fopen, fclose, fgets, fprintf for reading/writing files.",
    "syntax": "fprintf(stream, \"%s %d\\n\", name, mark);\nfscanf(stream, \"%19s %d\", name, &mark);",
    "code": "#include <stdio.h>\nint main(void) {\n    FILE *f = tmpfile();\n    if (f == NULL) return 1;\n    int wrote = fprintf(f, \"%s %d\\n\", \"Piyush\", 95);\n    if (wrote < 0 || fseek(f, 0, SEEK_SET) != 0) { fclose(f); return 1; }\n    char name[20];\n    int mark;\n    int fields = fscanf(f, \"%19s %d\", name, &mark);\n    int close_result = fclose(f);\n    if (fields != 2 || close_result == EOF) return 1;\n    printf(\"%s %d\\n\", name, mark);\n    return 0;\n}",
    "output": "Piyush 95",
    "explanation": [
      "The example writes one text record into a temporary stream, repositions to the start, and reads exactly two fields.",
      "Check fprintf, fseek, fscanf and fclose. %19s leaves a byte for the terminator; space-containing names require line-based parsing."
    ],
    "mistakes": [
      "Check fprintf, fseek, fscanf and fclose. %19s leaves a byte for the terminator; space-containing names require line-based parsing."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "error-eof": {
    "summary": "EOF is a negative int macro used by input functions to signal that a read did not produce data, including end-of-file and some errors.",
    "syntax": "int ch;\nwhile ((ch = fgetc(stream)) != EOF) { /* use ch */ }",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int ch;\n    size_t count = 0;\n    while ((ch = getchar()) != EOF) ++count;\n    if (ferror(stdin)) return 1;\n    printf(\"bytes = %zu\\n\", count);\n    return 0;\n}",
    "output": "bytes = 3",
    "explanation": [
      "With input ABC and then end-of-input, three bytes are read. EOF is a negative sentinel; fgetc/getchar can also use it to report a read error.",
      "Store the result in int and distinguish feof from ferror. Never use while (!feof(stream)) as the read condition."
    ],
    "mistakes": [
      "Store the result in int and distinguish feof from ferror. Never use while (!feof(stream)) as the read condition."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "memory-heap": {
    "summary": "Stack vs heap: stack is automatic/fast for local variables; heap is dynamic/manual via malloc/free.",
    "syntax": "static int s;  /* static duration */\nint a;         /* automatic in a block */\nmalloc(n);    /* allocated storage */",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    static int total = 1;\n    int local = 2;\n    int *allocated = malloc(sizeof *allocated);\n    if (!allocated) return 1;\n    *allocated = total + local;\n    printf(\"%d\\n\", *allocated);\n    free(allocated);\n    return 0;\n}",
    "output": "3",
    "explanation": [
      "The three objects have static, automatic, and allocated storage durations, respectively.",
      "Stack and heap are common implementation terms, not fixed locations mandated by C. Lifetime, not the printed address, determines safe access."
    ],
    "mistakes": [
      "Stack and heap are common implementation terms, not fixed locations mandated by C. Lifetime, not the printed address, determines safe access."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "memory-layout": {
    "summary": "C program memory layout: text/code segment, data segment, BSS, heap, stack.",
    "syntax": "static int s;  /* static duration */\nint a;         /* automatic in a block */\nmalloc(n);    /* allocated storage */",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    static int total = 1;\n    int local = 2;\n    int *allocated = malloc(sizeof *allocated);\n    if (!allocated) return 1;\n    *allocated = total + local;\n    printf(\"%d\\n\", *allocated);\n    free(allocated);\n    return 0;\n}",
    "output": "3",
    "explanation": [
      "The three objects have static, automatic, and allocated storage durations, respectively.",
      "Stack and heap are common implementation terms, not fixed locations mandated by C. Lifetime, not the printed address, determines safe access."
    ],
    "mistakes": [
      "Stack and heap are common implementation terms, not fixed locations mandated by C. Lifetime, not the printed address, determines safe access."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "error-memory-leak": {
    "summary": "A memory leak occurs when allocated heap memory is never freed, gradually consuming memory.",
    "syntax": "free(owned_pointer);\nowned_pointer = NULL;",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int *a = malloc(sizeof *a);\n    if (!a) return 1;\n    *a = 7;\n    printf(\"saved %d\\n\", *a);\n    free(a);\n    a = NULL;\n    free(a); /* No effect for a null pointer. */\n    return 0;\n}",
    "output": "saved 7",
    "explanation": [
      "The allocated object has one owner. The first free ends its lifetime; resetting this variable to NULL makes the second call harmless.",
      "Do not lose the last owning pointer or free a block twice. Other pointers to the freed block do not automatically become NULL."
    ],
    "mistakes": [
      "Do not lose the last owning pointer or free a block twice. Other pointers to the freed block do not automatically become NULL."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "error-segfault": {
    "summary": "Segmentation fault occurs when a program accesses memory it is not allowed to (NULL dereference, out-of-bounds, use-after-free).",
    "syntax": "if (index < length) use(array[index]);",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int a[] = {10, 20, 30};\n    size_t index = 3;\n    size_t n = sizeof a / sizeof a[0];\n    if (index < n) printf(\"%d\\n\", a[index]);\n    else puts(\"index out of range\");\n    return 0;\n}",
    "output": "index out of range",
    "explanation": [
      "An invalid array access is undefined behavior. It may crash, appear to work, or produce some other result. The example checks bounds before reading.",
      "Do not run an invalid access to learn its “expected output.” A null or dangling pointer is also not safe to dereference."
    ],
    "mistakes": [
      "Do not run an invalid access to learn its “expected output.” A null or dangling pointer is also not safe to dereference."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "error-double-free": {
    "summary": "Double free occurs when free() is called on the same pointer twice, causing undefined behavior.",
    "syntax": "free(owned_pointer);\nowned_pointer = NULL;",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int *a = malloc(sizeof *a);\n    if (!a) return 1;\n    *a = 7;\n    printf(\"saved %d\\n\", *a);\n    free(a);\n    a = NULL;\n    free(a); /* No effect for a null pointer. */\n    return 0;\n}",
    "output": "saved 7",
    "explanation": [
      "The allocated object has one owner. The first free ends its lifetime; resetting this variable to NULL makes the second call harmless.",
      "Do not lose the last owning pointer or free a block twice. Other pointers to the freed block do not automatically become NULL."
    ],
    "mistakes": [
      "Do not lose the last owning pointer or free a block twice. Other pointers to the freed block do not automatically become NULL."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "error-undefined-behavior": {
    "summary": "Undefined behavior (UB) is behavior the C standard does not define - program may crash, produce wrong results, or appear to work.",
    "syntax": "if (index < length) use(array[index]);",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int a[] = {10, 20, 30};\n    size_t index = 3;\n    size_t n = sizeof a / sizeof a[0];\n    if (index < n) printf(\"%d\\n\", a[index]);\n    else puts(\"index out of range\");\n    return 0;\n}",
    "output": "index out of range",
    "explanation": [
      "An invalid array access is undefined behavior. It may crash, appear to work, or produce some other result. The example checks bounds before reading.",
      "Do not run an invalid access to learn its “expected output.” A null or dangling pointer is also not safe to dereference."
    ],
    "mistakes": [
      "Do not run an invalid access to learn its “expected output.” A null or dangling pointer is also not safe to dereference."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "error-debugging": {
    "summary": "Debugging C programs with gdb, valgrind, compiler warnings (-Wall -Wextra), and sanitizers.",
    "syntax": "int total = 0; /* declare before use */",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int total = 0;\n    for (int i = 1; i <= 3; ++i) total += i;\n    printf(\"total = %d\\n\", total);\n    return 0;\n}",
    "output": "total = 6",
    "explanation": [
      "Compile with warnings enabled; then follow i and total in a debugger or on paper: 1, 3, 6.",
      "A name must be declared in the relevant scope. An identifier declared in a for initializer is not visible after the loop."
    ],
    "mistakes": [
      "A name must be declared in the relevant scope. An identifier declared in a for initializer is not visible after the loop."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "error-undeclared": {
    "summary": "The undeclared identifier compiler error means a variable/function is used without being declared first.",
    "syntax": "int total = 0; /* declare before use */",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int total = 0;\n    for (int i = 1; i <= 3; ++i) total += i;\n    printf(\"total = %d\\n\", total);\n    return 0;\n}",
    "output": "total = 6",
    "explanation": [
      "Compile with warnings enabled; then follow i and total in a debugger or on paper: 1, 3, 6.",
      "A name must be declared in the relevant scope. An identifier declared in a for initializer is not visible after the loop."
    ],
    "mistakes": [
      "A name must be declared in the relevant scope. An identifier declared in a for initializer is not visible after the loop."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "error-stack-overflow": {
    "summary": "Stack overflow occurs when the call stack exceeds its limit, usually from deep or infinite recursion.",
    "syntax": "if (!p) return; /* recursive base case */",
    "code": "#include <stdio.h>\nstruct Node { int value; const struct Node *left, *right; };\nstatic void inorder(const struct Node *p) {\n    if (!p) return;\n    inorder(p->left);\n    printf(\"%d\\n\", p->value);\n    inorder(p->right);\n}\nint main(void) {\n    const struct Node low = {3, NULL, NULL}, high = {9, NULL, NULL};\n    const struct Node root = {6, &low, &high};\n    inorder(&root);\n    return 0;\n}",
    "output": "3\n6\n9",
    "explanation": [
      "A recursive routine needs a stopping case and progress toward that case. Here each call visits a child and stops at a null link.",
      "Deep recursion can still exhaust available stack space even when it terminates mathematically. Use an explicit work list when depth may be large."
    ],
    "mistakes": [
      "Deep recursion can still exhaust available stack space even when it terminates mathematically. Use an explicit work list when depth may be large."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "comparison-malloc-calloc": {
    "summary": "Comparison of malloc and calloc: malloc does not initialize, calloc zero-initializes and takes two args.",
    "syntax": "calloc(count, element_size)\nmalloc(count * element_size)",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    int *a = calloc(3, sizeof *a);\n    int *b = malloc(3 * sizeof *b);\n    if (!a || !b) { free(a); free(b); return 1; }\n    b[0] = 7;\n    printf(\"%d %d\\n\", a[0], b[0]);\n    free(a); free(b);\n    return 0;\n}",
    "output": "0 7",
    "explanation": [
      "calloc zeroes all bytes. malloc does not initialize the block; b[0] is written before reading it.",
      "Check for allocation failure, do not read indeterminate data, and guard the size multiplication for dynamic counts."
    ],
    "mistakes": [
      "Check for allocation failure, do not read indeterminate data, and guard the size multiplication for dynamic counts."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "comparison-struct-union": {
    "summary": "Comparison of struct and union: struct members occupy separate memory, union members share memory.",
    "syntax": "struct Pair { int number; char letter; };\nunion Cell { int number; char letter; };",
    "code": "#include <stdio.h>\n\nint main(void) {\n    struct Pair { int number; char letter; } pair = {7, 'A'};\n    union Cell { int number; char letter; } cell = {.number = 7};\n    printf(\"%d %c %d\\n\", pair.number, pair.letter, cell.number);\n    cell.letter = 'B';\n    printf(\"%c\\n\", cell.letter);\n    return 0;\n}",
    "output": "7 A 7\nB",
    "explanation": [
      "The structure holds both values simultaneously. The union uses overlapping storage and changes its stored member from number to letter.",
      "Track which union member was written. Do not assume a union holds separate values or use structure size as a portable file format."
    ],
    "mistakes": [
      "Track which union member was written. Do not assume a union holds separate values or use structure size as a portable file format."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "comparison-array-pointer": {
    "summary": "Comparison of array and pointer: arrays are fixed contiguous blocks; pointers hold addresses and can be reassigned.",
    "syntax": "sizeof array / sizeof array[0]  /* in its declaring scope */\nvoid show(int *p, size_t n);",
    "code": "#include <stdio.h>\nstatic void show(int *p, size_t n) {\n    printf(\"parameter: %s\\n\", sizeof p == sizeof(int *) ? \"pointer\" : \"other\");\n    printf(\"passed count: %zu\\n\", n);\n}\nint main(void) {\n    int a[] = {1, 2, 3, 4};\n    printf(\"array count: %zu\\n\", sizeof a / sizeof a[0]);\n    show(a, sizeof a / sizeof a[0]);\n    return 0;\n}",
    "output": "array count: 4\nparameter: pointer\npassed count: 4",
    "explanation": [
      "The local array contains four ints. The function receives a separate pointer, not the entire array.",
      "Pass the element count explicitly; pointer size cannot tell you the number of elements."
    ],
    "mistakes": [
      "Pass the element count explicitly; pointer size cannot tell you the number of elements."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "comparison-static-extern": {
    "summary": "Comparison of static and extern: static limits linkage/persists; extern declares external definition.",
    "syntax": "extern int shared;\nstatic int visits(void);",
    "code": "#include <stdio.h>\nint shared = 10;\nstatic int visits(void) {\n    static int count;\n    return ++count;\n}\nint main(void) {\n    extern int shared;\n    printf(\"%d %d\\n\", shared, visits());\n    printf(\"%d\\n\", visits());\n    return 0;\n}",
    "output": "10 1\n2",
    "explanation": [
      "The extern declaration refers to the already-defined shared object. The static local retains count across calls.",
      "static on a file-scope function gives internal linkage; static at block scope affects storage duration, not linkage."
    ],
    "mistakes": [
      "static on a file-scope function gives internal linkage; static at block scope affects storage duration, not linkage."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "comparison-char-array-pointer": {
    "summary": "Comparison of char array and char pointer: char array is modifiable storage; char pointer may point to read-only string literal.",
    "syntax": "char a[] = \"hello\";       /* writable array copy */\nconst char *p = \"hello\";  /* pointer to string literal */",
    "code": "#include <stdio.h>\n\nint main(void) {\n    char a[] = \"hello\";\n    const char *p = \"hello\";\n\n    a[0] = 'H';\n    printf(\"%s\\n\", a);\n    printf(\"%s\\n\", p);\n    return 0;\n}",
    "output": "Hello\nhello",
    "explanation": [
      "The array owns writable character storage initialized from the literal.",
      "A pointer can point at a string literal; attempting to modify a string literal has undefined behavior."
    ],
    "mistakes": [
      "Using char array vs char pointer without understanding its type, lifetime, or valid inputs.",
      "Ignoring compiler warnings related to this construct."
    ],
    "best": [
      "Keep uses of char array vs char pointer small and explicit while learning.",
      "Compile with warnings enabled and test edge cases."
    ],
    "practice": [
      "Write a small program that demonstrates char array vs char pointer.",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does char array vs char pointer solve in C?",
      "What is one common mistake involving char array vs char pointer?"
    ]
  },
  "comparison-for-while": {
    "summary": "Comparison of for and while loops: for when iteration count known; while when condition-based.",
    "syntax": "for (initialization; condition; update) { ... }\nwhile (condition) { ... }",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int a = 0, b = 0, i = 1;\n    for (int j = 1; j <= 3; ++j) a += j;\n    while (i <= 3) b += i++;\n    printf(\"%d %d\\n\", a, b);\n    return 0;\n}",
    "output": "6 6",
    "explanation": [
      "Both examples add 1, 2 and 3. The for loop groups the counter steps; the while loop writes them separately.",
      "In a while loop, a missing increment can produce an infinite loop."
    ],
    "mistakes": [
      "In a while loop, a missing increment can produce an infinite loop."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "comparison-recursion-iteration": {
    "summary": "Comparison of recursion and iteration: recursion uses call stack; iteration uses loops.",
    "syntax": "base case + smaller recursive call;\nloop + updated accumulator;",
    "code": "#include <stdio.h>\nstatic unsigned fact(unsigned n) { return n < 2 ? 1 : n * fact(n-1); }\nint main(void) {\n    unsigned n = 5, result = 1;\n    for (unsigned i = 2; i <= n; ++i) result *= i;\n    printf(\"%u %u\\n\", fact(n), result);\n    return 0;\n}",
    "output": "120 120",
    "explanation": [
      "Both implementations compute the same product. Recursion uses one stack frame per nested call; this loop keeps a fixed-size accumulator.",
      "Both have a finite numeric range. Use small n (e.g. up to 8 for portable unsigned int in this example)."
    ],
    "mistakes": [
      "Both have a finite numeric range. Use small n (e.g. up to 8 for portable unsigned int in this example)."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "comparison-text-binary": {
    "summary": "Comparison of text and binary files: text mode translates newlines; binary mode reads raw bytes.",
    "syntax": "fprintf / fscanf  /* formatted text */\nfwrite / fread    /* raw objects or bytes */",
    "code": "#include <stdio.h>\nint main(void) {\n    FILE *f = tmpfile();\n    if (f == NULL) return 1;\n    const unsigned char data[] = {12, 0, 34};\n    unsigned char readback[3];\n    if (fwrite(data, 1, sizeof data, f) != sizeof data ||\n        fseek(f, 0, SEEK_SET) != 0) { fclose(f); return 1; }\n    size_t n = fread(readback, 1, sizeof readback, f);\n    int close_result = fclose(f);\n    if (n != sizeof readback || close_result == EOF) return 1;\n    for (size_t i = 0; i < n; ++i) printf(\"%u\\n\", (unsigned)readback[i]);\n    return 0;\n}",
    "output": "12\n0\n34",
    "explanation": [
      "Binary I/O transfers exact bytes; zero is just another byte in this example. Formatted text instead converts numbers to and from characters.",
      "Check the number of complete objects transferred. Raw structs are not portable across sizes, byte orders and padding choices."
    ],
    "mistakes": [
      "Check the number of complete objects transferred. Raw structs are not portable across sizes, byte orders and padding choices."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "comparison-fgets-scanf": {
    "summary": "Comparison of fgets and scanf for reading input: fgets reads whole lines safely; scanf leaves newline in buffer.",
    "syntax": "scanf(\"%d\", &value);\nfgets(line, sizeof line, stdin);",
    "code": "#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    int value;\n    char line[32];\n    if (scanf(\"%d\", &value) != 1) return 1;\n    int ch;\n    while ((ch = getchar()) != '\\n' && ch != EOF) { }\n    if (fgets(line, sizeof line, stdin) == NULL) return 1;\n    line[strcspn(line, \"\\n\")] = '\\0';\n    printf(\"%d: %s\\n\", value, line);\n    return 0;\n}",
    "output": "7: hello world",
    "explanation": [
      "Input for this example: 7 on the first line, hello world on the second. scanf needs the address of the int and stops before the newline; the loop discards the rest of that first line.",
      "fgets keeps the newline if it fits, so trim it if needed. Check the return value of each read; don’t use fflush(stdin)."
    ],
    "mistakes": [
      "fgets keeps the newline if it fits, so trim it if needed. Check the return value of each read; don’t use fflush(stdin)."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "faq-segfault": {
    "summary": "Common causes of segmentation faults and how to fix them.",
    "syntax": "if (index < length) use(array[index]);",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int a[] = {10, 20, 30};\n    size_t index = 3;\n    size_t n = sizeof a / sizeof a[0];\n    if (index < n) printf(\"%d\\n\", a[index]);\n    else puts(\"index out of range\");\n    return 0;\n}",
    "output": "index out of range",
    "explanation": [
      "An invalid array access is undefined behavior. It may crash, appear to work, or produce some other result. The example checks bounds before reading.",
      "Do not run an invalid access to learn its “expected output.” A null or dangling pointer is also not safe to dereference."
    ],
    "mistakes": [
      "Do not run an invalid access to learn its “expected output.” A null or dangling pointer is also not safe to dereference."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "faq-scanf-skip": {
    "summary": "scanf leaves the newline character in the input buffer, causing subsequent character/string reads to skip.",
    "syntax": "scanf(\"%d\", &value);\nfgets(line, sizeof line, stdin);",
    "code": "#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    int value;\n    char line[32];\n    if (scanf(\"%d\", &value) != 1) return 1;\n    int ch;\n    while ((ch = getchar()) != '\\n' && ch != EOF) { }\n    if (fgets(line, sizeof line, stdin) == NULL) return 1;\n    line[strcspn(line, \"\\n\")] = '\\0';\n    printf(\"%d: %s\\n\", value, line);\n    return 0;\n}",
    "output": "7: hello world",
    "explanation": [
      "Input for this example: 7 on the first line, hello world on the second. scanf needs the address of the int and stops before the newline; the loop discards the rest of that first line.",
      "fgets keeps the newline if it fits, so trim it if needed. Check the return value of each read; don’t use fflush(stdin)."
    ],
    "mistakes": [
      "fgets keeps the newline if it fits, so trim it if needed. Check the return value of each read; don’t use fflush(stdin)."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "faq-fgets-newline": {
    "summary": "fgets keeps the trailing newline as part of the string; remove it with strcspn.",
    "syntax": "scanf(\"%d\", &value);\nfgets(line, sizeof line, stdin);",
    "code": "#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    int value;\n    char line[32];\n    if (scanf(\"%d\", &value) != 1) return 1;\n    int ch;\n    while ((ch = getchar()) != '\\n' && ch != EOF) { }\n    if (fgets(line, sizeof line, stdin) == NULL) return 1;\n    line[strcspn(line, \"\\n\")] = '\\0';\n    printf(\"%d: %s\\n\", value, line);\n    return 0;\n}",
    "output": "7: hello world",
    "explanation": [
      "Input for this example: 7 on the first line, hello world on the second. scanf needs the address of the int and stops before the newline; the loop discards the rest of that first line.",
      "fgets keeps the newline if it fits, so trim it if needed. Check the return value of each read; don’t use fflush(stdin)."
    ],
    "mistakes": [
      "fgets keeps the newline if it fits, so trim it if needed. Check the return value of each read; don’t use fflush(stdin)."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "faq-ampersand-scanf": {
    "summary": "scanf needs the address of the variable to store the value; & provides the memory address.",
    "syntax": "scanf(\"%d\", &value);\nfgets(line, sizeof line, stdin);",
    "code": "#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    int value;\n    char line[32];\n    if (scanf(\"%d\", &value) != 1) return 1;\n    int ch;\n    while ((ch = getchar()) != '\\n' && ch != EOF) { }\n    if (fgets(line, sizeof line, stdin) == NULL) return 1;\n    line[strcspn(line, \"\\n\")] = '\\0';\n    printf(\"%d: %s\\n\", value, line);\n    return 0;\n}",
    "output": "7: hello world",
    "explanation": [
      "Input for this example: 7 on the first line, hello world on the second. scanf needs the address of the int and stops before the newline; the loop discards the rest of that first line.",
      "fgets keeps the newline if it fits, so trim it if needed. Check the return value of each read; don’t use fflush(stdin)."
    ],
    "mistakes": [
      "fgets keeps the newline if it fits, so trim it if needed. Check the return value of each read; don’t use fflush(stdin)."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "faq-string-compare": {
    "summary": "With char arrays, == compares pointer addresses, not contents. Use strcmp().",
    "syntax": "strcmp(a, b) == 0  /* same contents */\na == b              /* compares pointer values when arrays decay */",
    "code": "#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char a[] = \"cat\";\n    char b[] = \"cat\";\n\n    printf(\"same contents: %s\\n\", strcmp(a, b) == 0 ? \"yes\" : \"no\");\n    return 0;\n}",
    "output": "same contents: yes",
    "explanation": [
      "C has no built-in string value type; strings are character sequences.",
      "strcmp compares characters. == on pointers compares addresses, not the text stored at those addresses."
    ],
    "mistakes": [
      "Using Why can't I compare strings using ==? without understanding its type, lifetime, or valid inputs.",
      "Ignoring compiler warnings related to this construct."
    ],
    "best": [
      "Keep uses of Why can't I compare strings using ==? small and explicit while learning.",
      "Compile with warnings enabled and test edge cases."
    ],
    "practice": [
      "Write a small program that demonstrates Why can't I compare strings using ==?.",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does Why can't I compare strings using ==? solve in C?",
      "What is one common mistake involving Why can't I compare strings using ==??"
    ]
  },
  "faq-void-pointer": {
    "summary": "A void* is a generic pointer that can hold the address of any type but must be cast before dereferencing.",
    "syntax": "int *p = &n;\nint **pp = &p;\nvoid *generic = p;",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int n = 7;\n    int *p = &n;\n    int **pp = &p;\n    void *generic = p;\n    printf(\"%d %d %d\\n\", *p, **pp, *(int *)generic);\n    return 0;\n}",
    "output": "7 7 7",
    "explanation": [
      "*p accesses n; **pp first obtains p and then accesses n. A void pointer can carry the object address without its pointed-to type.",
      "Convert a void pointer to the correct object-pointer type before dereferencing; do not dereference a null or dangling pointer."
    ],
    "mistakes": [
      "Convert a void pointer to the correct object-pointer type before dereferencing; do not dereference a null or dangling pointer."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "faq-pointer-star": {
    "summary": "*p dereferences a pointer - accesses the value stored at the address p holds.",
    "syntax": "int *p = &n;\nint **pp = &p;\nvoid *generic = p;",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int n = 7;\n    int *p = &n;\n    int **pp = &p;\n    void *generic = p;\n    printf(\"%d %d %d\\n\", *p, **pp, *(int *)generic);\n    return 0;\n}",
    "output": "7 7 7",
    "explanation": [
      "*p accesses n; **pp first obtains p and then accesses n. A void pointer can carry the object address without its pointed-to type.",
      "Convert a void pointer to the correct object-pointer type before dereferencing; do not dereference a null or dangling pointer."
    ],
    "mistakes": [
      "Convert a void pointer to the correct object-pointer type before dereferencing; do not dereference a null or dangling pointer."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "faq-pointer-double-star": {
    "summary": "**p dereferences a pointer to a pointer - accesses the final value after two levels of indirection.",
    "syntax": "int *p = &n;\nint **pp = &p;\nvoid *generic = p;",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int n = 7;\n    int *p = &n;\n    int **pp = &p;\n    void *generic = p;\n    printf(\"%d %d %d\\n\", *p, **pp, *(int *)generic);\n    return 0;\n}",
    "output": "7 7 7",
    "explanation": [
      "*p accesses n; **pp first obtains p and then accesses n. A void pointer can carry the object address without its pointed-to type.",
      "Convert a void pointer to the correct object-pointer type before dereferencing; do not dereference a null or dangling pointer."
    ],
    "mistakes": [
      "Convert a void pointer to the correct object-pointer type before dereferencing; do not dereference a null or dangling pointer."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "faq-arrow": {
    "summary": "-> accesses a structure member through a pointer; shorthand for (*ptr).member.",
    "syntax": "pointer->member  /* equivalent to (*pointer).member */",
    "code": "#include <stdio.h>\n\nint main(void) {\n    struct Point { int x; int y; } point = {3, 4};\n    struct Point *p = &point;\n    p->x = 9;\n    printf(\"%d %d\\n\", point.x, (*p).x);\n    return 0;\n}",
    "output": "9 9",
    "explanation": [
      "The arrow combines dereferencing and selecting a member. Both expressions access point.x in this example.",
      "Using p.member on a pointer or dereferencing an invalid pointer is incorrect."
    ],
    "mistakes": [
      "Using p.member on a pointer or dereferencing an invalid pointer is incorrect."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "faq-format-zu": {
    "summary": "%zu is the format specifier for size_t, the type returned by sizeof.",
    "syntax": "printf(\"%zu\", a_size_t_value);",
    "code": "#include <stdio.h>\n\nint main(void) {\n    size_t n = 42;\n    double rate = 1.25;\n    printf(\"n = %zu, rate = %.2f\\n\", n, rate);\n    return 0;\n}",
    "output": "n = 42, rate = 1.25",
    "explanation": [
      "Use %zu for size_t and %.2f for the displayed precision of a double. The format and argument types must match.",
      "Passing mismatched variadic argument types is undefined behavior; compile with format warnings enabled."
    ],
    "mistakes": [
      "Passing mismatched variadic argument types is undefined behavior; compile with format warnings enabled."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "faq-null-terminator": {
    "summary": "\\0 is the null terminator marking the end of a C string.",
    "syntax": "'\\0'  /* null character, integer value zero */",
    "code": "#include <stdio.h>\n\nint main(void) {\n    char s[4] = {'C', 'K', 'B', '\\0'};\n    printf(\"%s\\n\", s);\n    printf(\"terminator value = %d\\n\", s[3]);\n    return 0;\n}",
    "output": "CKB\nterminator value = 0",
    "explanation": [
      "The null character marks the end of a C string.",
      "It is a character with numeric value zero, not the two visible characters backslash and zero."
    ],
    "mistakes": [
      "Using What is \\0? without understanding its type, lifetime, or valid inputs.",
      "Ignoring compiler warnings related to this construct."
    ],
    "best": [
      "Keep uses of What is \\0? small and explicit while learning.",
      "Compile with warnings enabled and test edge cases."
    ],
    "practice": [
      "Write a small program that demonstrates What is \\0?.",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does What is \\0? solve in C?",
      "What is one common mistake involving What is \\0??"
    ]
  },
  "faq-eof": {
    "summary": "EOF is a negative int macro used by input functions to signal that a read did not produce data, including end-of-file and some errors.",
    "syntax": "int ch;\nwhile ((ch = fgetc(stream)) != EOF) { /* use ch */ }",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int ch;\n    size_t count = 0;\n    while ((ch = getchar()) != EOF) ++count;\n    if (ferror(stdin)) return 1;\n    printf(\"bytes = %zu\\n\", count);\n    return 0;\n}",
    "output": "bytes = 3",
    "explanation": [
      "With input ABC and then end-of-input, three bytes are read. EOF is a negative sentinel; fgetc/getchar can also use it to report a read error.",
      "Store the result in int and distinguish feof from ferror. Never use while (!feof(stream)) as the read condition."
    ],
    "mistakes": [
      "Store the result in int and distinguish feof from ferror. Never use while (!feof(stream)) as the read condition."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "faq-array-index-zero": {
    "summary": "C arrays are 0-indexed because the index is an offset from the base address; element i is at address base + i*size.",
    "syntax": "a[i] is defined in terms of *(a + i); the first element has offset 0.",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int a[] = {10, 20, 30};\n\n    printf(\"%d\\n\", a[0]);\n    printf(\"%d\\n\", *(a + 0));\n    printf(\"%d\\n\", *(a + 2));\n    return 0;\n}",
    "output": "10\n10\n30",
    "explanation": [
      "Indexing measures an offset from the first element. Offset zero reaches the first element itself.",
      "C defines a[i] in terms of pointer arithmetic: *(a + i)."
    ],
    "mistakes": [
      "Using Why does array index start at 0? without understanding its type, lifetime, or valid inputs.",
      "Ignoring compiler warnings related to this construct."
    ],
    "best": [
      "Keep uses of Why does array index start at 0? small and explicit while learning.",
      "Compile with warnings enabled and test edge cases."
    ],
    "practice": [
      "Write a small program that demonstrates Why does array index start at 0?.",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does Why does array index start at 0? solve in C?",
      "What is one common mistake involving Why does array index start at 0??"
    ]
  },
  "faq-sizeof-array-function": {
    "summary": "Arrays decay to pointers when passed to functions, so sizeof gives pointer size instead of array size.",
    "syntax": "sizeof array / sizeof array[0]  /* in its declaring scope */\nvoid show(int *p, size_t n);",
    "code": "#include <stdio.h>\nstatic void show(int *p, size_t n) {\n    printf(\"parameter: %s\\n\", sizeof p == sizeof(int *) ? \"pointer\" : \"other\");\n    printf(\"passed count: %zu\\n\", n);\n}\nint main(void) {\n    int a[] = {1, 2, 3, 4};\n    printf(\"array count: %zu\\n\", sizeof a / sizeof a[0]);\n    show(a, sizeof a / sizeof a[0]);\n    return 0;\n}",
    "output": "array count: 4\nparameter: pointer\npassed count: 4",
    "explanation": [
      "The local array contains four ints. The function receives a separate pointer, not the entire array.",
      "Pass the element count explicitly; pointer size cannot tell you the number of elements."
    ],
    "mistakes": [
      "Pass the element count explicitly; pointer size cannot tell you the number of elements."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "faq-static-meaning": {
    "summary": "static has different meanings: local static persists between calls; static global/function has internal linkage.",
    "syntax": "/* What does static mean?: see the worked example below */",
    "code": "#include <stdio.h>\n\nvoid visit(void) {\n    static int count = 0;\n    count++;\n    printf(\"%d\\n\", count);\n}\n\nint main(void) {\n    visit();\n    visit();\n    visit();\n    return 0;\n}",
    "output": "1\n2\n3",
    "explanation": [
      "What does static mean? affects how an object is declared, accessed, stored, or optimized.",
      "Always distinguish scope (where a name is visible) from storage duration (how long the object exists)."
    ],
    "mistakes": [
      "Using What does static mean? without understanding its type, lifetime, or valid inputs.",
      "Ignoring compiler warnings related to this construct."
    ],
    "best": [
      "Keep uses of What does static mean? small and explicit while learning.",
      "Compile with warnings enabled and test edge cases."
    ],
    "practice": [
      "Write a small program that demonstrates What does static mean?.",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does What does static mean? solve in C?",
      "What is one common mistake involving What does static mean??"
    ]
  },
  "faq-reverse-string": {
    "summary": "Reverse a C string in place by swapping characters from both ends toward the middle.",
    "syntax": "swap s[left] and s[right] while left < right;",
    "code": "#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char s[] = \"code\";\n    size_t left = 0, right = strlen(s) - 1;\n\n    while (left < right) {\n        char tmp = s[left];\n        s[left++] = s[right];\n        s[right--] = tmp;\n    }\n\n    printf(\"%s\\n\", s);\n    return 0;\n}",
    "output": "edoc",
    "explanation": [
      "Swap matching characters from the two ends and move inward.",
      "Use a writable char array; do not try to modify a string literal."
    ],
    "mistakes": [
      "Using How to reverse a string without understanding its type, lifetime, or valid inputs.",
      "Ignoring compiler warnings related to this construct."
    ],
    "best": [
      "Keep uses of How to reverse a string small and explicit while learning.",
      "Compile with warnings enabled and test edge cases."
    ],
    "practice": [
      "Write a small program that demonstrates How to reverse a string.",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does How to reverse a string solve in C?",
      "What is one common mistake involving How to reverse a string?"
    ]
  },
  "faq-programs-library": {
    "summary": "Searchable library of complete C programs organized by category.",
    "syntax": "/* break the program into input, processing, and output */",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int n;\n    printf(\"Enter a positive integer:\\n\");\n    if (scanf(\"%d\", &n) != 1) return 1;\n\n    int prime = n >= 2;\n    for (int d = 2; d <= n / d && prime; d++)\n        if (n % d == 0) prime = 0;\n\n    printf(\"%s\\n\", prime ? \"Prime\" : \"Not prime\");\n    return 0;\n}",
    "output": "Enter a positive integer:\nPrime",
    "explanation": [
      "Sample input: 17. Numbers below 2 are not prime; we test potential divisors from 2 through the square root.",
      "d <= n / d avoids overflowing a signed int when checking the bound."
    ],
    "mistakes": [
      "Treating 1 as prime or checking d*d in a type that can overflow."
    ],
    "best": [
      "Keep uses of C Programs Library small and explicit while learning.",
      "Compile with warnings enabled and test edge cases."
    ],
    "practice": [
      "Write a small program that demonstrates C Programs Library.",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does C Programs Library solve in C?",
      "What is one common mistake involving C Programs Library?"
    ]
  },
  "faq-how-recursion-works": {
    "summary": "Explain how recursion works: a function calls itself with a base case to terminate.",
    "syntax": "return_type function(parameters) {\n    if (base_case) return base_value;\n    return function(smaller_problem);\n}",
    "code": "#include <stdio.h>\n\nint factorial(int n) {\n    if (n <= 1) return 1;\n    return n * factorial(n - 1);\n}\n\nint main(void) {\n    printf(\"%d\\n\", factorial(5));\n    return 0;\n}",
    "output": "120",
    "explanation": [
      "Every recursive solution needs a base case that stops further calls.",
      "Each call has its own stack frame; deep or non-terminating recursion can overflow the stack."
    ],
    "mistakes": [
      "Missing or unreachable base case.",
      "Recursing without making the problem smaller."
    ],
    "best": [
      "State the base case first.",
      "Prefer iteration when it is simpler and avoids unnecessary stack depth."
    ],
    "practice": [
      "Write a small program that demonstrates How recursion works.",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does How recursion works solve in C?",
      "What is one common mistake involving How recursion works?"
    ]
  },
  "faq-how-read-file": {
    "summary": "How to read a file in C using fopen, fgets, fgetc, fscanf and fclose.",
    "syntax": "fprintf(stream, \"%s %d\\n\", name, mark);\nfscanf(stream, \"%19s %d\", name, &mark);",
    "code": "#include <stdio.h>\nint main(void) {\n    FILE *f = tmpfile();\n    if (f == NULL) return 1;\n    int wrote = fprintf(f, \"%s %d\\n\", \"Piyush\", 95);\n    if (wrote < 0 || fseek(f, 0, SEEK_SET) != 0) { fclose(f); return 1; }\n    char name[20];\n    int mark;\n    int fields = fscanf(f, \"%19s %d\", name, &mark);\n    int close_result = fclose(f);\n    if (fields != 2 || close_result == EOF) return 1;\n    printf(\"%s %d\\n\", name, mark);\n    return 0;\n}",
    "output": "Piyush 95",
    "explanation": [
      "The example writes one text record into a temporary stream, repositions to the start, and reads exactly two fields.",
      "Check fprintf, fseek, fscanf and fclose. %19s leaves a byte for the terminator; space-containing names require line-based parsing."
    ],
    "mistakes": [
      "Check fprintf, fseek, fscanf and fclose. %19s leaves a byte for the terminator; space-containing names require line-based parsing."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "faq-how-write-file": {
    "summary": "How to write to a file in C using fopen, fprintf, fputs, fputc and fclose.",
    "syntax": "fprintf(stream, \"%s %d\\n\", name, mark);\nfscanf(stream, \"%19s %d\", name, &mark);",
    "code": "#include <stdio.h>\nint main(void) {\n    FILE *f = tmpfile();\n    if (f == NULL) return 1;\n    int wrote = fprintf(f, \"%s %d\\n\", \"Piyush\", 95);\n    if (wrote < 0 || fseek(f, 0, SEEK_SET) != 0) { fclose(f); return 1; }\n    char name[20];\n    int mark;\n    int fields = fscanf(f, \"%19s %d\", name, &mark);\n    int close_result = fclose(f);\n    if (fields != 2 || close_result == EOF) return 1;\n    printf(\"%s %d\\n\", name, mark);\n    return 0;\n}",
    "output": "Piyush 95",
    "explanation": [
      "The example writes one text record into a temporary stream, repositions to the start, and reads exactly two fields.",
      "Check fprintf, fseek, fscanf and fclose. %19s leaves a byte for the terminator; space-containing names require line-based parsing."
    ],
    "mistakes": [
      "Check fprintf, fseek, fscanf and fclose. %19s leaves a byte for the terminator; space-containing names require line-based parsing."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "faq-how-pass-array-to-function": {
    "summary": "How to pass an array to a function in C - arrays decay to pointers, pass size separately.",
    "syntax": "void print_array(const int a[], size_t n);\n/* pass both the first-element pointer and element count */",
    "code": "#include <stdio.h>\n#include <stddef.h>\n\nvoid print_array(const int a[], size_t n) {\n    for (size_t i = 0; i < n; i++) printf(\"%d \", a[i]);\n    printf(\"\\n\");\n}\n\nint main(void) {\n    int a[] = {4, 8, 15, 16};\n    print_array(a, sizeof a / sizeof a[0]);\n    return 0;\n}",
    "output": "4 8 15 16",
    "explanation": [
      "An array argument provides a pointer to its first element; the function does not automatically know the element count.",
      "Pass the length separately unless the API uses a sentinel or another explicit convention."
    ],
    "mistakes": [
      "Using How to pass array to function without understanding its type, lifetime, or valid inputs.",
      "Ignoring compiler warnings related to this construct."
    ],
    "best": [
      "Keep uses of How to pass array to function small and explicit while learning.",
      "Compile with warnings enabled and test edge cases."
    ],
    "practice": [
      "Write a small program that demonstrates How to pass array to function.",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does How to pass array to function solve in C?",
      "What is one common mistake involving How to pass array to function?"
    ]
  },
  "faq-how-return-pointer-from-function": {
    "summary": "How to return a pointer from a function in C - avoid returning pointers to local variables.",
    "syntax": "int *function(void);\n/* returned pointer must remain valid after the function returns */",
    "code": "#include <stdio.h>\n\nint *larger(int *a, int *b) {\n    return (*a > *b) ? a : b;\n}\n\nint main(void) {\n    int x = 10, y = 25;\n    int *p = larger(&x, &y);\n    printf(\"%d\\n\", *p);\n    return 0;\n}",
    "output": "25",
    "explanation": [
      "A function may return a pointer when the pointed-to object remains alive after the function returns.",
      "Never return the address of an ordinary local automatic variable because its lifetime ends when the function returns."
    ],
    "mistakes": [
      "Using How to return pointer from function without understanding its type, lifetime, or valid inputs.",
      "Ignoring compiler warnings related to this construct."
    ],
    "best": [
      "Keep uses of How to return pointer from function small and explicit while learning.",
      "Compile with warnings enabled and test edge cases."
    ],
    "practice": [
      "Write a small program that demonstrates How to return pointer from function.",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does How to return pointer from function solve in C?",
      "What is one common mistake involving How to return pointer from function?"
    ]
  },
  "faq-why-scanf-not-working": {
    "summary": "Common reasons scanf appears to skip or not work: newline left in buffer, missing &, wrong format specifier.",
    "syntax": "scanf(\"%d\", &value);\nfgets(line, sizeof line, stdin);",
    "code": "#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    int value;\n    char line[32];\n    if (scanf(\"%d\", &value) != 1) return 1;\n    int ch;\n    while ((ch = getchar()) != '\\n' && ch != EOF) { }\n    if (fgets(line, sizeof line, stdin) == NULL) return 1;\n    line[strcspn(line, \"\\n\")] = '\\0';\n    printf(\"%d: %s\\n\", value, line);\n    return 0;\n}",
    "output": "7: hello world",
    "explanation": [
      "Input for this example: 7 on the first line, hello world on the second. scanf needs the address of the int and stops before the newline; the loop discards the rest of that first line.",
      "fgets keeps the newline if it fits, so trim it if needed. Check the return value of each read; don’t use fflush(stdin)."
    ],
    "mistakes": [
      "fgets keeps the newline if it fits, so trim it if needed. Check the return value of each read; don’t use fflush(stdin)."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "program-prime-number": {
    "summary": "C program to check if a number is prime using loops.",
    "syntax": "/* break the program into input, processing, and output */",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int n;\n    printf(\"Enter a positive integer:\\n\");\n    if (scanf(\"%d\", &n) != 1) return 1;\n\n    int prime = n >= 2;\n    for (int d = 2; d <= n / d && prime; d++)\n        if (n % d == 0) prime = 0;\n\n    printf(\"%s\\n\", prime ? \"Prime\" : \"Not prime\");\n    return 0;\n}",
    "output": "Enter a positive integer:\nPrime",
    "explanation": [
      "Sample input: 17. Numbers below 2 are not prime; we test potential divisors from 2 through the square root.",
      "d <= n / d avoids overflowing a signed int when checking the bound."
    ],
    "mistakes": [
      "Treating 1 as prime or checking d*d in a type that can overflow."
    ],
    "best": [
      "Keep uses of Prime number program small and explicit while learning.",
      "Compile with warnings enabled and test edge cases."
    ],
    "practice": [
      "Write a small program that demonstrates Prime number program.",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does Prime number program solve in C?",
      "What is one common mistake involving Prime number program?"
    ]
  },
  "program-palindrome": {
    "summary": "C program to check if a string or number is a palindrome.",
    "syntax": "compare s[i] with s[length - 1 - i]",
    "code": "#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    const char s[] = \"level\";\n    size_t n = strlen(s);\n    int same = 1;\n    for (size_t i = 0; i < n / 2; ++i)\n        if (s[i] != s[n - 1 - i]) { same = 0; break; }\n    puts(same ? \"Palindrome\" : \"Not a palindrome\");\n    return 0;\n}",
    "output": "Palindrome",
    "explanation": [
      "Characters must match across the center. Only the first half needs testing.",
      "This version is case-sensitive and compares bytes; ignoring spaces or case would require explicit normalization."
    ],
    "mistakes": [
      "This version is case-sensitive and compares bytes; ignoring spaces or case would require explicit normalization."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "program-stack-using-array": {
    "summary": "C program implementing a stack using an array with push and pop.",
    "syntax": "push: stack[n++] = value;\npop:  value = stack[--n];",
    "code": "#include <stdio.h>\n\nint main(void) {\n    enum { CAP = 3 };\n    int stack[CAP];\n    size_t n = 0;\n    if (n < CAP) stack[n++] = 10;\n    if (n < CAP) stack[n++] = 20;\n    if (n) printf(\"pop %d\\n\", stack[--n]);\n    if (n) printf(\"peek %d\\n\", stack[n-1]);\n    return 0;\n}",
    "output": "pop 20\npeek 10",
    "explanation": [
      "A stack removes the most recently pushed item first (LIFO). Here n is the number of items, not the last index.",
      "Check capacity before each push, and check n > 0 before reading or popping."
    ],
    "mistakes": [
      "Check capacity before each push, and check n > 0 before reading or popping."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "error-undefined-reference": {
    "summary": "Linker error: undefined reference to a function or variable - defined but not linked, or declared but not defined.",
    "syntax": "int square(int);         /* header declaration */\nint square(int n) { return n * n; }  /* one matching definition */",
    "code": "#include <stdio.h>\nstatic int square(int n);            /* declaration */\nstatic int square(int n) { return n * n; }  /* one definition */\nint main(void) {\n    printf(\"%d\\n\", square(4));\n    return 0;\n}",
    "output": "16",
    "explanation": [
      "The declaration and definition agree on types. The linker needs the compiled definition for every referenced external function.",
      "No matching definition can cause undefined reference; incompatible types are diagnosed earlier; duplicate external definitions can fail at link time."
    ],
    "mistakes": [
      "No matching definition can cause undefined reference; incompatible types are diagnosed earlier; duplicate external definitions can fail at link time."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "error-incompatible-pointer-type": {
    "summary": "Compiler warning/error: incompatible pointer type when assigning or passing pointers of different types.",
    "syntax": "int *p = &a_valid_int;",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int n = 7;\n    int *p = &n;\n    printf(\"%d\\n\", *p);\n    return 0;\n}",
    "output": "7",
    "explanation": [
      "A pointer to int should point at a live int object. A pointer diagnostic often indicates that a declaration and its actual target disagree.",
      "Do not cast merely to hide the warning. Fix the pointed-to type or the object being passed."
    ],
    "mistakes": [
      "Do not cast merely to hide the warning. Fix the pointed-to type or the object being passed."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "error-conflicting-types": {
    "summary": "Compiler error: conflicting types for a function - declaration and definition do not match.",
    "syntax": "int square(int);         /* header declaration */\nint square(int n) { return n * n; }  /* one matching definition */",
    "code": "#include <stdio.h>\nstatic int square(int n);            /* declaration */\nstatic int square(int n) { return n * n; }  /* one definition */\nint main(void) {\n    printf(\"%d\\n\", square(4));\n    return 0;\n}",
    "output": "16",
    "explanation": [
      "The declaration and definition agree on types. The linker needs the compiled definition for every referenced external function.",
      "No matching definition can cause undefined reference; incompatible types are diagnosed earlier; duplicate external definitions can fail at link time."
    ],
    "mistakes": [
      "No matching definition can cause undefined reference; incompatible types are diagnosed earlier; duplicate external definitions can fail at link time."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "error-multiple-definition": {
    "summary": "Linker error: multiple definition of a variable or function - defined in more than one translation unit.",
    "syntax": "int square(int);         /* header declaration */\nint square(int n) { return n * n; }  /* one matching definition */",
    "code": "#include <stdio.h>\nstatic int square(int n);            /* declaration */\nstatic int square(int n) { return n * n; }  /* one definition */\nint main(void) {\n    printf(\"%d\\n\", square(4));\n    return 0;\n}",
    "output": "16",
    "explanation": [
      "The declaration and definition agree on types. The linker needs the compiled definition for every referenced external function.",
      "No matching definition can cause undefined reference; incompatible types are diagnosed earlier; duplicate external definitions can fail at link time."
    ],
    "mistakes": [
      "No matching definition can cause undefined reference; incompatible types are diagnosed earlier; duplicate external definitions can fail at link time."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "error-format-mismatch": {
    "summary": "Format string mismatch in printf/scanf - wrong conversion specifier for the argument type.",
    "syntax": "printf(\"%zu\", a_size_t_value);",
    "code": "#include <stdio.h>\n\nint main(void) {\n    size_t n = 42;\n    double rate = 1.25;\n    printf(\"n = %zu, rate = %.2f\\n\", n, rate);\n    return 0;\n}",
    "output": "n = 42, rate = 1.25",
    "explanation": [
      "Use %zu for size_t and %.2f for the displayed precision of a double. The format and argument types must match.",
      "Passing mismatched variadic argument types is undefined behavior; compile with format warnings enabled."
    ],
    "mistakes": [
      "Passing mismatched variadic argument types is undefined behavior; compile with format warnings enabled."
    ],
    "best": [
      "Trace the example, then test a boundary case before reusing it."
    ],
    "practice": [
      "Change one input and predict the new output.",
      "Explain the key line to a classmate before running the modified version."
    ],
    "viva": [
      "What does the example demonstrate?",
      "What should you check before using this pattern?"
    ]
  },
  "faq-command-line-arguments": {
    "summary": "Command line arguments in C: argc and argv parameters of main(), accessing program arguments.",
    "syntax": "int main(int argc, char *argv[]);",
    "code": "#include <stdio.h>\n\nint main(int argc, char *argv[]) {\n    printf(\"argc = %d\\n\", argc);\n\n    for (int i = 0; i < argc; i++)\n        printf(\"argv[%d] = %s\\n\", i, argv[i]);\n\n    return 0;\n}",
    "output": "argc = 2\nargv[0] = ./app\nargv[1] = hello",
    "explanation": [
      "Run the compiled program as ./app hello (or .\\app.exe hello in PowerShell). The sample output shows the first invocation.",
      "argv is an array of pointers to null-terminated strings; validate argc before accessing a requested argument."
    ],
    "mistakes": [
      "Using Command line arguments without understanding its type, lifetime, or valid inputs.",
      "Ignoring compiler warnings related to this construct."
    ],
    "best": [
      "Keep uses of Command line arguments small and explicit while learning.",
      "Compile with warnings enabled and test edge cases."
    ],
    "practice": [
      "Write a small program that demonstrates Command line arguments.",
      "Modify the example and predict the output before running it."
    ],
    "viva": [
      "What problem does Command line arguments solve in C?",
      "What is one common mistake involving Command line arguments?"
    ]
  }
};

const DEEP_DIVES = {
  "ptr-pointer": {
    "title": "Pass an address so a function can update the caller",
    "code": "#include <stdio.h>\nstatic void add_bonus(int *mark) {\n    if (mark != NULL) *mark += 5;\n}\nint main(void) {\n    int marks = 40;\n    printf(\"Before: %d\\n\", marks);\n    add_bonus(&marks);\n    printf(\"After: %d\\n\", marks);\n    return 0;\n}",
    "output": "Before: 40\nAfter: 45",
    "steps": [
      "Picture mark → marks. The function receives a copy of the address, but dereferencing that copy reaches the original integer.",
      "In int *mark, * declares a pointer. In *mark += 5, unary * accesses the pointed-to value. In 2 * 3, binary * multiplies.",
      "For an array, p + 1 advances to the next element of the pointed-to type, not necessarily one byte. Do not dereference one-past the end."
    ],
    "question": "What changes if the function takes int mark and you pass marks without &?",
    "answer": "Only the function’s local copy changes; main still prints 40."
  },
  "arr-array": {
    "title": "Compute a sum without hard-coding the loop bound",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int a[] = {1, 2, 3, 4};\n    size_t n = sizeof a / sizeof a[0];\n    int sum = 0;\n    for (size_t i = 0; i < n; ++i) {\n        sum += a[i];\n        printf(\"%d\\n\", sum);\n    }\n    return 0;\n}",
    "output": "1\n3\n6\n10",
    "steps": [
      "The declaration has four elements and indices 0 through 3. The loop adds the current element before printing the running sum.",
      "Start sum at 0. At i = 2, a[2] is 3 and the sum moves from 3 to 6.",
      "Calculate the count from sizeof only where a is an array object. A function parameter needs the count separately."
    ],
    "question": "What prints if the final element changes from 4 to −4?",
    "answer": "The first three sums stay 1, 3, 6; the final sum becomes 2."
  },
  "arr-2d-array": {
    "title": "Transpose a rectangular matrix",
    "code": "#include <stdio.h>\n\nint main(void) {\n    int a[2][3] = {{1,2,3},{4,5,6}};\n    int transposed[3][2];\n    for (int row = 0; row < 2; ++row)\n        for (int col = 0; col < 3; ++col)\n            transposed[col][row] = a[row][col];\n    for (int row = 0; row < 3; ++row)\n        printf(\"%d %d\\n\", transposed[row][0], transposed[row][1]);\n    return 0;\n}",
    "output": "1 4\n2 5\n3 6",
    "steps": [
      "Rows become columns: a[0][2], whose value is 3, lands at transposed[2][0].",
      "The dimensions change from 2 rows × 3 columns to 3 rows × 2 columns. The destination’s inner length is therefore 2.",
      "In a fixed-column function parameter such as int a[][3], the compiler needs that column count to advance by a whole row. A 2D array is not int **."
    ],
    "question": "Where does a[1][2] go?",
    "answer": "It becomes transposed[2][1], which contains 6."
  },
  "arr-string": {
    "title": "Reverse a writable C string in place",
    "code": "#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    char text[] = \"code\";\n    size_t n = strlen(text);\n    for (size_t i = 0; i < n / 2; ++i) {\n        char t = text[i];\n        text[i] = text[n - 1 - i];\n        text[n - 1 - i] = t;\n    }\n    puts(text);\n    return 0;\n}",
    "output": "edoc",
    "steps": [
      "The array stores four letters plus the terminating zero byte; strlen measures four.",
      "Swap the outer letters, then the inner pair. The terminator at text[n] never enters the loop.",
      "This is a writable array. Modifying a string literal, such as through char *p = \"code\", is undefined behavior."
    ],
    "question": "What happens with the empty string?",
    "answer": "The loop does not execute; puts prints just a newline."
  },
  "struct-struct": {
    "title": "Store and compare two student records",
    "code": "#include <stdio.h>\ntypedef struct { char name[20]; int roll; double mark; } Student;\nint main(void) {\n    Student s[] = {{\"Piyush\", 1, 91.5}, {\"Mina\", 2, 87}};\n    const Student *best = &s[0];\n    if (s[1].mark > best->mark) best = &s[1];\n    printf(\"%s: %.1f\\n\", best->name, best->mark);\n    return 0;\n}",
    "output": "Piyush: 91.5",
    "steps": [
      "Each structure groups a name, roll number and mark for one student. The array contains two such records.",
      "Use s[1].mark because s[1] is an object, and best->mark because best is a pointer.",
      "The pointer refers into a local array; using it after the array’s lifetime ends would be invalid."
    ],
    "question": "If the second mark becomes 95, which name is printed?",
    "answer": "Mina, because the if selects the second record."
  },
  "algo-recursion": {
    "title": "Trace Euclid’s GCD recursively",
    "code": "#include <stdio.h>\nstatic unsigned gcd(unsigned a, unsigned b) {\n    if (b == 0) return a;\n    return gcd(b, a % b);\n}\nint main(void) {\n    printf(\"%u\\n\", gcd(48, 18));\n    return 0;\n}",
    "output": "6",
    "steps": [
      "Calls: gcd(48,18) → gcd(18,12) → gcd(12,6) → gcd(6,0).",
      "The second argument is the remainder, so it is smaller than the previous positive second argument. The base case returns before dividing by zero.",
      "The final result is 6. Each waiting call returns that same value back to its caller."
    ],
    "question": "Trace gcd(21, 14).",
    "answer": "gcd(21,14) → gcd(14,7) → gcd(7,0) → 7."
  },
  "func-malloc": {
    "title": "Allocate three integers and compute their total",
    "code": "#include <stdio.h>\n#include <stdlib.h>\n\nint main(void) {\n    size_t n = 3;\n    int *a = malloc(n * sizeof *a);\n    if (!a) return 1;\n    int sum = 0;\n    for (size_t i = 0; i < n; ++i) {\n        a[i] = (int)(i + 1) * 10;\n        sum += a[i];\n    }\n    printf(\"sum = %d\\n\", sum);\n    free(a);\n    return 0;\n}",
    "output": "sum = 60",
    "steps": [
      "Allocate n times the size of one int. This portable idiom follows the pointed-to type instead of assuming four bytes.",
      "malloc leaves the contents uninitialized, so assign each element before adding it.",
      "For an untrusted variable n, check the size multiplication first; free the allocation when its owner is finished with it."
    ],
    "question": "When should you use calloc instead?",
    "answer": "When you want the allocated bytes initially set to zero and prefer to pass count and element size separately."
  },
  "fh-file-handling": {
    "title": "Check each read and count words in a stream",
    "code": "#include <stdio.h>\n#include <ctype.h>\n\nint main(void) {\n    FILE *f = tmpfile();\n    if (!f) return 1;\n    if (fputs(\"HI\\nBYE\", f) == EOF || fseek(f, 0, SEEK_SET) != 0) {\n        fclose(f);\n        return 1;\n    }\n    int ch, in_word = 0;\n    size_t bytes = 0, words = 0, newlines = 0;\n    while ((ch = fgetc(f)) != EOF) {\n        ++bytes;\n        if (ch == '\\n') ++newlines;\n        if (isspace(ch)) in_word = 0;\n        else if (!in_word) { ++words; in_word = 1; }\n    }\n    int failed = ferror(f);\n    if (fclose(f) == EOF || failed) return 1;\n    printf(\"%zu %zu %zu\\n\", bytes, words, newlines);\n    return 0;\n}",
    "output": "6 2 1",
    "steps": [
      "The input has two words and one newline. Word state resets on whitespace, so B starts a new word even though it follows a newline.",
      "fgetc returns int so the EOF result can be tested before processing the byte. Check ferror separately.",
      "For normal disk files, use r for reading an existing file, w to create or truncate, and a to append; add b for binary streams."
    ],
    "question": "Why does the output say one newline even though there are two logical lines?",
    "answer": "The final line, BYE, is not followed by a newline."
  }
};

function makeLesson(meta, cfg) {
  const deep = DEEP_DIVES[meta.id];
  const practice = [
    { difficulty: 'Beginner', question: cfg.practice[0], hint: `Start from the worked ${meta.title} example and change one thing at a time.` },
    { difficulty: 'Intermediate', question: cfg.practice[1], hint: 'Write down the expected result before compiling.' },
    { difficulty: 'Challenge', question: `Create a small program that combines ${meta.title} with another C concept from the related topics.`, hint: 'Keep the program small enough to test each part independently.' },
  ];
  const viva = [
    { question: cfg.viva[0], answer: cfg.explanation[0] },
    { question: cfg.viva[1], answer: cfg.mistakes[0] },
    { question: `What should you verify when using ${meta.title} in a real C program?`, answer: cfg.best[0] },
  ];
  return {
    topicId: meta.id,
    sections: [
      { id: 'overview', title: `What is ${meta.title}?`, content: (<>
        <DefinitionBlock term={meta.title} definition={cfg.summary} />
        <KeyConcept><strong>{meta.title}</strong> belongs to <strong>{meta.category}</strong>. Learn the model first, then trace the worked example and test the edge cases.</KeyConcept>
        <p>{cfg.explanation[0]}</p>
      </>) },
      { id: 'syntax', title: 'Syntax and Core Model', content: (<>
        <SyntaxBlock title={`${meta.title} syntax`}>{cfg.syntax}</SyntaxBlock>
        <InfoCallout title="How to read it"><p>{cfg.explanation[1]}</p></InfoCallout>
      </>) },
      { id: 'worked-example', title: 'Worked Example', content: (
        <CodeExample title={`${meta.title} example`} code={cfg.code} output={cfg.output}
          explanation={<><p>{cfg.explanation[0]}</p><p>{cfg.explanation[1]}</p></>} />
      ) },
      { id: 'how-it-works', title: 'How It Works', content: (<>
        <p>{cfg.explanation[0]}</p><p>{cfg.explanation[1]}</p>
        <InfoCallout title="Trace it yourself"><p>Trace the important values, indexes, addresses, return values, or state transitions on paper. Then run the program and compare.</p></InfoCallout>
      </>) },
      ...(deep ? [{ id: 'deeper-example', title: deep.title, content: (<>
        <CodeExample title={deep.title} code={deep.code} output={deep.output} />
        <ol>{deep.steps.map((step) => <li key={step}>{step}</li>)}</ol>
        <details><summary>{deep.question}</summary><p>{deep.answer}</p></details>
      </>) }] : []),
      { id: 'mistakes-best-practices', title: 'Common Mistakes and Best Practices', content: (<>
        <CommonMistakesCallout><ul>{cfg.mistakes.map((item) => <li key={item}>{item}</li>)}</ul></CommonMistakesCallout>
        <BestPracticesCallout><ul>{cfg.best.map((item) => <li key={item}>{item}</li>)}</ul></BestPracticesCallout>
      </>) },
      { id: 'practice-viva', title: 'Practice and Viva', content: (<>
        <PracticeSection questions={practice} />
        <VivaSection questions={viva} />
      </>) },
    ],
  };
}
export const expandedLessons = Object.fromEntries(
  Object.entries(TOPICS).map(([id, meta]) => [id, makeLesson(meta, CONFIG[id])])
);
