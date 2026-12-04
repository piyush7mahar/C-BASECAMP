// Shared source for the search-index generator and the detailed lesson registry.
export const preprocessorTopics = [
  {
    id: 'pp-overview', title: 'The C Preprocessor: Overview',
    aliases: ['what is the preprocessor', 'preprocessing', 'translation phases', 'gcc -E'],
    summary: 'Before C code is compiled, the preprocessor handles directives, expands macros, and chooses which conditional branches the compiler receives.',
    syntax: '#include <stdio.h>\n#define LABEL "Basecamp"\n#if 1\n/* this source is kept */\n#endif',
    code: String.raw`#include <stdio.h>
#define LABEL "Basecamp"

int main(void) {
    puts(LABEL);
    return 0;
}`,
    output: 'Basecamp',
    steps: ['The include directive makes the standard I/O declarations available. The define directive tells the preprocessor how to replace LABEL when it appears as a token.', 'The compiler receives a call to puts with the string literal "Basecamp" in place of LABEL; the executable prints the text when run.', 'Try gcc -E main.c to inspect preprocessor output. Look for the final main function; the included header can contribute many lines.'],
    mistakes: ['Preprocessor directives are not runtime statements. A C variable does not determine which source a #if branch keeps.', 'The preprocessor substitutes tokens but does not resolve types or link functions.'],
    best: 'Start with the preprocessed source when debugging macro expansion, then compile with normal warnings enabled.',
    practice: 'Build main.c normally, then run gcc -E main.c and find the expanded puts call. Change LABEL and predict what both outputs will show.',
    viva: ['How does preprocessing differ from compilation and linking?', 'Preprocessing chooses and transforms the source tokens; compilation translates C code; linking combines compiled objects and libraries.'],
  },
  {
    id: 'pp-include', title: '#include', aliases: ['include directive', 'angle brackets', 'quoted headers'],
    summary: 'Insert the contents of a named header during preprocessing. Headers commonly expose declarations and macros.',
    syntax: '#include <stdio.h>\n#include "project.h"',
    code: String.raw`#include <stdio.h>

int main(void) {
    puts("Ready");
    return 0;
}`, output: 'Ready',
    steps: ['The standard <stdio.h> header makes a declaration of puts available.', 'Angle brackets use an implementation-defined search. Quotes commonly look near the including file first, then use the configured header search paths.'],
    mistakes: ['Do not assume that including a header automatically links a missing external library.', 'Do not put a semicolon at the end of an include directive.'],
    best: 'Include the header that declares the interface you use. Prefer quotes for your own headers.',
    practice: 'Replace puts with printf. Which header still provides its declaration?',
    viva: ['Does #include run when the program starts?', 'No. It is processed before the compiler translates the C code.'],
  },
  {
    id: 'pp-define', title: '#define and Object-like Macros', aliases: ['#define', 'define macro', 'object-like macros', 'symbolic constant', '#undef'],
    summary: 'An object-like macro replaces its name with tokens, without taking arguments. It can supply a constant, an expression, or even an empty replacement.',
    syntax: '#define LIMIT 8\n#define TOTAL (LIMIT + 2)\n#undef LIMIT',
    code: String.raw`#include <stdio.h>
#define LIMIT 8
#define TOTAL (LIMIT + 2)

int main(void) {
    printf("%d\n", 2 * TOTAL);
    return 0;
}`, output: '20',
    steps: ['TOTAL expands to (LIMIT + 2); rescanning expands LIMIT to 8.', 'The compiler sees 2 * (8 + 2). Parentheses preserve the grouping.'],
    mistakes: ['Do not write #define LIMIT = 8 or append a semicolon to a value macro.', 'A macro does not create typed storage or obey C block scope.'],
    best: 'Use clear names and parenthesize expression replacements. Prefer a typed constant when token substitution is not needed.',
    practice: 'Remove the parentheses from TOTAL, predict the new value, then compile and check.',
    viva: ['What does #undef do?', 'It removes the definition for subsequent preprocessing of the translation unit.'],
  },
  {
    id: 'pp-function-macros', title: 'Function-like Macros', difficulty: 'intermediate', aliases: ['function-like macro', 'macro parameters', 'macro arguments', 'square macro'],
    summary: 'A function-like macro uses arguments to form replacement tokens. Unlike a function it does not provide type-checked parameters or evaluate each argument exactly once.',
    syntax: '#define SQUARE(x) ((x) * (x))',
    code: String.raw`#include <stdio.h>
#define SQUARE(x) ((x) * (x))

int main(void) {
    int n = 3;
    printf("%d\n", SQUARE(n + 1));
    return 0;
}`, output: '16',
    steps: ['There must be no space between SQUARE and ( in the definition; a call can have whitespace before its opening parenthesis.', 'Substitution produces ((n + 1) * (n + 1)), which evaluates to 16.'],
    mistakes: ['SQUARE(i++) can have undefined behavior: the expansion modifies i twice without sequencing.', 'Without parentheses around x, a call with n + 1 expands with the wrong operator precedence.'],
    best: 'Prefer a static inline function for calculations when it meets your needs. Pass only side-effect-free expressions to macros that use an argument more than once.',
    practice: 'Write a C11 static inline int square(int x) and compare square(n + 1) with the macro.',
    viva: ['Why is a macro call not necessarily equivalent to a function call?', 'The preprocessor substitutes argument tokens. A parameter may appear zero, one or multiple times in the result.'],
  },
  {
    id: 'pp-conditional', title: 'Conditional Compilation: #if, #elif, #else, #endif', difficulty: 'intermediate',
    aliases: ['#if', '#elif', '#else', '#endif', 'conditional compilation', 'preprocessor branches'],
    summary: 'Conditional compilation includes only the selected group of tokens before the compiler sees the program.',
    syntax: '#if LEVEL >= 2\n/* first case */\n#elif LEVEL == 1\n/* next case */\n#else\n/* fallback */\n#endif',
    code: String.raw`#include <stdio.h>
#ifndef LEVEL
#define LEVEL 1
#endif

int main(void) {
#if LEVEL >= 2
    puts("Verbose");
#elif LEVEL == 1
    puts("Normal");
#else
    puts("Quiet");
#endif
    return 0;
}`, output: 'Normal', notes: 'With GCC, compile with -DLEVEL=2 for Verbose or -DLEVEL=0 for Quiet.',
    variants: [{ flags: ['-DLEVEL=2'], output: 'Verbose' }, { flags: ['-DLEVEL=0'], output: 'Quiet' }],
    steps: ['The preprocessor expands LEVEL and selects the first true branch.', 'Only the selected puts call is passed on to the compiler. A runtime variable cannot decide a #if branch.'],
    mistakes: ['Use #elif, not #else if, and close the group with #endif.', 'Do not test a C variable, enum constant, or sizeof in a preprocessor condition. Ordinary identifiers left after macro expansion evaluate as 0.'],
    best: 'Give build switches explicit defaults and test every supported configuration.',
    practice: 'Compile the example with gcc -std=c11 -DLEVEL=2 main.c. Which line now prints?',
    viva: ['What is the difference between #if and if?', '#if controls which source tokens are compiled. A C if selects a path when the program executes.'],
  },
  {
    id: 'pp-defined', title: 'Testing Macro Presence: #ifdef and #ifndef',
    aliases: ['#ifdef', '#ifndef', 'defined', '#if defined', 'macro existence'],
    summary: '#ifdef checks whether a macro is defined; #ifndef checks whether it is absent. The defined operator lets you combine presence tests in #if.',
    syntax: '#ifdef FEATURE\n/* present */\n#endif\n#ifndef FEATURE\n/* absent */\n#endif',
    code: String.raw`#include <stdio.h>
#ifndef FEATURE
#define FEATURE 0
#endif

int main(void) {
#if defined(FEATURE)
    puts("Defined");
#endif
#ifdef FEATURE
    puts("Present even at zero");
#endif
#if FEATURE
    puts("Enabled");
#endif
    return 0;
}`, output: 'Defined\nPresent even at zero',
    variants: [{ flags: ['-DFEATURE=1'], output: 'Defined\nPresent even at zero\nEnabled' }],
    steps: ['The default #ifndef block defines FEATURE as 0 only when no definition exists.', '#ifdef FEATURE and #if defined(FEATURE) test presence. #if FEATURE instead evaluates the expanded value.'],
    mistakes: ['A macro defined as 0 is still defined.', 'An empty macro can be tested for presence, but it is not a valid integer expression by itself.'],
    best: 'Use a consistent convention: either an on/off presence flag, or an explicitly numeric 0/1 flag.',
    practice: 'Rebuild with -DFEATURE=1. What changes? What would happen if you removed the default and tried no -D option?',
    viva: ['Is #ifdef F equivalent to #if F?', 'No. For #define F 0, the first is true and the second is false.'],
  },
  {
    id: 'pp-guards', title: 'Header Include Guards', difficulty: 'intermediate',
    aliases: ['include guards', 'header guard', 'multiple inclusion', '#pragma once'],
    summary: 'An include guard wraps a header body in a macro test so that repeat inclusions skip that body in the same translation unit.',
    syntax: '#ifndef BASECAMP_POINT_H\n#define BASECAMP_POINT_H\n/* header body */\n#endif',
    files: [{ name: 'point.h', code: String.raw`#ifndef BASECAMP_POINT_H
#define BASECAMP_POINT_H
struct Point { int x, y; };
#endif` }],
    code: String.raw`#include <stdio.h>
#include "point.h"
#include "point.h"

int main(void) {
    struct Point p = {3, 4};
    printf("%d,%d\n", p.x, p.y);
    return 0;
}`, output: '3,4',
    notes: 'Save point.h next to main.c. Compile main.c, not point.h.',
    steps: ['The first inclusion defines BASECAMP_POINT_H and introduces struct Point.', 'The second inclusion finds the guard already defined, so it skips the body. Each translation unit preprocesses independently.'],
    mistakes: ['Do not reuse another header’s guard macro.', 'A guard does not prevent separate .c files from each emitting the same external definition.'],
    best: 'Use a unique project-prefixed guard. Put ordinary external definitions in a .c file.',
    practice: 'Remove the guard in this two-include example and explain the redefinition diagnostic.',
    viva: ['Why use guards instead of relying on #pragma once?', 'The guard uses standard C directives. The once pragma is widely supported but not specified by ISO C.'],
  },
  {
    id: 'pp-predefined', title: 'Predefined Macros', difficulty: 'intermediate',
    aliases: ['__FILE__', '__LINE__', '__STDC__', '__STDC_VERSION__', '__DATE__', '__TIME__', '__func__'],
    summary: 'C supplies macros for source location, conformance and version, and translation date and time. They do not all expand to the same type.',
    syntax: '__FILE__\n__LINE__\n__STDC__\n__STDC_VERSION__\n__DATE__\n__TIME__',
    code: String.raw`#include <stdio.h>

int main(void) {
#line 20 "sample.c"
    printf("%s:%d\n", __FILE__, __LINE__);
    return 0;
}`, output: 'sample.c:20',
    steps: ['__FILE__ expands to a string literal; __LINE__ expands to a line number. #line provides a stable logical filename and number for this demonstration.', '__STDC__ is 1 in a conforming implementation; __STDC_VERSION__, where defined, identifies the standard revision (201112L for C11). __DATE__ and __TIME__ describe translation time, not runtime.'],
    mistakes: ['Do not redefine standard predefined macro names.', '__func__ is a predefined identifier inside functions in C99 and later, not a preprocessor macro.'],
    best: 'Use __FILE__ and __LINE__ for diagnostics. Guard optional version checks with defined(__STDC_VERSION__).',
    practice: 'Delete the #line directive and predict what name and line will now be printed.',
    viva: ['When does __TIME__ record its time?', 'During translation, not when the executable is run.'],
  },
  {
    id: 'pp-pitfalls', title: 'Macro Pitfalls and Best Practices', difficulty: 'intermediate',
    aliases: ['macro pitfalls', 'double evaluation', 'macro side effects', 'operator precedence macros', 'inline vs macro', 'do while zero macro'],
    summary: 'Macros can change precedence, evaluate arguments more than once, or expand into several statements. Choose the simplest type-safe tool that fits.',
    syntax: '#define EXAMPLE(x) ((x) + 1)\nstatic inline int next_value(int x) { return x + 1; }',
    code: String.raw`#include <stdio.h>
#define BAD_ADD_ONE(x) x + 1
#define ADD_ONE(x) ((x) + 1)
static inline int square(int x) { return x * x; }

int main(void) {
    int i = 3;
    printf("bad=%d good=%d\n", 2 * BAD_ADD_ONE(3), 2 * ADD_ONE(3));
    int result = square(i++);
    printf("square=%d i=%d\n", result, i);
    return 0;
}`, output: 'bad=7 good=8\nsquare=9 i=4',
    steps: ['The unparenthesized expansion becomes 2 * 3 + 1, unlike 2 * ((3) + 1).', 'square(i++) evaluates its single argument once; the function squares the value 3 and i becomes 4.'],
    mistakes: ['Parentheses fix grouping, not repeated evaluation.', 'Several naked statements in a macro can break if/else nesting. An unavoidable statement macro can use do { ... } while (0), without a semicolon in the definition.'],
    best: 'Use static inline for typed calculations; reserve macros for preprocessing or when token substitution is essential.',
    practice: 'Write an unsafe MAX(a,b) on paper. Trace MAX(i++,j) without running it, then replace it with a typed inline function.',
    viva: ['Does putting parentheses around an argument make it safe to pass i++?', 'No. If the parameter occurs twice in the replacement, i++ may still be evaluated more than once.'],
  },
];

const headings = ['Overview', 'Syntax', 'Worked Example', 'Common Mistakes and Best Practices', 'Practice and Viva'];
const preprocessorIds = preprocessorTopics.map(({ id }) => id);
export const preprocessorIndex = preprocessorTopics.map(({ id, title, summary, aliases, difficulty }) => ({
  id, title, type: 'lesson', category: 'Preprocessor', description: summary,
  keywords: ['preprocessor', ...aliases], aliases, tags: ['preprocessor', 'directive'],
  difficulty: difficulty || 'beginner', route: `/topic/${id}`, headings, content: summary,
  relatedIds: preprocessorIds.filter((other) => other !== id),
}));
