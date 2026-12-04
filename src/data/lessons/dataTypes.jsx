/**
 * Data Type Lessons
 * Covers: Variables, Constants, Literals, Basic Data Types, Integer Types,
 * Floating-point types, char, void, signed/unsigned, short/long/long long,
 * sizeof, Type Conversion, Implicit Conversion, Explicit Casting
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
 * LESSON: Variables (kw-int, kw-float, etc.)
 * ==========================================
 */
const variablesSections = [
  {
    id: 'what-are-variables',
    title: 'What Are Variables?',
    content: (
      <>
        <DefinitionBlock
          term="Variable"
          definition="A named storage location in memory that holds a value which can be changed during program execution. Each variable has a type, a name, a value, and an address."
        />
        <KeyConcept>
          <strong>Declaration</strong> tells the compiler the variable's type and name (allocates no storage for extern).<br/>
          <strong>Definition</strong> allocates storage and optionally initializes.<br/>
          In C, a definition is also a declaration.
        </KeyConcept>

        <SyntaxBlock title="Variable Declaration Syntax">
{`type name;              // Declaration (also definition if not extern)
type name = value;        // Definition with initialization
type name1, name2, ...;   // Multiple variables of same type`}
        </SyntaxBlock>

        <CodeExample
          title="Declaring and Initializing Variables"
          code={`#include <stdio.h>

int main(void) {
    // Declaration + initialization
    int age = 25;
    float height = 5.9f;
    char grade = 'A';
    double pi = 3.14159265359;

    // Declaration then assignment
    int score;
    score = 95;

    // Multiple declarations
    int x = 1, y = 2, z = 3;

    printf("Age: %d\\n", age);
    printf("Height: %.1f\\n", height);
    printf("Grade: %c\\n", grade);
    printf("Pi: %.5f\\n", pi);
    printf("Score: %d\\n", score);
    printf("x=%d, y=%d, z=%d\\n", x, y, z);

    return 0;
}`}
          output={`Age: 25
Height: 5.9
Grade: A
Pi: 3.14159
Score: 95
x=1, y=2, z=3`}
          explanation={
            <>
              <p>Variables must be declared before use (C89 required at block start; C99+ allows anywhere).</p>
              <p>The <code>f</code> suffix on <code>5.9f</code> makes it a <code>float</code> literal; without it, it's <code>double</code>.</p>
              <p><code>char</code> uses single quotes; strings use double quotes.</p>
            </>
          }
        />
      </>
    ),
  },
  {
    id: 'variable-scope-lifetime',
    title: 'Scope and Lifetime',
    content: (
      <>
        <ComparisonTable
          title="Variable Scope and Lifetime"
          headers={['Storage Class', 'Scope', 'Lifetime', 'Default Initial Value']}
          rows={[
            ['auto (local)', 'Block', 'Block execution', 'Indeterminate (garbage)'],
            ['register', 'Block', 'Block execution', 'Indeterminate'],
            ['static (local)', 'Block', 'Program', 'Zero-initialized'],
            ['static (global)', 'File', 'Program', 'Zero-initialized'],
            ['extern (global)', 'File (multi-file)', 'Program', 'Zero-initialized'],
          ]}
        />

        <CodeExample
          title="Local vs Static Local"
          code={`#include <stdio.h>

void counter_auto(void) {
    int count = 0;        // Auto (default)
    count++;
    printf("auto: %d\\n", count);
}

void counter_static(void) {
    static int count = 0; // Static local
    count++;
    printf("static: %d\\n", count);
}

int main(void) {
    printf("Auto storage:\\n");
    counter_auto();  // 1
    counter_auto();  // 1 (re-initialized each call)
    counter_auto();  // 1

    printf("\\nStatic storage:\\n");
    counter_static(); // 1
    counter_static(); // 2 (retains value)
    counter_static(); // 3

    return 0;
}`}
          output={`Auto storage:
auto: 1
auto: 1
auto: 1

Static storage:
static: 1
static: 2
static: 3`}
          explanation={
            <>
              <p><code>auto</code> variables are created and destroyed each function call.</p>
              <p><code>static</code> local variables are initialized once and retain their value between calls.</p>
              <p>Both have block scope (visible only inside their function).</p>
            </>
          }
        />
      </>
    ),
  },
  {
    id: 'changing-values',
    title: 'Changing Variable Values',
    content: (
      <>
        <CodeExample
          title="Modifying Variables"
          code={`#include <stdio.h>

int main(void) {
    int x = 10;
    printf("Initial: x = %d\\n", x);

    x = 20;           // Direct assignment
    printf("After x = 20: x = %d\\n", x);

    x = x + 5;        // Using current value
    printf("After x = x + 5: x = %d\\n", x);

    x += 3;           // Compound assignment
    printf("After x += 3: x = %d\\n", x);

    x++;              // Postfix increment
    printf("After x++: x = %d\\n", x);

    ++x;              // Prefix increment
    printf("After ++x: x = %d\\n", x);

    return 0;
}`}
          output={`Initial: x = 10
After x = 20: x = 20
After x = x + 5: x = 25
After x += 3: x = 28
After x++: x = 29
After ++x: x = 30`}
          explanation={
            <>
              <p>Variables can be reassigned any number of times.</p>
              <p><code>x = x + 5</code> reads the current value, adds 5, then stores back.</p>
              <p><code>x++</code> and <code>++x</code> both increment, but differ in expression value (covered in operators lesson).</p>
            </>
          }
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: Constants (kw-const, kw-enum)
 * ==========================================
 */
const constantsSections = [
  {
    id: 'const-qualifier',
    title: 'The const Qualifier',
    content: (
      <>
        <DefinitionBlock
          term="const"
          definition="A type qualifier that indicates a variable's value should not be modified after initialization. The compiler may place it in read-only memory."
        />
        <SyntaxBlock title="const Syntax">
{`const type name = value;      // Read-only variable
type const name = value;        // Equivalent (less common)
const int *ptr;                 // Pointer to const int
int *const ptr;                 // Const pointer to int
const int *const ptr;           // Const pointer to const int`}
        </SyntaxBlock>

        <CodeExample
          title="const Examples"
          code={`#include <stdio.h>

int main(void) {
    const int MAX_USERS = 100;
    const float PI = 3.14159f;

    // MAX_USERS = 200;  // Compile error: assignment of read-only variable

    const int *ptr = &MAX_USERS;
    // *ptr = 50;        // Error: cannot modify through pointer to const

    int x = 10;
    int *const const_ptr = &x;  // Const pointer
    *const_ptr = 20;            // OK: can modify value
    // const_ptr = &y;           // Error: cannot change pointer

    printf("MAX_USERS: %d\\n", MAX_USERS);
    printf("PI: %.5f\\n", PI);
    printf("x via const_ptr: %d\\n", *const_ptr);

    return 0;
}`}
          output={`MAX_USERS: 100
PI: 3.14159
x via const_ptr: 20`}
          explanation={
            <>
              <p><code>const</code> on the left of <code>*</code> applies to the pointed-to type (pointer to const).</p>
              <p><code>const</code> on the right of <code>*</code> applies to the pointer itself (const pointer).</p>
              <p>Read declarations right-to-left: <code>int *const ptr</code> = "ptr is a const pointer to int".</p>
            </>
          }
        />

        <BestPracticesCallout>
          <ul>
            <li>Use <code>const</code> by default for variables that shouldn't change</li>
            <li>Use <code>const</code> for function parameters that shouldn't be modified</li>
            <li><code>const</code> helps compiler optimize and catches accidental modifications</li>
            <li>For a compile-time array size, use <code>enum &#123; SIZE = 100 &#125;;</code> or a macro. In C, a <code>const int</code> object alone is not an integer constant expression.</li>
          </ul>
        </BestPracticesCallout>
      </>
    ),
  },
  {
    id: 'enum',
    title: 'Enumeration Constants (enum)',
    content: (
      <>
        <DefinitionBlock
          term="enum"
          definition="A user-defined type consisting of a set of named integer constants. Provides type-safe symbolic constants."
        />
        <SyntaxBlock title="enum Syntax">
{`enum tag { name1, name2, ... };           // Declaration
enum tag variable;                          // Variable of enum type
enum { name1 = value, name2 = value };      // Anonymous enum, explicit values`}
        </SyntaxBlock>

        <CodeExample
          title="enum Examples"
          code={`#include <stdio.h>

enum Weekday { MON = 1, TUE, WED, THU, FRI, SAT, SUN };
enum Color { RED, GREEN, BLUE };  // RED=0, GREEN=1, BLUE=2
enum { FALSE, TRUE };             // Anonymous enum

int main(void) {
    enum Weekday today = WED;
    enum Color favorite = BLUE;

    printf("Today is day %d\\n", today);      // 3
    printf("Favorite color value: %d\\n", favorite);  // 2

    // Enums are integers - can use in arithmetic
    enum Weekday tomorrow = today + 1;
    printf("Tomorrow: %d\\n", tomorrow);      // 4

    // But no type safety - this compiles (bad practice)
    // enum Color c = today;  // Warning: assignment from incompatible pointer type

    return 0;
}`}
          output={`Today is day 3
Favorite color value: 2
Tomorrow: 4`}
          explanation={
            <>
              <p>If no value is assigned, the first enumerator is 0, each subsequent is +1.</p>
              <p>Explicit values can be any integer expression; subsequent ones continue from there.</p>
              <p>Enums are essentially <code>int</code> — no strong type safety in C (unlike C++).</p>
            </>
          }
        />

        <ComparisonTable
          title="const vs enum vs #define"
          headers={['Feature', 'const', 'enum', '#define']}
          rows={[
            ['Type safety', 'Yes', 'Partial (int)', 'No'],
            ['Scope', 'Block/File', 'Block/File', 'File (global)'],
            ['Debugger visible', 'Yes', 'Yes', 'No (preprocessor)'],
            ['Addressable', 'Yes', 'No (rvalue)', 'No'],
            ['Can take address', 'Yes', 'No', 'No'],
            ['Best for', 'Variables, parameters', 'Related constant groups', 'Simple macros, conditional compilation'],
          ]}
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: Literals (literals)
 * ==========================================
 */
const literalsSections = [
  {
    id: 'what-are-literals',
    title: 'What Are Literals?',
    content: (
      <>
        <DefinitionBlock
          term="Literal (Constant Expression)"
          definition="A fixed value written directly in source code. Literals have types based on their form and suffixes."
        />
        <KeyConcept>
          Literals are <strong>rvalues</strong> — they don't have addresses and cannot appear on the left side of assignment.
        </KeyConcept>

        <ComparisonTable
          title="C Literal Types and Suffixes"
          headers={['Category', 'Form', 'Type', 'Suffixes']}
          rows={[
            ['Integer', '<code>42</code>', 'int', '<code>u/U</code>, <code>l/L</code>, <code>ll/LL</code>'],
            ['Integer', '<code>052</code> (leading 0)', 'int (octal)', '<code>u/U</code>, <code>l/L</code>'],
            ['Integer', '<code>0x2A</code> (0x prefix)', 'int (hex)', '<code>u/U</code>, <code>l/L</code>'],
            ['Floating', '<code>3.14</code>', 'double', '<code>f/F</code>, <code>l/L</code>'],
            ['Floating', '<code>3.14f</code>', 'float', '—'],
            ['Floating', '<code>3.14L</code>', 'long double', '—'],
            ['Character', '<code>\'A\'</code>', 'int', '<code>u/U</code>, <code>l/L</code> (C11)'],
            ['Character', '<code>L\'A\'</code>', 'wchar_t', '—'],
            ['String', '<code>"hello"</code>', 'char[]', '<code>u8</code>, <code>u</code>, <code>U</code>, <code>L</code>'],
            ['Boolean', '<code>true</code>, <code>false</code>', 'bool (C23)', '<code>&lt;stdbool.h&gt;</code>'],
          ]}
        />
      </>
    ),
  },
  {
    id: 'escape-sequences',
    title: 'Escape Sequences in Character/String Literals',
    content: (
      <>
        <ComparisonTable
          title="Common Escape Sequences"
          headers={['Escape', 'Meaning', 'ASCII/Hex']}
          rows={[
            ['<code>\\n</code>', 'Newline (LF)', '10 / 0x0A'],
            ['<code>\\t</code>', 'Horizontal tab', '9 / 0x09'],
            ['<code>\\r</code>', 'Carriage return', '13 / 0x0D'],
            ['<code>\\b</code>', 'Backspace', '8 / 0x08'],
            ['<code>\\f</code>', 'Form feed', '12 / 0x0C'],
            ['<code>\\v</code>', 'Vertical tab', '11 / 0x0B'],
            ['<code>\\\\</code>', 'Backslash', '92 / 0x5C'],
            ['<code>\\\"</code>', 'Double quote', '34 / 0x22'],
            ['<code>\\\'</code>', 'Single quote', '39 / 0x27'],
            ['<code>\\?</code>', 'Question mark', '63 / 0x3F'],
            ['<code>\\0</code>', 'Null character', '0 / 0x00'],
            ['<code>\\xHH</code>', 'Hex value', 'e.g., <code>\\x41</code> = \'A\''],
            ['<code>\\ooo</code>', 'Octal value', 'e.g., <code>\\101</code> = \'A\''],
          ]}
        />

        <CodeExample
          title="Escape Sequence Examples"
          code={`#include <stdio.h>

int main(void) {
    printf("Line 1\\nLine 2\\n");
    printf("Tab:\\tColumn1\\tColumn2\\n");
    printf("Quote: \\"Hello\\"\\n");
    printf("Backslash: C:\\\\Windows\\\\System32\\n");
    printf("Hex: \\x48\\x65\\x6C\\x6C\\x6F = Hello\\n");
    printf("Octal: \\110\\145\\154\\154\\157 = Hello\\n");
    printf("Unicode: \\u0048\\u0065\\u006C\\u006C\\u006F = Hello\\n");

    // String concatenation (adjacent literals)
    printf("This is a " "single string " "split across lines.\\n");

    return 0;
}`}
          output={`Line 1
Line 2
Tab:	Column1	Column2
Quote: "Hello"
Backslash: C:\Windows\System32
Hex: Hello = Hello
Octal: Hello = Hello
Unicode: Hello = Hello
This is a single string split across lines.`}
          explanation={
            <>
              <p>Adjacent string literals are concatenated by the compiler (translation phase 6).</p>
              <p><code>\\xHH</code> takes 1+ hex digits; <code>\\ooo</code> takes 1-3 octal digits.</p>
              <p><code>\\uXXXX</code> and <code>\\UXXXXXXXX</code> are universal character names (C99).</p>
            </>
          }
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: Basic Data Types (kw-int, kw-float, kw-char, kw-double, kw-void)
 * ==========================================
 */
const basicDataTypesSections = [
  {
    id: 'overview',
    title: 'Basic Data Types Overview',
    content: (
      <>
        <KeyConcept>
          C has <strong>5 fundamental types</strong> (keyword categories): <code>int</code>, <code>char</code>, <code>float</code>, <code>double</code>, <code>void</code>.<br/>
          Everything else is derived from these (arrays, pointers, structures, unions, enums).
        </KeyConcept>

        <ComparisonTable
          title="Fundamental Types Summary"
          headers={['Keyword', 'Meaning', 'Typical Size', 'Typical Range', 'Format Specifier']}
          rows={[
            ['<code>int</code>', 'Signed integer', '4 bytes', '−2,147,483,648 to 2,147,483,647', '<code>%d</code>, <code>%i</code>'],
            ['<code>unsigned int</code>', 'Unsigned integer', '4 bytes', '0 to 4,294,967,295', '<code>%u</code>'],
            ['<code>char</code>', 'Character / small int', '1 byte', '−128 to 127 (signed) or 0 to 255 (unsigned)', '<code>%c</code> (char), <code>%hhd</code> (int)'],
            ['<code>float</code>', 'Single-precision float', '4 bytes', '±3.4E−38 to ±3.4E+38 (~7 digits)', '<code>%f</code>, <code>%e</code>, <code>%g</code>'],
            ['<code>double</code>', 'Double-precision float', '8 bytes', '±1.7E−308 to ±1.7E+308 (~15 digits)', '<code>%f</code>, <code>%e</code>, <code>%g</code> (printf), <code>%lf</code> (scanf)'],
            ['<code>void</code>', 'No type / incomplete', 'N/A', 'N/A', 'N/A'],
          ]}
        />

        <InfoCallout title="Sizes Are Implementation-Defined">
          <p>The C standard specifies <strong>minimum ranges</strong>, not exact sizes. Use <code>sizeof</code> and <code>&lt;limits.h&gt;</code>/<code>&lt;float.h&gt;</code> for actual values.</p>
          <p>On 64-bit systems: <code>int</code> is typically 4 bytes, <code>long</code> may be 4 or 8, <code>pointer</code> is 8.</p>
        </InfoCallout>
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: Integer Types (kw-int, kw-short, kw-long, kw-long-long, kw-signed, kw-unsigned)
 * ==========================================
 */
const integerTypesSections = [
  {
    id: 'integer-type-hierarchy',
    title: 'Integer Type Hierarchy',
    content: (
      <>
        <ComparisonTable
          title="Standard Integer Types (C99+)"
          headers={['Type', 'Minimum Size', 'Minimum Range', 'Header', 'Format (printf/scanf)']}
          rows={[
            ['<code>signed char</code>', '8 bits', '−127 to +127', '<stdint.h>', '<code>%hhd</code> / <code>%hhi</code>'],
            ['<code>unsigned char</code>', '8 bits', '0 to 255', '<stdint.h>', '<code>%hhu</code>'],
            ['<code>short</code> / <code>short int</code>', '16 bits', '−32,767 to +32,767', 'built-in', '<code>%hd</code> / <code>%hi</code>'],
            ['<code>unsigned short</code>', '16 bits', '0 to 65,535', 'built-in', '<code>%hu</code>'],
            ['<code>int</code> / <code>signed int</code>', '16 bits', '−32,767 to +32,767', 'built-in', '<code>%d</code> / <code>%i</code>'],
            ['<code>unsigned int</code>', '16 bits', '0 to 65,535', 'built-in', '<code>%u</code>'],
            ['<code>long</code> / <code>long int</code>', '32 bits', '−2,147,483,647 to +2,147,483,647', 'built-in', '<code>%ld</code> / <code>%li</code>'],
            ['<code>unsigned long</code>', '32 bits', '0 to 4,294,967,295', 'built-in', '<code>%lu</code>'],
            ['<code>long long</code> / <code>long long int</code>', '64 bits', '−9,223,372,036,854,775,807 to +9,223,372,036,854,775,807', 'C99 built-in', '<code>%lld</code> / <code>%lli</code>'],
            ['<code>unsigned long long</code>', '64 bits', '0 to 18,446,744,073,709,551,615', 'C99 built-in', '<code>%llu</code>'],
          ]}
        />

        <KeyConcept>
          <strong>Rank (width):</strong> <code>long long ≥ long ≥ int ≥ short ≥ signed char</code><br/>
          The standard guarantees: <code>sizeof(char) ≤ sizeof(short) ≤ sizeof(int) ≤ sizeof(long) ≤ sizeof(long long)</code>
        </KeyConcept>
      </>
    ),
  },
  {
    id: 'exact-width-types',
    title: 'Exact-Width Types (<stdint.h>)',
    content: (
      <>
        <InfoCallout>
          <p>C99 introduced <code>&lt;stdint.h&gt;</code> for portable exact-width types. Use these when size matters (network protocols, file formats, hardware registers).</p>
        </InfoCallout>

        <ComparisonTable
          title="Exact-Width Integer Types"
          headers={['Category', 'Types', 'Description']}
          rows={[
            ['Exact width', '<code>int8_t, int16_t, int32_t, int64_t</code>', 'Exactly N bits, two\'s complement'],
            ['', '<code>uint8_t, uint16_t, uint32_t, uint64_t</code>', 'Exactly N bits, unsigned'],
            ['Minimum width', '<code>int_least8_t, int_least16_t...</code>', 'At least N bits, fastest available'],
            ['Fastest minimum', '<code>int_fast8_t, int_fast16_t...</code>', 'At least N bits, fastest for CPU'],
            ['Pointer width', '<code>intptr_t, uintptr_t</code>', 'Can hold a pointer (for pointer arithmetic)'],
            ['Maximum width', '<code>intmax_t, uintmax_t</code>', 'Largest supported integer type'],
          ]}
        />

        <CodeExample
          title="Using stdint.h Types"
          code={`#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>  // For PRIu32, PRId64 macros

int main(void) {
    int32_t exact_32bit = -2147483648;
    uint64_t big_unsigned = 18446744073709551615ULL;
    intptr_t ptr_sized = 0;

    // Use PRI macros for portable format specifiers
    printf("int32_t: %" PRId32 "\\n", exact_32bit);
    printf("uint64_t: %" PRIu64 "\\n", big_unsigned);
    printf("intptr_t size: %zu bytes\\n", sizeof(intptr_t));

    return 0;
}`}
          output={`int32_t: -2147483648
uint64_t: 18446744073709551615
intptr_t size: 8 bytes`}
          explanation={
            <>
              <p><code>&lt;inttypes.h&gt;</code> provides <code>PRId32</code>, <code>PRIu64</code>, etc. macros for portable format strings.</p>
              <p>Suffix <code>ULL</code> ensures the literal is <code>unsigned long long</code>.</p>
            </>
          }
        />
      </>
    ),
  },
  {
    id: 'signed-unsigned',
    title: 'Signed vs Unsigned Integers',
    content: (
      <>
        <KeyConcept>
          <strong>Signed</strong> uses two's complement: one bit for sign, remaining for magnitude.<br/>
          <strong>Unsigned</strong> uses all bits for magnitude: modulo 2^N arithmetic.
        </KeyConcept>

        <CodeExample
          title="Signed vs Unsigned Behavior"
          code={`#include <stdio.h>
#include <limits.h>

int main(void) {
    signed int si = -1;
    unsigned int ui = 4294967295U;  // UINT_MAX

    printf("signed int -1: %d (0x%X)\\n", si, si);
    printf("unsigned int UINT_MAX: %u (0x%X)\\n", ui, ui);

    // Implicit conversion: signed → unsigned in expressions
    int a = -1;
    unsigned int b = 1;
    printf("-1 + 1u = %u\\n", a + b);  // a converted to unsigned!

    // Comparison trap
    if (-1 < 1u) {
        printf("-1 < 1u is TRUE (because -1 becomes huge unsigned)\\n");
    }

    return 0;
}`}
          output={`signed int -1: -1 (0xFFFFFFFF)
unsigned int UINT_MAX: 4294967295 (0xFFFFFFFF)
-1 + 1u = 0
-1 < 1u is TRUE (because -1 becomes huge unsigned)`}
          explanation={
            <>
              <p>When signed and unsigned mix in an expression, the signed is converted to unsigned (usual arithmetic conversions).</p>
              <p><code>-1</code> as unsigned 32-bit = <code>4,294,967,295</code> (all bits 1).</p>
              <p><strong>Never compare signed with unsigned</strong> without explicit casting.</p>
            </>
          }
        />

        <WarningCallout title="Common Signed/Unsigned Bugs">
          <ul>
            <li><code>{'for (unsigned i = n; i >= 0; i--)'}</code> — infinite loop (i &gt;= 0 always true)</li>
            <li><code>{'if (len < 0)'}</code> where <code>len</code> is <code>size_t</code> — always false</li>
            <li>Array indexing with signed index compared to unsigned size</li>
          </ul>
        </WarningCallout>
      </>
    ),
  },
  {
    id: 'short-long-longlong',
    title: 'short, long, long long',
    content: (
      <>
        <SyntaxBlock title="Integer Type Specifiers">
{`short              // short int
short int
long               // long int
long int
long long          // long long int (C99)
long long int

// With signed/unsigned
signed short
unsigned short
signed long
unsigned long
signed long long
unsigned long long`}
        </SyntaxBlock>

        <CodeExample
          title="Size and Range of Integer Types"
          code={`#include <stdio.h>
#include <limits.h>

int main(void) {
    printf("=== Sizes (bytes) ===\\n");
    printf("char: %zu\\n", sizeof(char));
    printf("short: %zu\\n", sizeof(short));
    printf("int: %zu\\n", sizeof(int));
    printf("long: %zu\\n", sizeof(long));
    printf("long long: %zu\\n", sizeof(long long));
    printf("pointer: %zu\\n", sizeof(void*));

    printf("\\n=== Ranges (from limits.h) ===\\n");
    printf("INT_MIN: %d\\n", INT_MIN);
    printf("INT_MAX: %d\\n", INT_MAX);
    printf("UINT_MAX: %u\\n", UINT_MAX);
    printf("LONG_MIN: %ld\\n", LONG_MIN);
    printf("LONG_MAX: %ld\\n", LONG_MAX);
    printf("LLONG_MIN: %lld\\n", LLONG_MIN);
    printf("LLONG_MAX: %lld\\n", LLONG_MAX);

    return 0;
}`}
          output={`=== Sizes (bytes) ===
char: 1
short: 2
int: 4
long: 8
long long: 8
pointer: 8

=== Ranges (from limits.h) ===
INT_MIN: -2147483648
INT_MAX: 2147483647
UINT_MAX: 4294967295
LONG_MIN: -9223372036854775808
LONG_MAX: 9223372036854775807
LLONG_MIN: -9223372036854775808
LLONG_MAX: 9223372036854775807`}
          explanation={
            <>
              <p>On this 64-bit system, <code>long</code> and <code>long long</code> are both 8 bytes.</p>
              <p>On Windows 64-bit, <code>long</code> is typically 4 bytes (LLP64 model).</p>
              <p>Use <code>sizeof</code> and <code>&lt;limits.h&gt;</code> for portable code.</p>
            </>
          }
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: Floating-Point Types (kw-float, kw-double)
 * ==========================================
 */
const floatingPointSections = [
  {
    id: 'float-vs-double',
    title: 'float vs double',
    content: (
      <>
        <ComparisonTable
          title="float vs double"
          headers={['Property', 'float (single)', 'double (double)']}
          rows={[
            ['Standard', 'IEEE 754 binary32', 'IEEE 754 binary64'],
            ['Size', '4 bytes (32 bits)', '8 bytes (64 bits)'],
            ['Precision', '~7 decimal digits', '~15 decimal digits'],
            ['Exponent range', '±38 (approx)', '±308 (approx)'],
            ['Min positive normal', '1.18e-38', '2.23e-308'],
            ['Max finite', '3.40e+38', '1.80e+308'],
            ['Epsilon (unit roundoff)', '1.19e-07', '2.22e-16'],
            ['Format (printf)', '<code>%f, %e, %g</code>', '<code>%f, %e, %g</code> (also <code>%lf</code>)'],
            ['Format (scanf)', '<code>%f</code>', '<code>%lf</code>'],
          ]}
        />

        <CodeExample
          title="Floating-Point Precision Demo"
          code={`#include <stdio.h>
#include <float.h>

int main(void) {
    float f = 1.0f / 3.0f;
    double d = 1.0 / 3.0;

    printf("float  1/3: %.20f\\n", f);
    printf("double 1/3: %.20f\\n", d);

    printf("\\nFLT_DIG: %d (decimal digits of precision)\\n", FLT_DIG);
    printf("DBL_DIG: %d\\n", DBL_DIG);
    printf("FLT_EPSILON: %e\\n", FLT_EPSILON);
    printf("DBL_EPSILON: %e\\n", DBL_EPSILON);

    // Float promotion in expressions
    float a = 0.1f;
    double b = 0.1;
    printf("\\n0.1f == 0.1? %s\\n", a == b ? "true" : "false");  // false!

    return 0;
}`}
          output={`float  1/3: 0.33333334326744079590
double 1/3: 0.33333333333333331483

FLT_DIG: 6
DBL_DIG: 15
FLT_EPSILON: 1.192093e-07
DBL_EPSILON: 2.220446e-16

0.1f == 0.1? false`}
          explanation={
            <>
              <p><code>float</code> has ~7 digits precision; <code>double</code> has ~15.</p>
              <p><code>0.1f</code> and <code>0.1</code> (double) have different binary representations.</p>
              <p>In expressions, <code>float</code> is promoted to <code>double</code> (default argument promotions).</p>
              <p><strong>Never compare floating-point for exact equality</strong> — use epsilon comparison.</p>
            </>
          }
        />

        <BestPracticesCallout>
          <ul>
            <li>Default to <code>double</code> unless memory/bandwidth constrained</li>
            <li>Use <code>float</code> for large arrays, GPU, embedded</li>
            <li><code>long double</code> exists for extended precision (80-bit on x86, 128-bit on some)</li>
            <li>For decimal money: use integer cents or a decimal library (not binary float)</li>
          </ul>
        </BestPracticesCallout>
      </>
    ),
  },
  {
    id: 'float-constants',
    title: 'Floating-Point Literals and Constants',
    content: (
      <>
        <SyntaxBlock title="Floating-Point Literal Forms">
{`3.14        // double
3.14f       // float
3.14L       // long double
3.          // double (3.0)
.14         // double (0.14)
1e6         // double (1,000,000)
1E-3        // double (0.001)
1.5e-2f     // float (0.015)
0x1.92p3    // hex float (C99): 1.57 * 2^3 = 12.56`}
        </SyntaxBlock>

        <CodeExample
          title="Floating-Point Constants from float.h"
          code={`#include <stdio.h>
#include <float.h>

int main(void) {
    printf("FLT_MAX: %e\\n", FLT_MAX);
    printf("FLT_MIN: %e\\n", FLT_MIN);      // Smallest normalized positive
    printf("FLT_TRUE_MIN: %e\\n", FLT_TRUE_MIN); // Smallest positive (denormal)
    printf("DBL_MAX: %e\\n", DBL_MAX);
    printf("DBL_MIN: %e\\n", DBL_MIN);
    printf("DBL_TRUE_MIN: %e\\n", DBL_TRUE_MIN);

    printf("\\nFLT_RADIX: %d (base of exponent)\\n", FLT_RADIX);
    printf("FLT_MANT_DIG: %d (bits in mantissa)\\n", FLT_MANT_DIG);
    printf("DBL_MANT_DIG: %d\\n", DBL_MANT_DIG);

    return 0;
}`}
          output={`FLT_MAX: 3.402823e+38
FLT_MIN: 1.175494e-38
FLT_TRUE_MIN: 1.401298e-45
DBL_MAX: 1.797693e+308
DBL_MIN: 2.225074e-308
DBL_TRUE_MIN: 4.940656e-324

FLT_RADIX: 2
FLT_MANT_DIG: 24
DBL_MANT_DIG: 53`}
          explanation={
            <>
              <p><code>FLT_MIN</code> is the smallest <em>normalized</em> positive; <code>FLT_TRUE_MIN</code> includes denormals.</p>
              <p>Mantissa bits: 24 for float (23 explicit + 1 implicit), 53 for double (52 + 1).</p>
            </>
          }
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: char (kw-char)
 * ==========================================
 */
const charSections = [
  {
    id: 'char-basics',
    title: 'The char Type',
    content: (
      <>
        <KeyConcept>
          <code>char</code> is an integer type capable of holding a character code (typically ASCII).<br/>
          It is the <strong>only</strong> type guaranteed to be exactly 1 byte (<code>sizeof(char) == 1</code>).
        </KeyConcept>

        <ComparisonTable
          title="char Variants"
          headers={['Type', 'Range (typical)', 'Use Case']}
          rows={[
            ['<code>char</code>', '−128 to 127 or 0 to 255', 'Characters, small integers (signedness implementation-defined)'],
            ['<code>signed char</code>', '−128 to 127', 'Explicitly signed small integer'],
            ['<code>unsigned char</code>', '0 to 255', 'Byte manipulation, raw memory, UTF-8 bytes'],
          ]}
        />

        <CodeExample
          title="char Examples"
          code={`#include <stdio.h>
#include <limits.h>

int main(void) {
    char c = 'A';
    char c2 = 65;              // Same as 'A' in ASCII
    char c3 = '\\x41';           // Hex escape for 'A'
    char c4 = '\\101';           // Octal escape for 'A'

    printf("c = '%c' (%d)\\n", c, c);
    printf("c2 = '%c' (%d)\\n", c2, c2);
    printf("c3 = '%c' (%d)\\n", c3, c3);
    printf("c4 = '%c' (%d)\\n", c4, c4);

    // Char arithmetic
    char next = c + 1;
    printf("'A' + 1 = '%c' (%d)\\n", next, next);

    // Check signedness
    printf("\\nCHAR_MIN: %d\\n", CHAR_MIN);
    printf("CHAR_MAX: %d\\n", CHAR_MAX);
    printf("UCHAR_MAX: %d\\n", UCHAR_MAX);

    return 0;
}`}
          output={`c = 'A' (65)
c2 = 'A' (65)
c3 = 'A' (65)
c4 = 'A' (65)
'A' + 1 = 'B' (66)

CHAR_MIN: -128
CHAR_MAX: 127
UCHAR_MAX: 255`}
          explanation={
            <>
              <p>Character literals like <code>'A'</code> have type <code>int</code> in C (not <code>char</code>!).</p>
              <p>Plain <code>char</code> signedness is implementation-defined — use <code>signed char</code>/<code>unsigned char</code> when it matters.</p>
              <p>For UTF-8, use <code>unsigned char</code> or <code>uint8_t</code> for individual bytes.</p>
            </>
          }
        />
      </>
    ),
  },
  {
    id: 'char-vs-string',
    title: 'char vs String Literals',
    content: (
      <>
        <ComparisonTable
          title="char vs String"
          headers={['Concept', 'Syntax', 'Type', 'Size']}
          rows={[
            ['Character literal', '<code>\'A\'</code>', '<code>int</code>', 'sizeof(int) (typically 4)'],
            ['String literal', '<code>"A"</code>', '<code>char[2]</code>', '2 bytes (includes null terminator)'],
            ['char variable', '<code>char c = \'A\';</code>', '<code>char</code>', '1 byte'],
            ['char array', '<code>char s[] = "A";</code>', '<code>char[2]</code>', '2 bytes'],
            ['char pointer', '<code>char *p = "A";</code>', '<code>char *</code>', 'Pointer size (4 or 8)'],
          ]}
        />

        <WarningCallout title="Common Confusion">
          <ul>
            <li><code>'A'</code> is an <code>int</code> (character constant)</li>
            <li><code>"A"</code> is a <code>char[2]</code> (string literal with null terminator)</li>
            <li><code>sizeof('A') == sizeof(int)</code>, <code>sizeof("A") == 2</code></li>
            <li>String literals are read-only — don't modify them</li>
          </ul>
        </WarningCallout>
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: void (kw-void)
 * ==========================================
 */
const voidSections = [
  {
    id: 'void-uses',
    title: 'Uses of void',
    content: (
      <>
        <ComparisonTable
          title="void Usage Contexts"
          headers={['Context', 'Syntax', 'Meaning']}
          rows={[
            ['Function return', '<code>void func(void)</code>', 'Function returns no value'],
            ['Function parameter', '<code>void func(void)</code>', 'Function takes no parameters'],
            ['Generic pointer', '<code>void *ptr</code>', 'Pointer to unknown type (can hold any object pointer)'],
            ['Pointer to void', '<code>void *</code>', 'Generic pointer type, cannot dereference directly'],
            ['Cast to void', '<code>(void)expr</code>', 'Explicitly discard expression result (suppress unused warning)'],
          ]}
        />

        <CodeExample
          title="void Examples"
          code={`#include <stdio.h>
#include <stdlib.h>

// 1. Function returning void
void print_greeting(void) {
    printf("Hello!\\n");
    // return;  // Optional, no value
    // return 42; // Error: void function cannot return value
}

// 2. Generic pointer (void*)
void print_bytes(const void *data, size_t len) {
    const unsigned char *bytes = data;  // Implicit conversion from void*
    for (size_t i = 0; i < len; i++) {
        printf("%02X ", bytes[i]);
    }
    printf("\\n");
}

// 3. malloc returns void*
int *allocate_array(size_t n) {
    int *arr = malloc(n * sizeof(int));  // void* implicitly converts to int*
    return arr;
}

// 4. Discard unused result
int compute(void) {
    return 42;
}

int main(void) {
    print_greeting();

    int x = 42;
    print_bytes(&x, sizeof(x));

    int *arr = allocate_array(5);
    free(arr);

    (void)compute();  // Explicitly discard return value

    return 0;
}`}
          output={`Hello!
2A 00 00 00`}
          explanation={
            <>
              <p><code>void*</code> can be implicitly converted to/from any object pointer type in C (not C++).</p>
              <p>You cannot dereference <code>void*</code> directly — must cast to a concrete type first.</p>
              <p><code>(void)expr</code> is a common idiom to silence "unused result" warnings.</p>
              <p><code>void</code> as parameter (<code>func(void)</code>) means "no parameters"; <code>func()</code> means "unspecified" (obsolescent).</p>
            </>
          }
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: sizeof (op-sizeof, fmt-zu)
 * ==========================================
 */
const sizeofSections = [
  {
    id: 'sizeof-basics',
    title: 'The sizeof Operator',
    content: (
      <>
        <KeyConcept>
          <code>sizeof</code> is an <strong>operator</strong> (not a function) that returns the size in C bytes of its operand. A variable-length array can require a runtime size.<br/>
          Result type is <code>size_t</code> (unsigned integer, defined in <code>&lt;stddef.h&gt;</code>, <code>&lt;stdio.h&gt;</code>, etc.).<br/>
          Format specifier: <code>%zu</code> (C99).
        </KeyConcept>

        <SyntaxBlock title="sizeof Syntax">
{`sizeof(type)         // Parentheses required for a type
sizeof expression    // Parentheses optional for an expression
sizeof a[i++]        // i is unchanged if the element type is not a VLA`}
        </SyntaxBlock>

        <CodeExample
          title="sizeof Examples"
          code={`#include <stdio.h>

int main(void) {
    int x = 10;
    int arr[5] = {1,2,3,4,5};
    int *ptr = arr;

    printf("sizeof(int): %zu\\n", sizeof(int));
    printf("sizeof(x): %zu\\n", sizeof(x));
    printf("sizeof(arr): %zu\\n", sizeof(arr));       // Array size: 5 * 4 = 20
    printf("sizeof(ptr): %zu\\n", sizeof(ptr));       // Pointer size: 8 (on 64-bit)
    printf("sizeof(arr[0]): %zu\\n", sizeof(arr[0])); // Element size: 4

    // Array size calculation
    size_t arr_len = sizeof(arr) / sizeof(arr[0]);
    printf("arr_len: %zu\\n", arr_len);

    // sizeof on expression (no evaluation)
    int y = 5;
    printf("sizeof(y++): %zu, y = %d\\n", sizeof(y++), y);  // y unchanged!

    return 0;
}`}
          notes="Sample from a system with 4-byte int and 8-byte pointers; these sizes are not required by C."
          output={`sizeof(int): 4
sizeof(x): 4
sizeof(arr): 20
sizeof(ptr): 8
sizeof(arr[0]): 4
arr_len: 5
sizeof(y++): 4, y = 5`}
          explanation={
            <>
              <p><code>sizeof</code> on an array gives total array size (not pointer size).</p>
              <p><code>sizeof</code> on a pointer gives pointer size (not pointed-to size).</p>
              <p><strong>Critical:</strong> <code>sizeof</code> does NOT evaluate its operand (except VLAs in C99). <code>y++</code> is not executed.</p>
              <p>Use <code>%zu</code> for <code>size_t</code> — using <code>%lu</code> or <code>%u</code> is not portable.</p>
            </>
          }
        />

        <WarningCallout title="Array Decay Trap">
          <p>When an array is passed to a function, it "decays" to a pointer — <code>sizeof</code> inside the function gives pointer size, not array size.</p>
          <CodeExample
            title="Array Decay"
            code={`void print_size(int arr[]) {
    // arr is a pointer here, not an array!
    printf("Inside function: sizeof(arr) = %zu\\n", sizeof(arr));
}

int main(void) {
    int arr[10];
    printf("In main: sizeof(arr) = %zu\\n", sizeof(arr));  // 40
    print_size(arr);  // 8 (pointer size on 64-bit)
}`}
          />
        </WarningCallout>
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: Type Conversion (type-conversion)
 * ==========================================
 */
const typeConversionSections = [
  {
    id: 'implicit-conversion',
    title: 'Implicit Conversion (Usual Arithmetic Conversions)',
    content: (
      <>
        <KeyConcept>
          C performs <strong>implicit conversions</strong> automatically in expressions. The rules (usual arithmetic conversions) promote operands to a common type.
        </KeyConcept>

        <RulesList
          title="Implicit Conversion Rules (Simplified)"
          rules={[
            '<strong>Integer Promotions:</strong> <code>char</code>, <code>short</code>, <code>bool</code>, bit-fields → <code>int</code> (or <code>unsigned int</code> if <code>int</code> can\'t hold all values)',
            '<strong>Usual Arithmetic Conversions:</strong> After promotions, both operands converted to a common type:',
            '  1. If either is <code>long double</code> → both to <code>long double</code>',
            '  2. Else if either is <code>double</code> → both to <code>double</code>',
            '  3. Else if either is <code>float</code> → both to <code>float</code>',
            '  4. Else integer promotions applied, then:',
            '     - If both same signedness → higher rank wins',
            '     - If unsigned rank ≥ signed rank → both to unsigned',
            '     - Else if signed can hold all unsigned values → both to signed',
            '     - Else → both to unsigned of signed\'s rank',
          ]}
        />

        <CodeExample
          title="Implicit Conversion Examples"
          code={`#include <stdio.h>

int main(void) {
    int i = 10;
    float f = 3.14f;
    double d = 2.71;
    char c = 'A';  // 65

    // Integer promotion: char → int
    printf("c + 1 = %d (type: int)\\n", c + 1);

    // float + int → float
    printf("f + i = %f (type: float)\\n", f + i);

    // float + double → double
    printf("f + d = %f (type: double)\\n", f + d);

    // Signed + unsigned → unsigned
    unsigned int u = 100;
    int s = -10;
    printf("u + s = %u (type: unsigned int)\\n", u + s);

    // Assignment conversion
    int x = 3.14;  // double → int (truncates!)
    printf("int x = 3.14 → x = %d\\n", x);

    float y = 10 / 4;  // int / int = int (2), then int → float
    printf("float y = 10 / 4 → y = %f\\n", y);

    float z = 10.0 / 4;  // double / int = double (2.5), then double → float
    printf("float z = 10.0 / 4 → z = %f\\n", z);

    return 0;
}`}
          output={`c + 1 = 66 (type: int)
f + i = 13.140000 (type: float)
f + d = 5.850000 (type: double)
u + s = 4294967286 (type: unsigned int)
int x = 3.14 → x = 3
float y = 10 / 4 → y = 2.000000
float z = 10.0 / 4 → z = 2.500000`}
          explanation={
            <>
              <p><code>10 / 4</code> is integer division (both operands <code>int</code>) → result <code>2</code>.</p>
              <p><code>10.0 / 4</code> promotes <code>4</code> to <code>double</code> → result <code>2.5</code>.</p>
              <p>Assignment converts the RHS to the LHS type (may truncate or lose precision).</p>
            </>
          }
        />

        <WarningCallout title="Integer Division Trap">
          <p><code>int a = 5, b = 2; float f = a / b;</code> → <code>f = 2.0</code> (not 2.5!)</p>
          <p>Fix: <code>float f = (float)a / b;</code> or <code>float f = a / 2.0f;</code></p>
        </WarningCallout>
      </>
    ),
  },
  {
    id: 'explicit-casting',
    title: 'Explicit Casting',
    content: (
      <>
        <SyntaxBlock title="Cast Syntax">
{`(type) expression    // Old-style C cast
type(expression)      // Not valid in C (C++ only)
(type){value}         // Compound literal (C99) — different!`}
        </SyntaxBlock>

        <CodeExample
          title="Explicit Cast Examples"
          code={`#include <stdio.h>

int main(void) {
    // Force floating-point division
    int a = 5, b = 2;
    float f1 = a / b;           // 2.0 (integer division)
    float f2 = (float)a / b;    // 2.5 (cast a to float)
    float f3 = a / (float)b;    // 2.5 (cast b to float)
    float f4 = (float)(a / b);  // 2.0 (cast result — too late!)

    printf("a/b = %f\\n", f1);
    printf("(float)a/b = %f\\n", f2);
    printf("a/(float)b = %f\\n", f3);
    printf("(float)(a/b) = %f\\n", f4);

    // Pointer casts (void* generic pointer)
    int x = 0x12345678;
    void *vp = &x;
    char *cp = (char *)vp;  // Cast to char* for byte access
    printf("Byte 0: %02X\\n", cp[0]);  // 78 (little-endian)

    // Discard const (dangerous!)
    const int ci = 42;
    int *modifiable = (int *)&ci;  // Removes const — UB if modified!
    // *modifiable = 100;  // Undefined behavior!

    return 0;
}`}
          output={`a/b = 2.000000
(float)a/b = 2.500000
a/(float)b = 2.500000
(float)(a/b) = 2.000000
Byte 0: 78`}
          explanation={
            <>
              <p>Cast the operand <strong>before</strong> the operation, not the result after.</p>
              <p><code>(float)a / b</code> promotes <code>b</code> to <code>float</code> then divides.</p>
              <p>Casting away <code>const</code> and modifying is <strong>undefined behavior</strong>.</p>
              <p>Pointer casts between compatible types are OK; incompatible types may violate strict aliasing.</p>
            </>
          }
        />

        <BestPracticesCallout>
          <ul>
            <li>Use casts sparingly — they suppress compiler warnings</li>
            <li>Prefer <code>(float)a</code> over <code>(float)(a)</code> (less visual noise)</li>
            <li>Never cast away <code>const</code> unless interfacing with legacy non-const API</li>
            <li>For pointer casts, consider <code>memcpy</code> to avoid strict aliasing issues</li>
          </ul>
        </BestPracticesCallout>
      </>
    ),
  },
];

/**
 * Export all data type lessons
 */
export const dataTypeLessons = {
  // Variables (attach to kw-int as representative)
  'kw-int': createLesson('kw-int', variablesSections),

  // Constants
  'kw-const': createLesson('kw-const', constantsSections),

  // Literals
  'literals': createLesson('literals', literalsSections),

  // Basic Data Types

  // Integer Types
  'kw-short': createLesson('kw-short', integerTypesSections),
  'kw-long': createLesson('kw-long', integerTypesSections),
  'kw-long-long': createLesson('kw-long-long', integerTypesSections),
  'kw-signed': createLesson('kw-signed', integerTypesSections),
  'kw-unsigned': createLesson('kw-unsigned', integerTypesSections),

  // Floating-Point
  'kw-float': createLesson('kw-float', floatingPointSections),
  'kw-double': createLesson('kw-double', floatingPointSections),

  // char
  'kw-char': createLesson('kw-char', charSections),

  // void
  'kw-void': createLesson('kw-void', voidSections),

  // sizeof
  'kw-sizeof': createLesson('kw-sizeof', sizeofSections),

  // Type Conversion
  'type-conversion': createLesson('type-conversion', typeConversionSections),
};