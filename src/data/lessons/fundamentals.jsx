/**
 * Fundamentals Lessons
 * Covers: Introduction to C, History, Structure of C Program, Compilation, Tokens, Keywords, Identifiers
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
} from '../../components/lesson';

/**
 * Helper to create a lesson content object
 */
function createLesson(topicId, sections) {
  return { topicId, sections };
}

/**
 * Render a lesson section
 * Each section is an object with: id, title, level, content (JSX)
 */
function renderSections(sections) {
  return sections.map((section, idx) => (
    <LessonSection key={idx} id={section.id} title={section.title} level={section.level || 2}>
      {section.content}
    </LessonSection>
  ));
}

/**
 * ==========================================
 * LESSON: Introduction to C (intro-to-c)
 * ==========================================
 * Note: This will need a new topic ID since there isn't one in search-index
 * We'll map it to a conceptual lesson that can be linked
 */
const introToCSections = [
  {
    id: 'what-is-c',
    title: 'What is C?',
    content: (
      <>
        <p>
          C is a general-purpose, procedural, imperative programming language developed in the early 1970s by
          Dennis Ritchie at Bell Labs. It was designed to be a systems programming language for writing operating systems,
          particularly Unix.
        </p>
        <KeyConcept>
          <strong>C is a compiled language.</strong> Source code is translated into machine code by a compiler before execution.
          This makes C programs fast and efficient.
        </KeyConcept>
        <DefinitionBlock
          term="Procedural Language"
          definition="A programming paradigm based on procedure calls (functions), where programs are structured as a sequence of instructions to be executed."
        />
        <DefinitionBlock
          term="Imperative Language"
          definition="A paradigm that uses statements to change a program's state, focusing on <em>how</em> to perform tasks step by step."
        />
        <InfoCallout title="Why Learn C?">
          <ul>
            <li><strong>Foundation:</strong> C is the basis for C++, C#, Java, JavaScript, Python, Rust, and many others</li>
            <li><strong>Systems Programming:</strong> Operating systems (Linux, Windows kernel), embedded systems, drivers</li>
            <li><strong>Performance:</strong> Direct memory access, minimal runtime overhead</li>
            <li><strong>Portability:</strong> C compilers exist for virtually every architecture</li>
            <li><strong>Understanding:</strong> Teaches how computers actually work (memory, pointers, compilation)</li>
          </ul>
        </InfoCallout>
      </>
    ),
  },
  {
    id: 'brief-history',
    title: 'Brief History',
    content: (
      <>
        <ComparisonTable
          title="C Language Evolution"
          headers={['Year', 'Milestone', 'Significance']}
          rows={[
            ['1969–1970', 'B language (Ken Thompson)', 'Predecessor to C, used for early Unix'],
            ['1972', 'C created (Dennis Ritchie)', 'Added data types, structures, richer syntax'],
            ['1973', 'Unix rewritten in C', 'Proved C\'s viability for systems programming'],
            ['1978', 'K&R C (1st edition)', 'De facto standard for a decade'],
            ['1989', 'ANSI C (C89/C90)', 'First official standard'],
            ['1999', 'C99', 'Inline functions, variable-length arrays, // comments, <stdint.h>'],
            ['2011', 'C11', 'Multithreading, _Generic, atomic operations, bounds-checking'],
            ['2018', 'C18', 'Bug fixes, no new features'],
            ['2024', 'C23 (upcoming)', 'constexpr, nullptr, improved attributes, #embed'],
          ]}
        />
      </>
    ),
  },
  {
    id: 'uses-of-c',
    title: 'Where is C Used Today?',
    content: (
      <>
        <ComparisonTable
          title="Major C Application Domains"
          headers={['Domain', 'Examples', 'Why C?']}
          rows={[
            ['Operating Systems', 'Linux, Windows Kernel, macOS, FreeBSD', 'Direct hardware access, performance'],
            ['Embedded Systems', 'Microcontrollers, IoT, automotive ECUs', 'Small footprint, deterministic timing'],
            ['Compilers/Interpreters', 'GCC, Clang, CPython, V8, Lua', 'Self-hosting, performance'],
            ['Databases', 'SQLite, PostgreSQL, MySQL, Redis', 'Speed, memory control'],
            ['Game Engines', 'Unreal Engine core, Unity (IL2CPP)', 'Real-time performance'],
            ['Networking', 'nginx, OpenSSL, curl', 'Low-level socket control'],
            ['Scientific Computing', 'BLAS, LAPACK, NumPy (core)', 'Numerical performance'],
          ]}
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: Structure of a C Program (func-main)
 * ==========================================
 */
const structureOfCProgramSections = [
  {
    id: 'basic-structure',
    title: 'Basic Structure of a C Program',
    content: (
      <>
        <SyntaxBlock title="Minimal C Program">
{`#include <stdio.h>

int main(void) {
    // Program statements go here
    return 0;
}`}
        </SyntaxBlock>

        <LessonSection id="parts" title="Parts of a C Program" level={3}>
          <RulesList
            rules={[
              '<strong>Preprocessor directives</strong> (e.g., <code>#include &lt;stdio.h&gt;</code>) — processed before compilation',
              '<strong>Global declarations</strong> — variables and functions visible to the entire file',
              '<strong>main() function</strong> — the entry point; every C program must have exactly one',
              '<strong>Statements</strong> — instructions ending with semicolons (<code>;</code>)',
              '<strong>Return statement</strong> — <code>return 0;</code> indicates successful termination',
            ]}
          />
        </LessonSection>

        <CodeExample
          title="Hello World — Annotated"
          code={`#include <stdio.h>  // Preprocessor directive: includes standard I/O library

int main(void) {        // Entry point function
    printf("Hello, World!\\n");  // Output function call
    return 0;           // Return 0 = success
}`}
          output={`Hello, World!`}
          explanation={
            <>
              <p><strong>Line 1:</strong> <code>#include &lt;stdio.h&gt;</code> tells the preprocessor to include the standard input/output header, which declares <code>printf</code>.</p>
              <p><strong>Line 3:</strong> <code>int main(void)</code> defines the main function. <code>int</code> is the return type; <code>void</code> means it takes no parameters.</p>
              <p><strong>Line 4:</strong> <code>printf</code> prints formatted output. <code>\\n</code> is the newline escape sequence.</p>
              <p><strong>Line 5:</strong> <code>return 0;</code> exits main with status 0 (success). In C99+, omitting this is allowed and defaults to 0.</p>
            </>
          }
        />
      </>
    ),
  },
  {
    id: 'main-variants',
    title: 'Main Function Variants',
    content: (
      <>
        <ComparisonTable
          title="Valid main() Signatures"
          headers={['Signature', 'Parameters', 'Use Case', 'Standard']}
          rows={[
            ['<code>int main(void)</code>', 'None', 'No command-line args needed', 'C89+'],
            ['<code>int main(int argc, char *argv[])</code>', 'argc, argv', 'Command-line arguments', 'C89+'],
            ['<code>int main(int argc, char **argv)</code>', 'argc, argv', 'Equivalent to above', 'C89+'],
          ]}
        />
        <InfoCallout>
          <p><strong>Recommendation:</strong> Use <code>int main(void)</code> when command-line arguments are not needed.</p>
          <p>The <code>void</code> explicitly indicates no parameters. Without it (<code>int main()</code>), it means "unspecified parameters" in C (different from C++).</p>
        </InfoCallout>

        <CodeExample
          title="Command-Line Arguments Example"
          code={`#include <stdio.h>

int main(int argc, char *argv[]) {
    printf("Program name: %s\\n", argv[0]);
    printf("Number of arguments: %d\\n", argc - 1);

    for (int i = 1; i < argc; i++) {
        printf("Arg %d: %s\\n", i, argv[i]);
    }
    return 0;
}`}
          output={`Program name: ./args
Number of arguments: 3
Arg 1: hello
Arg 2: world
Arg 3: 42`}
          explanation={
            <>
              <p><code>argc</code> (argument count) includes the program name, so actual arguments = <code>argc - 1</code>.</p>
              <p><code>argv</code> (argument vector) is an array of strings. <code>argv[0]</code> is the program name.</p>
            </>
          }
        />
      </>
    ),
  },
  {
    id: 'compilation-process',
    title: 'How a C Program Compiles',
    content: (
      <>
        <LessonSection id="phases" title="Compilation Phases" level={3}>
          <ComparisonTable
            title="C Compilation Pipeline"
            headers={['Phase', 'Tool', 'Input', 'Output', 'Description']}
            rows={[
              ['1. Preprocessing', 'Preprocessor (cpp)', '.c source', '.i (expanded)', 'Handles #include, #define, #ifdef, comments'],
              ['2. Compilation', 'Compiler (cc1)', '.i', '.s (assembly)', 'Translates C to assembly language'],
              ['3. Assembly', 'Assembler (as)', '.s', '.o (object)', 'Translates assembly to machine code'],
              ['4. Linking', 'Linker (ld)', '.o + libraries', 'executable', 'Combines object files, resolves symbols'],
            ]}
          />
        </LessonSection>

        <CodeExample
          title="Viewing Intermediate Outputs (GCC)"
          code={`# Preprocessing only
gcc -E hello.c -o hello.i

# Compile to assembly
gcc -S hello.c -o hello.s

# Compile to object file (no linking)
gcc -c hello.c -o hello.o

# Full compilation (default)
gcc hello.c -o hello

# With debugging info
gcc -g hello.c -o hello

# C99 standard, warnings
gcc -std=c99 -Wall -Wextra hello.c -o hello`}
          language="bash"
          explanation={
            <>
              <p>Use <code>-E</code>, <code>-S</code>, <code>-c</code> to stop at each phase and inspect the output.</p>
              <p><code>-std=c99</code> (or <code>c11</code>, <code>c17</code>, <code>c23</code>) selects the C standard.</p>
              <p><code>-Wall -Wextra</code> enables most warnings — always use them!</p>
            </>
          }
        />

        <WarningCallout title="Common Compilation Mistakes">
          <ul>
            <li>Forgetting <code>#include &lt;stdio.h&gt;</code> for <code>printf</code>/<code>scanf</code> — implicit declaration (C89) or error (C99+)</li>
            <li>Missing <code>return 0;</code> in non-void functions (undefined behavior in C89, OK in C99+ for main)</li>
            <li>Using C++ features (<code>//</code> comments before C99, <code>//</code> is fine in C99+)</li>
            <li>Not enabling warnings (<code>-Wall</code>)</li>
          </ul>
        </WarningCallout>
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: Tokens (tokens)
 * ==========================================
 */
const tokensSections = [
  {
    id: 'what-are-tokens',
    title: 'What Are Tokens?',
    content: (
      <>
        <DefinitionBlock
          term="Token"
          definition="The smallest individual unit in a C program that is meaningful to the compiler. Tokens are the building blocks of C syntax."
        />
        <KeyConcept>
          There are <strong>6 categories</strong> of tokens in C: Keywords, Identifiers, Constants, String Literals, Operators, and Separators (punctuators).
        </KeyConcept>

        <ComparisonTable
          title="C Token Categories"
          headers={['Category', 'Examples', 'Description']}
          rows={[
            ['Keywords', '<code>int</code>, <code>if</code>, <code>while</code>, <code>return</code>', 'Reserved words with fixed meaning'],
            ['Identifiers', '<code>main</code>, <code>count</code>, <code>MAX_SIZE</code>', 'Names for variables, functions, etc.'],
            ['Constants', '<code>42</code>, <code>3.14</code>, <code>\'A\'</code>, <code>0xFF</code>', 'Fixed values (literals)'],
            ['String Literals', '<code>"Hello"</code>, <code>"Line 1\\nLine 2"</code>', 'Sequences of characters in double quotes'],
            ['Operators', '<code>+</code>, <code>-</code>, <code>*</code>, <code>/</code>, <code>==</code>, <code>&&</code>', 'Symbols that perform operations'],
            ['Separators', '<code>;</code>, <code>,</code>, <code>(</code>, <code>)</code>, <code>{</code>, <code>}</code>, <code>[</code>, <code>]</code>', 'Punctuation for structure'],
          ]}
        />
      </>
    ),
  },
  {
    id: 'token-examples',
    title: 'Token Identification Example',
    content: (
      <>
        <CodeExample
          title="Token Breakdown"
          code={`int main(void) {
    int count = 10;    // Tokens: int, main, (, ), void, {, int, count, =, 10, ;, }
    return count;      // Tokens: return, count, ;, }
}`}
          language="c"
          explanation={
            <>
              <p>The compiler scans the source character-by-character and groups them into tokens.</p>
              <p>Whitespace (spaces, tabs, newlines) separates tokens but is not a token itself (except inside string literals).</p>
            </>
          }
        />

        <LessonSection id="longest-match" title="Longest Match Rule" level={3}>
          <p>When tokenizing, the compiler always takes the longest valid token.</p>
          <CodeExample
            title="Longest Match Examples"
            code={`// a+++b  →  tokens: a, ++, +, b  (not a, +, ++, b)
// a---b  →  tokens: a, --, -, b
// a/*/b  →  tokens: a, /, *, /, b  (not a, /*, /, b)
int x = 10;
int y = x+++y;  // Parsed as: x++ + y  (x is 10, result 21, x becomes 11)
int z = x---y;  // Parsed as: x-- - y`}
            explanation={
              <>
                <p>This is why <code>a+++b</code> is ambiguous to humans but not to the compiler.</p>
                <p>Always use whitespace to make intent clear: <code>a++ + b</code> or <code>a + ++b</code>.</p>
              </>
            }
          />
        </LessonSection>
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: Keywords (kw-int, kw-if, etc.)
 * ==========================================
 * We'll create a comprehensive keywords lesson that references individual keyword topics
 */
const keywordsLessonSections = [
  {
    id: 'what-are-keywords',
    title: 'What Are Keywords?',
    content: (
      <>
        <DefinitionBlock
          term="Keyword (Reserved Word)"
          definition="A word with a predefined meaning in C that cannot be used as an identifier (variable name, function name, etc.)."
        />
        <InfoCallout>
          <p>C has <strong>44 keywords</strong> (C23). They are all lowercase and must be written exactly as shown.</p>
          <p>Keywords cannot be redefined, used as variable names, or used as macro names that would conflict.</p>
        </InfoCallout>
      </>
    ),
  },
  {
    id: 'keyword-categories',
    title: 'Keywords by Category',
    content: (
      <>
        <ComparisonTable
          title="C Keywords Organized by Purpose"
          headers={['Category', 'Keywords', 'Count']}
          rows={[
            ['Data Types', 'int, char, float, double, void, _Bool, _Complex, _Imaginary', '8'],
            ['Type Modifiers', 'signed, unsigned, short, long, const, volatile, restrict, _Atomic', '8'],
            ['Storage Class', 'auto, register, static, extern, _Thread_local', '5'],
            ['Structure/Union', 'struct, union, enum, typedef', '4'],
            ['Control Flow', 'if, else, switch, case, default, for, while, do, break, continue, goto, return', '12'],
            ['Function', 'inline, _Noreturn', '2'],
            ['Preprocessor/Other', 'sizeof, alignas, alignof, _Generic, _Static_assert', '5'],
          ]}
        />

        <LessonSection id="c99-c11-c23" title="Keywords Added in Later Standards" level={3}>
          <ComparisonTable
            headers={['Standard', 'New Keywords']}
            rows={[
              ['C99', '_Bool, _Complex, _Imaginary, inline, restrict, _Pragma'],
              ['C11', '_Alignas, _Alignof, _Atomic, _Generic, _Noreturn, _Static_assert, _Thread_local'],
              ['C23', 'alignas, alignof, atomic, bool, constexpr, false, nullptr, static_assert, thread_local, true, typeof, typeof_unqual'],
            ]}
          />
          <InfoCallout>
            <p>C23 introduces lowercase aliases for many <code>_Underscore</code> keywords (e.g., <code>bool</code> for <code>_Bool</code>, <code>static_assert</code> for <code>_Static_assert</code>).</p>
            <p>Include <code>&lt;stdbool.h&gt;</code>, <code>&lt;stdalign.h&gt;</code>, <code>&lt;stdatomic.h&gt;</code> for macros that map to these keywords.</p>
          </InfoCallout>
        </LessonSection>
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: Identifiers (identifiers)
 * ==========================================
 */
const identifiersSections = [
  {
    id: 'identifier-rules',
    title: 'Rules for Identifiers',
    content: (
      <>
        <RulesList
          title="Identifier Naming Rules"
          rules={[
            'Must start with a letter (<code>A–Z</code>, <code>a–z</code>) or underscore (<code>_</code>)',
            'Subsequent characters can be letters, digits (<code>0–9</code>), or underscores',
            'Case-sensitive: <code>count</code>, <code>Count</code>, <code>COUNT</code> are different',
            'No length limit in the standard (implementation-defined, typically 31–63 significant chars)',
            'Cannot be a keyword (reserved word)',
            'Cannot contain special characters: <code>@</code>, <code>$</code>, <code>%</code>, <code>#</code>, etc.',
          ]}
        />

        <ComparisonTable
          title="Valid vs Invalid Identifiers"
          headers={['Valid', 'Invalid', 'Reason']}
          rows={[
            ['<code>count</code>', '<code>2count</code>', 'Cannot start with digit'],
            ['<code>_private</code>', '<code>my-var</code>', 'Hyphen not allowed'],
            ['<code>MAX_SIZE</code>', '<code>my@var</code>', '@ not allowed'],
            ['<code>variableName</code>', '<code>int</code>', 'Keyword cannot be identifier'],
            ['<code>x1</code>', '<code>class</code>', 'Keyword (C++ but not C; still avoid)'],
            ['<code>_</code>', '<code>_Packed</code>', 'Leading underscore + uppercase: reserved'],
          ]}
        />
      </>
    ),
  },
  {
    id: 'naming-conventions',
    title: 'Naming Conventions (Best Practices)',
    content: (
      <>
        <ComparisonTable
          title="Common C Naming Conventions"
          headers={['Entity', 'Convention', 'Example']}
          rows={[
            ['Variables', 'snake_case', '<code>user_count</code>, <code>max_retries</code>'],
            ['Functions', 'snake_case', '<code>calculate_sum()</code>, <code>read_input()</code>'],
            ['Constants/Macros', 'UPPER_SNAKE_CASE', '<code>MAX_BUFFER</code>, <code>PI</code>'],
            ['Struct/Union/Enum tags', 'PascalCase or snake_case_t', '<code>Node</code>, <code>user_data_t</code>'],
            ['Typedef names', 'snake_case_t', '<code>uint32_t</code>, <code>size_t</code>'],
            ['File-scope (global)', 'prefix with module_', '<code>parser_init()</code>, <code>parser_state</code>'],
          ]}
        />

        <BestPracticesCallout>
          <ul>
            <li>Use descriptive names: <code>user_count</code> not <code>uc</code> or <code>cnt</code></li>
            <li>Avoid single-letter names except for loop indices (<code>i</code>, <code>j</code>, <code>k</code>)</li>
            <li>Don't use leading underscores followed by uppercase (<code>_Reserved</code>) — reserved for implementation</li>
            <li>Don't use double underscores anywhere (<code>__internal</code>) — reserved for implementation</li>
            <li>Be consistent within a project</li>
          </ul>
        </BestPracticesCallout>

        <WarningCallout title="Reserved Identifiers">
          <p>The C standard reserves certain identifier patterns for the implementation (compiler, standard library):</p>
          <ul>
            <li>Starting with <code>_</code> followed by uppercase letter: <code>_Hidden</code>, <code>_MAX</code></li>
            <li>Starting with two underscores: <code>__internal</code>, <code>__func__</code></li>
            <li>In file scope: starting with <code>_</code>: <code>_helper</code></li>
          </ul>
          <p>Using these may conflict with compiler internals or future standard library additions.</p>
        </WarningCallout>
      </>
    ),
  },
  {
    id: 'scope-linkage',
    title: 'Scope and Linkage (Preview)',
    content: (
      <>
        <InfoCallout>
          <p>Identifiers have <strong>scope</strong> (where they're visible) and <strong>linkage</strong> (whether they refer to the same entity across translation units).</p>
          <p>This is covered in detail in the <strong>Storage Classes</strong> lesson (<code>static</code>, <code>extern</code>, etc.).</p>
        </InfoCallout>
        <RulesList
          rules={[
            '<strong>Block scope:</strong> Inside <code>{ }</code> — visible from declaration to end of block',
            '<strong>File scope:</strong> Outside all blocks — visible to end of translation unit',
            '<strong>Function prototype scope:</strong> In function parameter list',
            '<strong>Function scope:</strong> <code>goto</code> labels — visible throughout function',
          ]}
        />
      </>
    ),
  },
];

/**
 * Export all fundamentals lessons mapped to their search-index topic IDs
 */
export const fundamentalsLessons = {
  // Introduction to C - no direct search-index ID, but we'll create a virtual one
  // We'll handle this in TopicPage by checking for a special lesson ID

  // Structure of a C program → func-main
  'func-main': createLesson('func-main', structureOfCProgramSections),

  // Tokens
  'tokens': createLesson('tokens', tokensSections),

  // Keywords - we'll attach to a representative keyword topic
  'kw-int': createLesson('kw-int', keywordsLessonSections),

  // Identifiers
  'identifiers': createLesson('identifiers', identifiersSections),
};

// Note: We'll need to handle lessons without direct topic IDs in the TopicPage fallback