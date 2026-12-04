/**
 * Control Flow Lessons
 * Covers: if, if-else, else-if ladder, nested if, switch,
 * for loop, while loop, do-while loop, nested loops, break, continue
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
 * LESSON: if Statement (kw-if)
 * ==========================================
 */
const ifSections = [
  {
    id: 'if-basics',
    title: 'The if Statement',
    content: (
      <>
        <DefinitionBlock
          term="if"
          definition="Conditionally executes a statement or block based on whether the controlling expression evaluates to true (non-zero)."
        />

        <SyntaxBlock title="if Syntax">
{`if (expression)
    statement;

if (expression) {
    statement1;
    statement2;
    // ...
}`}
        </SyntaxBlock>

        <KeyConcept>
          The <code>expression</code> is evaluated. If non-zero (true), the statement/block executes. If zero (false), it's skipped.<br/>
          Always use <strong>braces { }</strong> for blocks — even for single statements (prevents bugs when adding lines later).
        </KeyConcept>

        <CodeExample
          title="Simple if Examples"
          code={`#include <stdio.h>

int main(void) {
    int score = 85;

    // Without braces (valid but discouraged)
    if (score >= 60)
        printf("Pass\\n");

    // With braces (recommended)
    if (score >= 90) {
        printf("Grade: A\\n");
    }

    // Condition can be any expression
    int x = 10;
    if (x) {
        printf("x is non-zero (true)\\n");
    }

    // Assignment in condition (usually a bug!)
    // if (x = 5) { ... }  // Assigns 5, then tests 5 (true)

    return 0;
}`}
          output={`Pass
Grade: A
x is non-zero (true)`}
          explanation={
            <>
              <p>Any non-zero value is true; zero is false.</p>
              <p><code>if (x)</code> is equivalent to <code>if (x != 0)</code>.</p>
              <p>Always use braces for consistency and safety.</p>
            </>
          }
        />

        <IncorrectCorrect
          incorrect={`if (score >= 90)
    printf("Excellent\\n");
    printf("Keep it up\\n");  // Always executes!`}
          correct={`if (score >= 90) {
    printf("Excellent\\n");
    printf("Keep it up\\n");
}`}
          incorrectLabel="Missing Braces Bug"
          correctLabel="With Braces"
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: if-else (kw-if, kw-else)
 * ==========================================
 */
const ifElseSections = [
  {
    id: 'if-else-basics',
    title: 'if-else Statement',
    content: (
      <>
        <SyntaxBlock title="if-else Syntax">
{`if (expression)
    statement1;
else
    statement2;

if (expression) {
    // true block
} else {
    // false block
}`}
        </SyntaxBlock>

        <KeyConcept>
          <code>else</code> provides an alternative when the condition is false (zero).<br/>
          Exactly one of the two branches executes.
        </KeyConcept>

        <CodeExample
          title="if-else Examples"
          code={`#include <stdio.h>

int main(void) {
    int num = 7;

    if (num % 2 == 0) {
        printf("%d is even\\n", num);
    } else {
        printf("%d is odd\\n", num);
    }

    // Practical: absolute value
    int x = -10;
    int abs_x;
    if (x >= 0) {
        abs_x = x;
    } else {
        abs_x = -x;
    }
    printf("|%d| = %d\\n", x, abs_x);

    // Ternary alternative for simple cases
    abs_x = (x >= 0) ? x : -x;

    return 0;
}`}
          output={`7 is odd
|-10| = 10`}
          explanation={
            <>
              <p><code>else</code> binds to the nearest unmatched <code>if</code>.</p>
              <p>Use braces to avoid ambiguity.</p>
              <p>For simple assignments, ternary <code>?:</code> is more concise.</p>
            </>
          }
        />

        <DryRun
          title="Dry Run: Even/Odd Check"
          headers={['num', 'num % 2', 'num % 2 == 0', 'Output']}
          rows={[
            ['4', '0', 'true (1)', '4 is even'],
            ['7', '1', 'false (0)', '7 is odd'],
            ['-3', '-1', 'false (0)', '-3 is odd'],
            ['0', '0', 'true (1)', '0 is even'],
          ]}
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: else-if Ladder (kw-else, kw-if)
 * ==========================================
 */
const elseIfSections = [
  {
    id: 'else-if-basics',
    title: 'else-if Ladder (Multi-way Selection)',
    content: (
      <>
        <SyntaxBlock title="else-if Syntax">
{`if (expr1) {
    // block1
} else if (expr2) {
    // block2
} else if (expr3) {
    // block3
} else {
    // default block (optional)
}`}
        </SyntaxBlock>

        <KeyConcept>
          Conditions are evaluated <strong>top to bottom</strong>. First true condition executes its block; rest are skipped.<br/>
          Order matters — put most likely/most specific conditions first.
        </KeyConcept>

        <CodeExample
          title="else-if Examples"
          code={`#include <stdio.h>

int main(void) {
    int score = 85;

    if (score >= 90) {
        printf("Grade: A\\n");
    } else if (score >= 80) {
        printf("Grade: B\\n");
    } else if (score >= 70) {
        printf("Grade: C\\n");
    } else if (score >= 60) {
        printf("Grade: D\\n");
    } else {
        printf("Grade: F\\n");
    }

    // Character classification
    char ch = '7';
    if (ch >= 'A' && ch <= 'Z') {
        printf("Uppercase letter\\n");
    } else if (ch >= 'a' && ch <= 'z') {
        printf("Lowercase letter\\n");
    } else if (ch >= '0' && ch <= '9') {
        printf("Digit\\n");
    } else {
        printf("Other character\\n");
    }

    return 0;
}`}
          output={`Grade: B
Digit`}
          explanation={
            <>
              <p>Score 85: first condition (&gt;=90) false, second (&gt;=80) true → prints B.</p>
              <p>Conditions are checked in order — no fall-through like switch.</p>
              <p>Use else-if when conditions are mutually exclusive ranges.</p>
            </>
          }
        />

        <ComparisonTable
          title="if-else-if vs switch"
          headers={['Aspect', 'if-else-if', 'switch']}
          rows={[
            ['Condition type', 'Any expression', 'Integer constant expressions only'],
            ['Range checks', 'Natural', 'Requires multiple cases'],
            ['Fall-through', 'No', 'Yes (with break)'],
            ['Performance', 'Linear check', 'Jump table (often faster)'],
            ['Readability', 'Good for few conditions', 'Better for many discrete values'],
          ]}
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: Nested if (kw-if)
 * ==========================================
 */
const nestedIfSections = [
  {
    id: 'nested-if-basics',
    title: 'Nested if Statements',
    content: (
      <>
        <KeyConcept>
          An <code>if</code> or <code>else</code> block can contain another <code>if</code> statement.<br/>
          Indentation is critical for readability.
        </KeyConcept>

        <CodeExample
          title="Nested if Example: Quadrant Detection"
          code={`#include <stdio.h>

int main(void) {
    int x = 3, y = -4;

    if (x > 0) {
        if (y > 0) {
            printf("Quadrant I (+, +)\\n");
        } else if (y < 0) {
            printf("Quadrant IV (+, -)\\n");
        } else {
            printf("On positive X-axis\\n");
        }
    } else if (x < 0) {
        if (y > 0) {
            printf("Quadrant II (-, +)\\n");
        } else if (y < 0) {
            printf("Quadrant III (-, -)\\n");
        } else {
            printf("On negative X-axis\\n");
        }
    } else {
        if (y > 0) {
            printf("On positive Y-axis\\n");
        } else if (y < 0) {
            printf("On negative Y-axis\\n");
        } else {
            printf("At origin (0, 0)\\n");
        }
    }

    return 0;
}`}
          output={`Quadrant IV (+, -)`}
          explanation={
            <>
              <p>Each level of nesting handles one dimension of the decision.</p>
              <p>Always use braces — nested if without braces creates the "dangling else" ambiguity.</p>
            </>
          }
        />

        <WarningCallout title="Dangling Else Problem">
          <p>Without braces, <code>else</code> binds to the nearest <code>if</code>:</p>
          <CodeExample
            title="Dangling Else"
            code={`if (x > 0)
    if (y > 0)
        printf("A");
else
    printf("B");  // Binds to inner if (y > 0), not outer if (x > 0)!

// Correct with braces:
if (x > 0) {
    if (y > 0)
        printf("A");
} else {
    printf("B");  // Binds to outer if
}`}
          />
        </WarningCallout>

        <BestPracticesCallout>
          <ul>
            <li>Always use braces for nested if</li>
            <li>Limit nesting to 2-3 levels; refactor deeper logic into functions</li>
            <li>Consider early returns/continues to flatten</li>
            <li>Use switch for multiple discrete values instead of deep if chains</li>
          </ul>
        </BestPracticesCallout>
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: switch Statement (kw-switch)
 * ==========================================
 */
const switchSections = [
  {
    id: 'switch-basics',
    title: 'switch Statement',
    content: (
      <>
        <DefinitionBlock
          term="switch"
          definition="Multi-way branch that transfers control to one of several case labels based on the value of an integer expression."
        />

        <SyntaxBlock title="switch Syntax">
{`switch (expression) {
    case constant1:
        statements;
        break;
    case constant2:
        statements;
        break;
    // ...
    default:
        statements;
}`}
        </SyntaxBlock>

        <KeyConcept>
          <code>expression</code> must be integer type (<code>int</code>, <code>char</code>, <code>enum</code>).<br/>
          <code>case</code> labels must be <strong>compile-time constants</strong>.<br/>
          <code>break</code> exits the switch; without it, execution <strong>falls through</strong> to the next case.
        </KeyConcept>

        <CodeExample
          title="Basic switch Example"
          code={`#include <stdio.h>

int main(void) {
    int day = 3;

    switch (day) {
        case 1:
            printf("Monday\\n");
            break;
        case 2:
            printf("Tuesday\\n");
            break;
        case 3:
            printf("Wednesday\\n");
            break;
        case 4:
            printf("Thursday\\n");
            break;
        case 5:
            printf("Friday\\n");
            break;
        case 6:
            printf("Saturday\\n");
            break;
        case 7:
            printf("Sunday\\n");
            break;
        default:
            printf("Invalid day\\n");
    }

    return 0;
}`}
          output={`Wednesday`}
          explanation={
            <>
              <p><code>switch(day)</code> evaluates <code>day</code> once, then jumps to matching case.</p>
              <p><code>break</code> prevents fall-through.</p>
              <p><code>default</code> handles unmatched values (optional but recommended).</p>
            </>
          }
        />

        <CodeExample
          title="Fall-Through Example (Intentional)"
          code={`#include <stdio.h>

int main(void) {
    char grade = 'B';

    switch (grade) {
        case 'A':
        case 'B':
        case 'C':
            printf("Passing grade\\n");
            break;
        case 'D':
            printf("Barely passing\\n");
            break;
        case 'F':
            printf("Failing\\n");
            break;
        default:
            printf("Invalid grade\\n");
    }

    return 0;
}`}
          output={`Passing grade`}
          explanation={
            <>
              <p>Cases <code>'A'</code>, <code>'B'</code>, <code>'C'</code> share the same code — intentional fall-through.</p>
              <p>Add <code>// fall through</code> comment to document intentional fall-through.</p>
            </>
          }
        />
      </>
    ),
  },
  {
    id: 'switch-rules',
    title: 'switch Rules and Restrictions',
    content: (
      <>
        <RulesList
          title="switch Rules"
          rules={[
            'Controlling expression: integer type only (<code>int</code>, <code>char</code>, <code>short</code>, <code>long</code>, <code>enum</code>)',
            'Case labels: compile-time constant expressions (no variables)',
            'Case labels: unique within the switch',
            'Default: optional, only one per switch',
            'Break: exits switch; without it, falls through to next case',
            'Scope: variables declared in switch need braces to limit scope',
          ]}
        />

        <CodeExample
          title="Variable Scope in switch"
          code={`#include <stdio.h>

int main(void) {
    int val = 2;

    switch (val) {
        case 1: {
            int x = 10;  // Braces create block scope
            printf("Case 1: x = %d\\n", x);
            break;
        }
        case 2:
            // x not visible here
            printf("Case 2: no x\\n");
            break;
    }

    // Without braces - error in C89, allowed in C99+ but scope is whole switch
    // switch (val) {
    //     case 1: int x = 10;  // Scope extends to end of switch!
    //     case 2: printf("%d", x);  // x visible but uninitialized if case 2 hit
    // }

    return 0;
}`}
          output={`Case 2: no x`}
          explanation={
            <>
              <p>Use braces <code>{ }</code> inside cases to create block scope for variables.</p>
              <p>Without braces, variable scope is the entire switch (C99+) — dangerous!</p>
            </>
          }
        />

        <ComparisonTable
          title="switch vs if-else-if"
          headers={['Scenario', 'Prefer']}
          rows={[
            ['Many discrete integer values', 'switch'],
            ['Range checks (x > 0 && x < 10)', 'if-else'],
            ['Floating-point comparison', 'if-else'],
            ['String comparison', 'if-else (strcmp)'],
            ['Simple boolean', 'if-else'],
            ['Enum values', 'switch (compiler can warn on missing cases)'],
          ]}
        />
      </>
    ),
  },
  {
    id: 'switch-advanced',
    title: 'Advanced switch Patterns',
    content: (
      <>
        <CodeExample
          title="Duff's Device (Advanced - for reference)"
          code={`// Duff's Device - loop unrolling with switch
// NOT recommended for modern code (compilers optimize better)
void copy(char *to, char *from, size_t count) {
    size_t n = (count + 7) / 8;
    switch (count % 8) {
        case 0: do { *to++ = *from++;
        case 7:      *to++ = *from++;
        case 6:      *to++ = *from++;
        case 5:      *to++ = *from++;
        case 4:      *to++ = *from++;
        case 3:      *to++ = *from++;
        case 2:      *to++ = *from++;
        case 1:      *to++ = *from++;
                  } while (--n > 0);
    }
}`}
          language="c"
          explanation={
            <>
              <p>Historical curiosity — modern compilers generate better code automatically.</p>
              <p>Shows how fall-through can be exploited (but don't do this).</p>
            </>
          }
        />

        <CodeExample
          title="switch with Enum (Best Practice)"
          code={`#include <stdio.h>

typedef enum { RED, GREEN, BLUE } Color;

void print_color(Color c) {
    switch (c) {
        case RED:   printf("Red\\n"); break;
        case GREEN: printf("Green\\n"); break;
        case BLUE:  printf("Blue\\n"); break;
        // No default - compiler warns if enum values missing! (with -Wswitch-enum)
    }
}

int main(void) {
    print_color(GREEN);
    return 0;
}`}
          output={`Green`}
          explanation={
            <>
              <p>Using <code>switch</code> with <code>enum</code> enables compiler warnings for unhandled cases (<code>-Wswitch-enum</code>).</p>
              <p>This is a major advantage over if-else for enum handling.</p>
            </>
          }
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: for Loop (kw-for)
 * ==========================================
 */
const forLoopSections = [
  {
    id: 'for-basics',
    title: 'for Loop',
    content: (
      <>
        <DefinitionBlock
          term="for"
          definition="Iteration statement with three optional expressions: initialization, condition, and update. Executes body while condition is true."
        />

        <SyntaxBlock title="for Syntax">
{`for (init; condition; update)
    statement;

for (init; condition; update) {
    statements;
}`}
        </SyntaxBlock>

        <KeyConcept>
          <strong>Execution flow:</strong><br/>
          1. <code>init</code> executes once (before first iteration)<br/>
          2. <code>condition</code> evaluated; if false (0), loop ends<br/>
          3. <code>body</code> executes<br/>
          4. <code>update</code> executes<br/>
          5. Repeat from step 2
        </KeyConcept>

        <CodeExample
          title="for Loop Examples"
          code={`#include <stdio.h>

int main(void) {
    // Print 1 to 5
    printf("1 to 5: ");
    for (int i = 1; i <= 5; i++) {
        printf("%d ", i);
    }
    printf("\\n");

    // Sum of first n numbers
    int n = 10, sum = 0;
    for (int i = 1; i <= n; i++) {
        sum += i;
    }
    printf("Sum 1 to %d = %d\\n", n, sum);

    // Countdown
    printf("Countdown: ");
    for (int i = 10; i >= 1; i--) {
        printf("%d ", i);
    }
    printf("\\n");

    // Multiple variables in init
    printf("i, j: ");
    for (int i = 0, j = 10; i < j; i++, j--) {
        printf("(%d,%d) ", i, j);
    }
    printf("\\n");

    return 0;
}`}
          output={`1 to 5: 1 2 3 4 5
Sum 1 to 10 = 55
Countdown: 10 9 8 7 6 5 4 3 2 1
i, j: (0,10) (1,9) (2,8) (3,7) (4,6)`}
          explanation={
            <>
              <p><code>int i = 1</code> in init — C99 allows declaration in for loop (scope limited to loop).</p>
              <p>All three expressions are optional: <code>for (;;)</code> is infinite loop.</p>
              <p>Multiple expressions separated by comma operator.</p>
            </>
          }
        />

        <DryRun
          title="Dry Run: for (int i = 1; i <= 3; i++)"
          headers={['Iteration', 'i (start)', 'Condition (i<=3)', 'Body', 'i (after update)']}
          rows={[
            ['1', '1', 'true', 'print 1', '2'],
            ['2', '2', 'true', 'print 2', '3'],
            ['3', '3', 'true', 'print 3', '4'],
            ['4', '4', 'false', 'exit loop', '—'],
          ]}
        />
      </>
    ),
  },
  {
    id: 'for-patterns',
    title: 'Common for Loop Patterns',
    content: (
      <>
        <CodeExample
          title="Pattern Examples"
          code={`#include <stdio.h>

int main(void) {
    // Multiplication table
    printf("Multiplication table for 7:\\n");
    for (int i = 1; i <= 10; i++) {
        printf("7 x %2d = %2d\\n", i, 7 * i);
    }

    // Factorial
    int n = 5;
    long long fact = 1;
    for (int i = 2; i <= n; i++) {
        fact *= i;
    }
    printf("\\n%d! = %lld\\n", n, fact);

    // Digit processing
    int num = 12345;
    printf("Digits of %d: ", num);
    for (int temp = num; temp > 0; temp /= 10) {
        printf("%d ", temp % 10);
    }
    printf("\\n");

    // Reverse a number
    int rev = 0;
    for (int temp = num; temp > 0; temp /= 10) {
        rev = rev * 10 + temp % 10;
    }
    printf("Reversed: %d\\n", rev);

    return 0;
}`}
          output={`Multiplication table for 7:
7 x  1 =  7
7 x  2 = 14
7 x  3 = 21
7 x  4 = 28
7 x  5 = 35
7 x  6 = 42
7 x  7 = 49
7 x  8 = 56
7 x  9 = 63
7 x 10 = 70

5! = 120
Digits of 12345: 5 4 3 2 1
Reversed: 54321`}
          explanation={
            <>
              <p>Multiplication table: classic beginner pattern.</p>
              <p>Factorial: accumulate product.</p>
              <p>Digit processing: <code>% 10</code> gets last digit, <code>/= 10</code> removes it.</p>
            </>
          }
        />

        <IncorrectCorrect
          incorrect={`for (int i = 0; i <= 10; i++) {
    // loop body
}
// i still accessible here in C89, not in C99+}`}
          correct={`// C99+: i scope limited to loop
for (int i = 0; i <= 10; i++) { ... }
// i NOT accessible here

// If you need i after loop:
int i;
for (i = 0; i <= 10; i++) { ... }
// i accessible`}
          incorrectLabel="Assuming i is accessible after loop"
          correctLabel="Scope Rules"
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: while Loop (kw-while)
 * ==========================================
 */
const whileLoopSections = [
  {
    id: 'while-basics',
    title: 'while Loop',
    content: (
      <>
        <DefinitionBlock
          term="while"
          definition="Pre-test loop: evaluates condition before each iteration. Executes body zero or more times while condition is true."
        />

        <SyntaxBlock title="while Syntax">
{`while (condition)
    statement;

while (condition) {
    statements;
}`}
        </SyntaxBlock>

        <KeyConcept>
          <strong>Execution flow:</strong><br/>
          1. Evaluate <code>condition</code><br/>
          2. If false (0), exit loop<br/>
          3. Execute <code>body</code><br/>
          4. Repeat from step 1<br/>
          <em>Body may execute zero times if condition initially false.</em>
        </KeyConcept>

        <CodeExample
          title="while Loop Examples"
          code={`#include <stdio.h>

int main(void) {
    // Print 1 to 5
    printf("1 to 5: ");
    int i = 1;
    while (i <= 5) {
        printf("%d ", i);
        i++;
    }
    printf("\\n");

    // Read until EOF
    printf("Enter numbers (Ctrl+D to end):\\n");
    int sum = 0, x;
    while (scanf("%d", &x) == 1) {
        sum += x;
    }
    printf("Sum: %d\\n", sum);

    // Menu loop
    int choice;
    do {
        printf("\\n1. Add\\n2. Subtract\\n3. Exit\\nChoice: ");
        scanf("%d", &choice);
        if (choice == 1) printf("Adding...\\n");
        else if (choice == 2) printf("Subtracting...\\n");
    } while (choice != 3);

    return 0;
}`}
          output={`1 to 5: 1 2 3 4 5
Enter numbers (Ctrl+D to end):
Sum: 0
1. Add
2. Subtract
3. Exit
Choice: 1
Adding...
1. Add
2. Subtract
3. Exit
Choice: 3`}
          explanation={
            <>
              <p><code>while (scanf(...) == 1)</code> reads until input fails or EOF.</p>
              <p><code>while</code> is ideal when iteration count is unknown.</p>
              <p>The menu example uses <code>do-while</code> (covered next) to show menu at least once.</p>
            </>
          }
        />

        <ComparisonTable
          title="for vs while"
          headers={['Aspect', 'for', 'while']}
          rows={[
            ['Known iterations', 'Natural', 'Works but verbose'],
            ['Unknown iterations', 'Awkward (for(;;))', 'Natural'],
            ['Initialization', 'In header', 'Before loop'],
            ['Update', 'In header', 'In body'],
            ['Scope of loop var', 'Limited to loop (C99)', 'Wider scope'],
          ]}
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: do-while Loop (kw-do-while)
 * ==========================================
 */
const doWhileSections = [
  {
    id: 'do-while-basics',
    title: 'do-while Loop',
    content: (
      <>
        <DefinitionBlock
          term="do-while"
          definition="Post-test loop: executes body first, then evaluates condition. Guarantees at least one execution."
        />

        <SyntaxBlock title="do-while Syntax">
{`do
    statement;
while (condition);

do {
    statements;
} while (condition);`}
        </SyntaxBlock>

        <KeyConcept>
          <strong>Execution flow:</strong><br/>
          1. Execute <code>body</code><br/>
          2. Evaluate <code>condition</code><br/>
          3. If true (non-zero), repeat from step 1<br/>
          <em>Body ALWAYS executes at least once.</em>
        </KeyConcept>

        <CodeExample
          title="do-while Examples"
          code={`#include <stdio.h>

int main(void) {
    // Menu (must show at least once)
    int choice;
    do {
        printf("\\n=== Calculator ===\\n");
        printf("1. Add\\n2. Subtract\\n3. Multiply\\n4. Exit\\n");
        printf("Choice: ");
        scanf("%d", &choice);

        if (choice >= 1 && choice <= 3) {
            int a, b;
            printf("Enter two numbers: ");
            scanf("%d %d", &a, &b);

            switch (choice) {
                case 1: printf("Result: %d\\n", a + b); break;
                case 2: printf("Result: %d\\n", a - b); break;
                case 3: printf("Result: %d\\n", a * b); break;
            }
        }
    } while (choice != 4);

    // Input validation loop
    int age;
    do {
        printf("\\nEnter age (1-120): ");
        scanf("%d", &age);
        if (age < 1 || age > 120) {
            printf("Invalid! Try again.\\n");
        }
    } while (age < 1 || age > 120);
    printf("Valid age: %d\\n", age);

    return 0;
}`}
          output={`=== Calculator ===
1. Add
2. Subtract
3. Multiply
4. Exit
Choice: 1
Enter two numbers: 10 5
Result: 15

=== Calculator ===
1. Add
2. Subtract
3. Multiply
4. Exit
Choice: 4

Enter age (1-120): 150
Invalid! Try again.
Enter age (1-120): 25
Valid age: 25`}
          explanation={
            <>
              <p>Menu: must display at least once → <code>do-while</code> perfect.</p>
              <p>Input validation: repeat until valid → <code>do-while</code> natural.</p>
              <p>Semicolon after <code>while (condition)</code> is required!</p>
            </>
          }
        />

        <ComparisonTable
          title="while vs do-while"
          headers={['Aspect', 'while', 'do-while']}
          rows={[
            ['Test timing', 'Pre-test (before body)', 'Post-test (after body)'],
            ['Minimum executions', '0', '1'],
            ['Use case', 'Condition known before first iteration', 'Body must run at least once'],
            ['Syntax', 'while (cond) { }', 'do { } while (cond);'],
          ]}
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: Nested Loops (kw-nested-loops)
 * ==========================================
 */
const nestedLoopsSections = [
  {
    id: 'nested-loops-basics',
    title: 'Nested Loops',
    content: (
      <>
        <KeyConcept>
          A loop inside another loop. Inner loop completes all iterations for each single iteration of outer loop.<br/>
          Total iterations = outer × inner (for simple cases).
        </KeyConcept>

        <CodeExample
          title="Nested Loop Patterns"
          code={`#include <stdio.h>

int main(void) {
    // Pattern: Rectangle
    printf("Rectangle 3x5:\\n");
    for (int row = 0; row < 3; row++) {
        for (int col = 0; col < 5; col++) {
            printf("* ");
        }
        printf("\\n");
    }

    // Pattern: Right Triangle
    printf("\\nRight Triangle:\\n");
    for (int row = 1; row <= 5; row++) {
        for (int col = 1; col <= row; col++) {
            printf("* ");
        }
        printf("\\n");
    }

    // Pattern: Pyramid
    printf("\\nPyramid:\\n");
    for (int row = 1; row <= 5; row++) {
        for (int space = 1; space <= 5 - row; space++) {
            printf("  ");
        }
        for (int col = 1; col <= 2 * row - 1; col++) {
            printf("* ");
        }
        printf("\\n");
    }

    // Multiplication table
    printf("\\nMultiplication Table:\\n");
    for (int i = 1; i <= 5; i++) {
        for (int j = 1; j <= 5; j++) {
            printf("%3d ", i * j);
        }
        printf("\\n");
    }

    return 0;
}`}
          output={`Rectangle 3x5:
* * * * *
* * * * *
* * * * *

Right Triangle:
*
* *
* * *
* * * *
* * * * *

Pyramid:
        *
      * * *
    * * * * *
  * * * * * * *
* * * * * * * * *

Multiplication Table:
  1   2   3   4   5
  2   4   6   8  10
  3   6   9  12  15
  4   8  12  16  20
  5  10  15  20  25`}
          explanation={
            <>
              <p>Rectangle: inner loop independent of outer.</p>
              <p>Triangle: inner loop bound depends on outer (<code>{'col <= row'}</code>).</p>
              <p>Pyramid: spaces + stars for centering.</p>
            </>
          }
        />

        <DryRun
          title="Dry Run: Nested Loop (outer 2, inner 3)"
          headers={['Outer i', 'Inner j', 'Action']}
          rows={[
            ['0', '0', 'print (0,0)'],
            ['0', '1', 'print (0,1)'],
            ['0', '2', 'print (0,2)'],
            ['0', '3', 'inner exits'],
            ['1', '0', 'print (1,0)'],
            ['1', '1', 'print (1,1)'],
            ['1', '2', 'print (1,2)'],
            ['1', '3', 'inner exits'],
            ['2', '—', 'outer exits'],
          ]}
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: break Statement (kw-break)
 * ==========================================
 */
const breakSections = [
  {
    id: 'break-basics',
    title: 'break Statement',
    content: (
      <>
        <DefinitionBlock
          term="break"
          definition="Immediately exits the innermost enclosing loop (<code>for</code>, <code>while</code>, <code>do-while</code>) or <code>switch</code> statement."
        />

        <KeyConcept>
          <code>break</code> only exits <strong>one level</strong> — the innermost loop/switch.<br/>
          In nested loops, breaks only the inner loop.
        </KeyConcept>

        <CodeExample
          title="break Examples"
          code={`#include <stdio.h>

int main(void) {
    // Break out of loop early
    printf("Break at 5: ");
    for (int i = 1; i <= 10; i++) {
        if (i == 5) break;
        printf("%d ", i);
    }
    printf("\\n");

    // Break in while
    int sum = 0;
    while (1) {  // Infinite loop
        int x;
        if (scanf("%d", &x) != 1) break;  // Exit on bad input
        if (x == 0) break;                 // Exit on sentinel
        sum += x;
    }
    printf("Sum: %d\\n", sum);

    // Break in nested loops (only breaks inner!)
    printf("\\nNested break:\\n");
    for (int i = 1; i <= 3; i++) {
        for (int j = 1; j <= 3; j++) {
            if (j == 2) break;
            printf("(%d,%d) ", i, j);
        }
        printf("| ");
    }
    printf("\\n");

    return 0;
}`}
          output={`Break at 5: 1 2 3 4
Sum: 0

Nested break:
(1,1) | (2,1) | (3,1) | `}
          explanation={
            <>
              <p>First loop: stops when <code>i == 5</code>, prints 1-4.</p>
              <p>Second loop: <code>while(1)</code> infinite loop, broken by input failure or sentinel 0.</p>
              <p>Nested: <code>break</code> only exits inner <code>j</code> loop; outer <code>i</code> continues.</p>
            </>
          }
        />

        <IncorrectCorrect
          incorrect={`for (int i = 0; i < 3; i++) {
    for (int j = 0; j < 3; j++) {
        if (found) break;  // Only breaks inner loop!
    }
    // i loop continues...`}
          correct={`// Option 1: Flag variable
bool found = false;
for (int i = 0; i < 3 && !found; i++) {
    for (int j = 0; j < 3; j++) {
        if (condition) { found = true; break; }
    }
}

// Option 2: Goto (controversial but valid for this)
for (int i = 0; i < 3; i++) {
    for (int j = 0; j < 3; j++) {
        if (condition) goto done;
    }
}
done:;`}
          incorrectLabel="Break Only Exits Inner Loop"
          correctLabel="Exiting Nested Loops"
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: continue Statement (kw-continue)
 * ==========================================
 */
const continueSections = [
  {
    id: 'continue-basics',
    title: 'continue Statement',
    content: (
      <>
        <DefinitionBlock
          term="continue"
          definition="Skips the rest of the current loop iteration and proceeds to the next iteration (update expression in for, condition in while/do-while)."
        />

        <KeyConcept>
          <code>continue</code> jumps to the <strong>loop's update/condition</strong>, not after the loop.<br/>
          In <code>for</code>: executes <code>update</code>, then checks <code>condition</code>.<br/>
          In <code>while</code>/<code>do-while</code>: checks <code>condition</code> immediately.
        </KeyConcept>

        <CodeExample
          title="continue Examples"
          code={`#include <stdio.h>

int main(void) {
    // Skip even numbers
    printf("Odd numbers 1-10: ");
    for (int i = 1; i <= 10; i++) {
        if (i % 2 == 0) continue;
        printf("%d ", i);
    }
    printf("\\n");

    // Skip negative numbers in sum
    int nums[] = {1, -2, 3, -4, 5, -6};
    int sum = 0;
    for (int i = 0; i < 6; i++) {
        if (nums[i] < 0) continue;
        sum += nums[i];
    }
    printf("Sum of positives: %d\\n", sum);

    // Continue in while
    printf("Processing (skip 0): ");
    int x;
    while (scanf("%d", &x) == 1) {
        if (x == 0) continue;
        printf("%d ", x * 2);
    }
    printf("\\n");

    return 0;
}`}
          output={`Odd numbers 1-10: 1 3 5 7 9
Sum of positives: 9
Processing (skip 0): `}
          explanation={
            <>
              <p>First loop: <code>continue</code> skips <code>printf</code> for even numbers, goes to <code>i++</code>.</p>
              <p>Second loop: negative numbers skipped in sum.</p>
              <p>Third: <code>continue</code> jumps to <code>while</code> condition check.</p>
            </>
          }
        />

        <WarningCallout title="continue in while/do-while with Increment">
          <p>If loop variable incremented in body, <code>continue</code> skips it — infinite loop!</p>
          <CodeExample
            title="Dangerous Pattern"
            code={`// BAD - infinite loop if continue hits
int i = 0;
while (i < 10) {
    if (i == 5) continue;  // Skips i++!
    printf("%d ", i);
    i++;
}

// GOOD - increment before continue or use for loop
int i = 0;
while (i < 10) {
    if (i == 5) { i++; continue; }
    printf("%d ", i);
    i++;
}`}
          />
        </WarningCallout>

        <ComparisonTable
          title="break vs continue"
          headers={['Aspect', 'break', 'continue']}
          rows={[
            ['Effect', 'Exits loop entirely', 'Skips to next iteration'],
            ['Loop variable (for)', 'No more updates', 'Update executes'],
            ['Condition (while)', 'Not rechecked', 'Rechecked immediately'],
            ['Use case', 'Found target, error, sentinel', 'Filter items, skip invalid'],
          ]}
        />
      </>
    ),
  },
];

/**
 * Export all control flow lessons
 */
export const controlFlowLessons = {
  // if
  'kw-if': createLesson('kw-if', ifSections),

  // if-else
  'kw-else': createLesson('kw-else', ifElseSections),

  // else-if
  // (covered in if-else lesson)

  // nested if

  // switch
  'kw-switch': createLesson('kw-switch', switchSections),

  // for loop
  'kw-for': createLesson('kw-for', forLoopSections),

  // while loop
  'kw-while': createLesson('kw-while', whileLoopSections),

  // do-while
  'kw-do-while': createLesson('kw-do-while', doWhileSections),

  // nested loops
  'kw-nested-loops': createLesson('kw-nested-loops', nestedLoopsSections),

  // break
  'kw-break': createLesson('kw-break', breakSections),

  // continue
  'kw-continue': createLesson('kw-continue', continueSections),
};