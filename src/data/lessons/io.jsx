/**
 * I/O Lessons
 * Covers: printf(), Format Specifiers, scanf(), Character Input/Output
 */

import {
  LessonSection,
  CodeExample,
  SyntaxBlock,
  KeyConcept,
  DefinitionBlock,
  RulesList,
  ComparisonTable,
  InfoCallout,
  WarningCallout,
  BestPracticesCallout,
  PracticeSection,
  VivaSection,
  DryRun,
  IncorrectCorrect,
} from '../../components/lesson';

function createLesson(topicId, sections) {
  return { topicId, sections };
}

/**
 * ==========================================
 * LESSON: printf() (func-printf)
 * ==========================================
 */
const printfSections = [
  {
    id: 'printf-basics',
    title: 'printf() Basics',
    content: (
      <>
        <DefinitionBlock
          term="printf"
          definition="Prints formatted output to stdout. Defined in <code>&lt;stdio.h&gt;</code>. Returns number of characters printed, or negative on error."
        />

        <SyntaxBlock title="printf Prototype">
{`#include <stdio.h>
int printf(const char *restrict format, ...);`}
        </SyntaxBlock>

        <KeyConcept>
          <code>format</code> string contains ordinary characters (copied verbatim) and <strong>conversion specifications</strong> starting with <code>%</code>.<br/>
          Each conversion spec matches a corresponding argument.
        </KeyConcept>

        <CodeExample
          title="Basic printf Usage"
          code={`#include <stdio.h>

int main(void) {
    int num = 42;
    float pi = 3.14159f;
    char c = 'A';
    const char *str = "Hello";

    // Basic format specifiers
    printf("Integer: %d\\n", num);
    printf("Float: %f\\n", pi);
    printf("Character: %c\\n", c);
    printf("String: %s\\n", str);

    // Multiple in one call
    printf("num=%d, pi=%.2f, c=%c\\n", num, pi, c);

    // Return value
    int printed = printf("This line has 23 chars\\n");
    printf("printf returned: %d\\n", printed);

    return 0;
}`}
          output={`Integer: 42
Float: 3.141590
Character: A
String: Hello
num=42, pi=3.14, c=A
This line has 23 chars
printf returned: 23`}
          explanation={
            <>
              <p><code>%d</code> for signed int, <code>%f</code> for float/double, <code>%c</code> for char, <code>%s</code> for string.</p>
              <p><code>%.2f</code> means 2 decimal places.</p>
              <p><code>printf</code> returns the number of characters printed (excluding null terminator).</p>
            </>
          }
        />
      </>
    ),
  },
  {
    id: 'format-specifiers',
    title: 'Complete Format Specifiers Reference',
    content: (
      <>
        <ComparisonTable
          title="Common printf Format Specifiers"
          headers={['Specifier', 'Type', 'Description', 'Example Output']}
          rows={[
            ['<code>%d</code>, <code>%i</code>', 'int', 'Signed decimal integer', '<code>42</code>, <code>-7</code>'],
            ['<code>%u</code>', 'unsigned int', 'Unsigned decimal integer', '<code>42</code>'],
            ['<code>%o</code>', 'unsigned int', 'Octal (no prefix)', '<code>52</code>'],
            ['<code>%x</code>, <code>%X</code>', 'unsigned int', 'Hexadecimal (lower/upper)', '<code>2a</code>, <code>2A</code>'],
            ['<code>%f</code>, <code>%F</code>', 'double', 'Fixed-point decimal', '<code>3.141593</code>'],
            ['<code>%e</code>, <code>%E</code>', 'double', 'Scientific notation', '<code>3.141593e+00</code>'],
            ['<code>%g</code>, <code>%G</code>', 'double', 'Shortest of %f/%e', '<code>3.14159</code>'],
            ['<code>%a</code>, <code>%A</code>', 'double', 'Hex floating-point (C99)', '<code>0x1.921fb5p+1</code>'],
            ['<code>%c</code>', 'int', 'Single character', '<code>A</code>'],
            ['<code>%s</code>', 'char*', 'Null-terminated string', '<code>Hello</code>'],
            ['<code>%p</code>', 'void*', 'Pointer address', '<code>0x7ffeefbff5a0</code>'],
            ['<code>%n</code>', 'int*', 'Writes chars printed so far', '(no output)'],
            ['<code>%%</code>', '—', 'Literal % character', '<code>%</code>'],
          ]}
        />

        <ComparisonTable
          title="Length Modifiers"
          headers={['Modifier', 'Applies To', 'Example', 'Meaning']}
          rows={[
            ['<code>hh</code>', 'd,i,o,u,x,X,n', '<code>%hhd</code>', 'signed char'],
            ['<code>h</code>', 'd,i,o,u,x,X,n', '<code>%hd</code>', 'short'],
            ['<code>l</code> (ell)', 'd,i,o,u,x,X,n', '<code>%ld</code>', 'long'],
            ['<code>ll</code>', 'd,i,o,u,x,X,n', '<code>%lld</code>', 'long long'],
            ['<code>j</code>', 'd,i,o,u,x,X,n', '<code>%jd</code>', 'intmax_t'],
            ['<code>z</code>', 'd,i,o,u,x,X,n', '<code>%zu</code>', 'size_t'],
            ['<code>t</code>', 'd,i,o,u,x,X,n', '<code>%td</code>', 'ptrdiff_t'],
            ['<code>L</code>', 'a,A,e,E,f,F,g,G', '<code>%Lf</code>', 'long double'],
          ]}
        />

        <CodeExample
          title="Format Specifier Examples"
          code={`#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>

int main(void) {
    int8_t i8 = -128;
    uint64_t u64 = 18446744073709551615ULL;
    size_t sz = sizeof(int);
    intmax_t im = INTMAX_MAX;
    long double ld = 3.14159265358979323846L;
    void *ptr = &sz;

    printf("int8_t: %hhd\\n", i8);
    printf("uint64_t: %" PRIu64 "\\n", u64);
    printf("size_t: %zu\\n", sz);
    printf("intmax_t: %" PRIdMAX "\\n", im);
    printf("long double: %Lf\\n", ld);
    printf("pointer: %p\\n", ptr);

    // Width and precision
    printf("\\nWidth: |%10d|\\n", 42);           // Right-aligned, width 10
    printf("Width left: |%-10d|\\n", 42);       // Left-aligned
    printf("Zero pad: %05d\\n", 42);            // 00042
    printf("Precision: %.3f\\n", 3.14159);      // 3.142
    printf("Width.prec: %8.2f\\n", 3.14159);    // Right-aligned width 8, 2 decimals

    return 0;
}`}
          output={`int8_t: -128
uint64_t: 18446744073709551615
size_t: 8
intmax_t: 9223372036854775807
long double: 3.141593
pointer: 0x7ffeefbff5a0

Width: |        42|
Width left: |42        |
Zero pad: 00042
Precision: 3.142
Width.prec:     3.14`}
          explanation={
            <>
              <p>Use <code>&lt;inttypes.h&gt;</code> macros (<code>PRIu64</code>, <code>PRIdMAX</code>) for portable fixed-width types.</p>
              <p><code>%zu</code> for <code>size_t</code> (result of <code>sizeof</code>).</p>
              <p>Width: minimum field width. Precision: digits after decimal (float) or max chars (string).</p>
              <p><code>%-10d</code> = left-align; <code>%05d</code> = zero-pad.</p>
            </>
          }
        />

        <WarningCallout title="Format String Mismatches = Undefined Behavior">
          <ul>
            <li><code>printf("%d", 3.14);</code> — passing double for %d</li>
            <li><code>printf("%s", 42);</code> — passing int for %s</li>
            <li><code>printf("%f", 42);</code> — passing int for %f</li>
            <li><code>printf(user_input);</code> — if user_input contains %, format string attack!</li>
          </ul>
          <p>Always enable <code>-Wformat</code> warnings.</p>
        </WarningCallout>
      </>
    ),
  },
  {
    id: 'printf-advanced',
    title: 'Advanced printf Features',
    content: (
      <>
        <CodeExample
          title="Advanced printf"
          code={`#include <stdio.h>

int main(void) {
    // %n - writes number of characters printed so far
    int count;
    printf("Hello%n World\\n", &count);
    printf("Characters before %%n: %d\\n", count);  // 5

    // * for dynamic width/precision
    int width = 10;
    int prec = 3;
    printf("%.*f\\n", prec, 3.14159);      // 3.142
    printf("%*d\\n", width, 42);           // width 10
    printf("%*.*f\\n", width, prec, 3.14); // width 10, prec 3

    // Flags
    printf("%+d\\n", 42);       // +42 (show sign)
    printf("% d\\n", 42);       //  42 (space for positive)
    printf("%#x\\n", 42);       // 0x2a (alternate form)
    printf("%#o\\n", 42);       // 052 (alternate form)
    printf("%#f\\n", 1.0);      // 1.000000 (force decimal point)

    return 0;
}`}
          output={`Hello World
Characters before %n: 5
3.142
        42
     3.140
+42
 42
0x2a
052
1.000000`}
          explanation={
            <>
              <p><code>%n</code> writes to an <code>int*</code> the number of chars printed so far — useful for formatting but dangerous (security risk if format string controlled by attacker).</p>
              <p><code>*</code> in format takes width/precision from next argument.</p>
              <p>Flags: <code>+</code> (always show sign), <code>space</code> (space for positive), <code>#</code> (alternate form), <code>0</code> (zero-pad), <code>-</code> (left-align).</p>
            </>
          }
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: scanf() (func-scanf)
 * ==========================================
 */
const scanfSections = [
  {
    id: 'scanf-basics',
    title: 'scanf() Basics',
    content: (
      <>
        <DefinitionBlock
          term="scanf"
          definition="Reads formatted input from stdin. Defined in <code>&lt;stdio.h&gt;</code>. Returns number of items successfully matched and assigned, or EOF on failure."
        />

        <SyntaxBlock title="scanf Prototype">
{`#include <stdio.h>
int scanf(const char *restrict format, ...);`}
        </SyntaxBlock>

        <KeyConcept>
          <strong>Critical:</strong> scanf requires <strong>addresses</strong> of variables (<code>&var</code>) to store input values.<br/>
          For strings (<code>%s</code>), the array name decays to pointer — no <code>&</code> needed.
        </KeyConcept>

        <CodeExample
          title="Basic scanf Usage"
          code={`#include <stdio.h>

int main(void) {
    int age;
    float height;
    char grade;
    char name[50];

    printf("Enter age: ");
    if (scanf("%d", &age) != 1) {
        printf("Invalid input\\n");
        return 1;
    }

    printf("Enter height: ");
    if (scanf("%f", &height) != 1) {
        printf("Invalid input\\n");
        return 1;
    }

    printf("Enter grade: ");
    scanf(" %c", &grade);  // Note: space before %c to skip whitespace!

    printf("Enter name: ");
    scanf("%49s", name);   // Width limit to prevent buffer overflow!

    printf("\\n--- Summary ---\\n");
    printf("Age: %d\\n", age);
    printf("Height: %.2f\\n", height);
    printf("Grade: %c\\n", grade);
    printf("Name: %s\\n", name);

    return 0;
}`}
          output={`Enter age: 25
Enter height: 5.9
Enter grade: A
Enter name: Alice

--- Summary ---
Age: 25
Height: 5.90
Grade: A
Name: Alice`}
          explanation={
            <>
              <p><code>&age</code> passes address of <code>age</code> so scanf can modify it.</p>
              <p><code>%49s</code> limits input to 49 chars + null terminator — prevents buffer overflow.</p>
              <p><code>" %c"</code> (space before %c) skips whitespace (including newline from previous input).</p>
              <p>Always check <code>scanf</code> return value — it returns number of successful conversions.</p>
            </>
          }
        />

        <WarningCallout title="Common scanf Mistakes">
          <ul>
            <li>Forgetting <code>&</code> for non-array variables: <code>scanf("%d", age)</code> — CRASH/UB</li>
            <li>Using <code>&</code> with <code>%s</code> on array: <code>scanf("%s", &name)</code> — wrong type</li>
            <li>No width limit on <code>%s</code>: <code>scanf("%s", buf)</code> — buffer overflow</li>
            <li>Not checking return value — invalid input leaves variables unmodified</li>
            <li>Leaving newline in buffer — next <code>%c</code> or <code>fgets</code> reads empty line</li>
          </ul>
        </WarningCallout>
      </>
    ),
  },
  {
    id: 'scanf-format-specifiers',
    title: 'scanf Format Specifiers',
    content: (
      <>
        <ComparisonTable
          title="scanf Format Specifiers (Key Differences from printf)"
          headers={['Specifier', 'Type', 'Argument', 'Notes']}
          rows={[
            ['<code>%d</code>, <code>%i</code>', 'int*', '<code>&var</code>', '<code>%i</code> auto-detects base (0x=hex, 0=oct)'],
            ['<code>%u</code>', 'unsigned int*', '<code>&var</code>', ''],
            ['<code>%f</code>, <code>%e</code>, <code>%g</code>', 'float*', '<code>&var</code>', 'All same for scanf (float*)'],
            ['<code>%lf</code>', 'double*', '<code>&var</code>', '<strong>Must use %lf for double!</strong>'],
            ['<code>%Lf</code>', 'long double*', '<code>&var</code>', ''],
            ['<code>%c</code>', 'char*', '<code>&var</code>', 'Reads single char including whitespace'],
            ['<code>%s</code>', 'char[]', '<code>var</code> (no &)', 'Stops at whitespace, adds null'],
            ['<code>%[...]</code>', 'char[]', '<code>var</code>', 'Scanset: reads chars in set'],
            ['<code>%p</code>', 'void**', '<code>&ptr</code>', 'Reads pointer (implementation-defined)'],
            ['<code>%n</code>', 'int*', '<code>&var</code>', 'Chars read so far'],
          ]}
        />

        <CodeExample
          title="scanf Specifier Examples"
          code={`#include <stdio.h>

int main(void) {
    // %i auto-detects base
    int a, b, c;
    printf("Enter decimal, hex (0x), octal (0): ");
    scanf("%i %i %i", &a, &b, &c);
    printf("a=%d, b=%d, c=%d\\n", a, b, c);

    // %lf for double (critical!)
    double d;
    printf("Enter double: ");
    scanf("%lf", &d);  // NOT %f!
    printf("d = %f\\n", d);

    // Scansets
    char line[100];
    printf("Enter line (stops at ';'): ");
    scanf("%99[^;]", line);  // Read until semicolon
    printf("Got: %s\\n", line);

    // %c with whitespace skipping
    char ch;
    printf("Enter char: ");
    scanf(" %c", &ch);  // Space skips newline from previous input
    printf("Char: '%c'\\n", ch);

    return 0;
}`}
          output={`Enter decimal, hex (0x), octal (0): 10 0x10 010
a=10, b=16, c=8
Enter double: 3.14159
d = 3.141590
Enter line (stops at ';'): Hello world;
Got: Hello world
Enter char: X
Char: 'X'}`}
          explanation={
            <>
              <p><code>%i</code> accepts decimal, hex (<code>0x</code>), octal (<code>0</code>).</p>
              <p><strong>%lf for double, %f for float</strong> — unlike printf where both work for double.</p>
              <p><code>%[^;]</code> is a scanset: reads everything NOT in the set (here, not semicolon).</p>
              <p><code>%99[^;]</code> limits to 99 chars + null.</p>
            </>
          }
        />

        <WarningCallout title="scanf Return Value Checking">
          <p>Always check return value:</p>
          <CodeExample
            title="Proper scanf Checking"
            code={`int result = scanf("%d %f", &i, &f);
if (result == 2) {
    // Both read successfully
} else if (result == EOF) {
    // End of file / input error
} else {
    // Partial match (result == 1 or 0)
    // Clear input buffer!
    int c;
    while ((c = getchar()) != '\\n' && c != EOF);
}`}
          />
        </WarningCallout>
      </>
    ),
  },
  {
    id: 'scanf-problems',
    title: 'scanf Common Problems and Solutions',
    content: (
      <>
        <LessonSection id="newline-problem" title="The Newline Problem" level={3}>
          <p>After <code>scanf("%d", &x)</code>, the newline <code>\\n</code> remains in the input buffer.</p>
          <p>Next <code>scanf("%c", &c)</code> or <code>fgets()</code> reads that newline immediately.</p>

          <CodeExample
            title="Newline Problem Demo"
            code={`#include <stdio.h>

int main(void) {
    int num;
    char ch;

    printf("Enter number: ");
    scanf("%d", &num);  // User types: 42\\n

    printf("Enter char: ");
    scanf("%c", &ch);   // Reads the leftover \\n !

    printf("num=%d, ch='%c' (ASCII %d)\\n", num, ch, ch);

    return 0;
}`}
            output={`Enter number: 42
Enter char: num=42, ch='
' (ASCII 10)`}
            explanation={
              <>
                <p>The <code>\\n</code> from the first input is consumed by <code>%c</code>.</p>
                <p>Fix: use <code>" %c"</code> (space before %c) or <code>getchar()</code> to consume newline.</p>
              </>
            }
          />
        </LessonSection>

        <LessonSection id="buffer-overflow" title="Buffer Overflow Prevention" level={3}>
          <CodeExample
            title="Safe String Input"
            code={`#include <stdio.h>

int main(void) {
    char buf[10];

    // UNSAFE - no limit
    // scanf("%s", buf);  // If input > 9 chars → buffer overflow!

    // SAFE - width limit (size - 1)
    printf("Enter up to 9 chars: ");
    scanf("%9s", buf);  // Reads at most 9 chars + null
    printf("You entered: %s\\n", buf);

    return 0;
}`}
            output={`Enter up to 9 chars: HelloWorld
You entered: HelloWorl`}
          />
        </LessonSection>

        <LessonSection id="better-alternatives" title="Better Alternatives to scanf" level={3}>
          <ComparisonTable
            title="Input Function Comparison"
            headers={['Function', 'Pros', 'Cons', 'Best For']}
            rows={[
              ['<code>scanf</code>', 'Formatted parsing', 'Buffer issues, newline problems', 'Simple numeric input'],
              ['<code>fgets</code>', 'Reads whole line, safe, keeps newline', 'Must parse manually', 'String/line input'],
              ['<code>getchar</code>', 'Single char, simple', 'No buffering control', 'Menu choices, single chars'],
              ['<code>getline</code> (POSIX)', 'Dynamic allocation', 'Not standard C', 'Arbitrary length lines'],
            ]}
          />

          <CodeExample
            title="Using fgets + sscanf (Recommended Pattern)"
            code={`#include <stdio.h>
#include <string.h>

int main(void) {
    char line[100];
    int age;
    float height;

    printf("Enter age and height: ");
    if (fgets(line, sizeof(line), stdin)) {
        // Remove trailing newline
        line[strcspn(line, "\\n")] = '\\0';

        // Parse with sscanf (same format as scanf, but from string)
        if (sscanf(line, "%d %f", &age, &height) == 2) {
            printf("Age: %d, Height: %.2f\\n", age, height);
        } else {
            printf("Invalid format\\n");
        }
    }

    return 0;
}`}
            output={`Enter age and height: 25 5.9
Age: 25, Height: 5.90`}
          />
        </LessonSection>
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: Character I/O (func-getchar, func-putchar, func-gets, func-puts)
 * ==========================================
 */
const charIOSections = [
  {
    id: 'getchar-putchar',
    title: 'getchar() and putchar()',
    content: (
      <>
        <ComparisonTable
          title="Character I/O Functions"
          headers={['Function', 'Prototype', 'Returns', 'Description']}
          rows={[
            ['<code>getchar</code>', '<code>int getchar(void)</code>', 'int (char as unsigned char, or EOF)', 'Reads one character from stdin'],
            ['<code>putchar</code>', '<code>int putchar(int c)</code>', 'int (character written, or EOF)', 'Writes one character to stdout'],
            ['<code>getc</code>', '<code>int getc(FILE *stream)</code>', 'int', 'Like getchar but from any stream'],
            ['<code>putc</code>', '<code>int putc(int c, FILE *stream)</code>', 'int', 'Like putchar but to any stream'],
          ]}
        />

        <KeyConcept>
          <code>getchar()</code> returns <code>int</code>, not <code>char</code> — must use <code>int</code> to distinguish <code>EOF</code> (typically -1) from valid character <code>\\xFF</code> (255).
        </KeyConcept>

        <CodeExample
          title="getchar/putchar Examples"
          code={`#include <stdio.h>

int main(void) {
    int c;

    long count = 0;
    while ((c = getchar()) != EOF) {
        if (putchar(c) == EOF) return 1;
        ++count;
    }
    if (ferror(stdin)) return 1;
    printf("Characters read: %ld\\n", count);

    return 0;
}`}
          notes="Pipe a line containing Hello followed by a newline into stdin. Both the five letters and the newline count."
          output={`Hello
Characters read: 6`}
          explanation={
            <>
              <p><code>int c</code> — NOT <code>char c</code>! <code>EOF</code> may not be representable in <code>char</code>; narrowing can lose the distinction between a valid byte and EOF.</p>
              <p><code>(c = getchar()) != EOF</code> is the standard idiom.</p>
              <p><code>putchar(c)</code> writes the character; returns the character or <code>EOF</code> on error.</p>
            </>
          }
        />

        <CodeExample
          title="Copy File with getchar/putchar"
          code={`#include <stdio.h>

int main(void) {
    int c;
    while ((c = getchar()) != EOF) {
        if (putchar(c) == EOF) {
            perror("putchar failed");
            return 1;
        }
    }
    if (ferror(stdin)) {
        perror("getchar failed");
        return 1;
    }
    return 0;
}`}
          language="c"
          explanation={
            <>
              <p>This program copies standard input to standard output. Redirect input/output at the command line to connect it to files.</p>
              <p>Checks both <code>ferror(stdin)</code> and <code>putchar</code> return for robustness.</p>
            </>
          }
        />
      </>
    ),
  },
  {
    id: 'gets-fgets-puts',
    title: 'gets(), fgets(), puts(), fputs()',
    content: (
      <>
        <WarningCallout title="NEVER USE gets()">
          <p><code>gets()</code> was removed in C11 (deprecated in C99). It has NO buffer size limit — can overflow the caller’s buffer.</p>
          <p>Use <code>fgets()</code> instead.</p>
        </WarningCallout>

        <ComparisonTable
          title="Line Input Functions"
          headers={['Function', 'Prototype', 'Stops At', 'Newline Handling', 'Safe?']}
          rows={[
            ['<code>gets</code>', '<code>char *gets(char *s)</code> (REMOVED)', 'Newline or EOF', 'Discards newline', 'NO — removed'],
            ['<code>fgets</code>', '<code>char *fgets(char *s, int n, FILE *stream)</code>', 'Newline, n-1 chars, or EOF', 'Keeps newline', 'YES'],
            ['<code>gets_s</code>', '<code>char *gets_s(char *s, rsize_t n)</code> (C11 Annex K)', 'Newline or n-1 chars', 'Discards newline', 'Optional (Annex K)'],
          ]}
        />

        <CodeExample
          title="fgets() Examples"
          code={`#include <stdio.h>
#include <string.h>

int main(void) {
    char line[100];

    printf("Enter a line: ");
    if (fgets(line, sizeof(line), stdin)) {
        printf("Raw (with newline): ");
        fputs(line, stdout);  // fputs doesn't add extra newline

        // Remove newline if present
        line[strcspn(line, "\\n")] = '\\0';
        printf("Without newline: %s\\n", line);
        printf("Length: %zu\\n", strlen(line));
    }

    // fgets with file
    FILE *fp = fopen("test.txt", "r");
    if (fp) {
        while (fgets(line, sizeof(line), fp)) {
            printf("File line: %s", line);  // line already has newline
        }
        fclose(fp);
    }

    return 0;
}`}
          output={`Enter a line: Hello World
Raw (with newline): Hello World
Without newline: Hello World
Length: 11`}
          explanation={
            <>
              <p><code>fgets</code> reads up to <code>n-1</code> chars, stops at newline (includes it), or EOF.</p>
              <p>Always check return value — <code>NULL</code> on EOF/error.</p>
              <p><code>strcspn(line, "\\n")</code> finds first newline position (or length if none).</p>
              <p><code>fputs</code> writes string without adding newline (unlike <code>puts</code>).</p>
            </>
          }
        />

        <CodeExample
          title="puts() and fputs()"
          code={`#include <stdio.h>

int main(void) {
    const char *msg = "Hello";

    puts(msg);        // Prints "Hello\\n" (adds newline)
    fputs(msg, stdout); // Prints "Hello" (no newline)
    putchar('\\n');

    // fputs to file
    FILE *fp = fopen("output.txt", "w");
    if (fp) {
        fputs("Line 1\\n", fp);
        fputs("Line 2\\n", fp);
        fclose(fp);
    }

    return 0;
}`}
          output={`Hello
Hello
`}
          explanation={
            <>
              <p><code>puts</code> = <code>fputs</code> + newline.</p>
              <p><code>puts</code> returns non-negative on success, <code>EOF</code> on error.</p>
            </>
          }
        />
      </>
    ),
  },
];

/**
 * Export all I/O lessons
 */
export const ioLessons = {
  // printf
  'func-printf': createLesson('func-printf', printfSections),

  // Format specifiers
  'fmt-specifiers': createLesson('fmt-specifiers', printfSections),  // Same content

  // scanf
  'func-scanf': createLesson('func-scanf', scanfSections),

  // Character I/O
  'func-getchar': createLesson('func-getchar', charIOSections.slice(0, 1)),
  'func-putchar': createLesson('func-putchar', charIOSections),
  'func-fgets': createLesson('func-fgets', charIOSections),
  'func-puts': createLesson('func-puts', charIOSections),
};