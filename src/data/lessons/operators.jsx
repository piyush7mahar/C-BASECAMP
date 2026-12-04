/**
 * Operator Lessons
 * Covers: Arithmetic, Relational, Logical, Assignment, Increment/Decrement,
 * Bitwise, Conditional/Ternary, Operator Precedence, Operator Associativity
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
 * LESSON: Arithmetic Operators (op-multiply, need op-add, op-subtract, op-divide, op-modulo)
 * ==========================================
 */
const arithmeticSections = [
  {
    id: 'arithmetic-overview',
    title: 'Arithmetic Operators Overview',
    content: (
      <>
        <ComparisonTable
          title="Arithmetic Operators"
          headers={['Operator', 'Name', 'Example', 'Result']}
          rows={[
            ['<code>+</code>', 'Addition', '<code>a + b</code>', 'Sum of a and b'],
            ['<code>-</code>', 'Subtraction', '<code>a - b</code>', 'Difference of a and b'],
            ['<code>*</code>', 'Multiplication', '<code>a * b</code>', 'Product of a and b'],
            ['<code>/</code>', 'Division', '<code>a / b</code>', 'Quotient of a / b'],
            ['<code>%</code>', 'Remainder (Modulo)', '<code>a % b</code>', 'Remainder of a / b'],
          ]}
        />

        <KeyConcept>
          <strong>Integer division</strong> truncates toward zero (drops fractional part).<br/>
          <strong>Remainder (%)</strong> sign follows the dividend (numerator) in C99+.
        </KeyConcept>

        <CodeExample
          title="Arithmetic Operations"
          code={`#include <stdio.h>

int main(void) {
    int a = 17, b = 5;

    printf("a = %d, b = %d\\n", a, b);
    printf("a + b = %d\\n", a + b);   // 22
    printf("a - b = %d\\n", a - b);   // 12
    printf("a * b = %d\\n", a * b);   // 85
    printf("a / b = %d\\n", a / b);   // 3 (integer division!)
    printf("a %% b = %d\\n", a % b);   // 2 (remainder)

    // Float division
    float fa = 17.0f, fb = 5.0f;
    printf("\\nFloat: fa = %.1f, fb = %.1f\\n", fa, fb);
    printf("fa / fb = %.2f\\n", fa / fb);  // 3.40

    // Negative numbers
    int neg = -17;
    printf("\\nNegative: %d / %d = %d\\n", neg, b, neg / b);   // -3
    printf("%d %% %d = %d\\n", neg, b, neg % b);                // -2 (C99: sign of dividend)

    return 0;
}`}
          output={`a = 17, b = 5
a + b = 22
a - b = 12
a * b = 85
a / b = 3
a % b = 2

Float: fa = 17.0, fb = 5.0
fa / fb = 3.40

Negative: -17 / 5 = -3
-17 % 5 = -2`}
          explanation={
            <>
              <p>Integer division <code>17 / 5 = 3</code>, not 3.4.</p>
              <p>Remainder <code>17 % 5 = 2</code> because <code>17 = 5 * 3 + 2</code>.</p>
              <p>For negative: <code>-17 / 5 = -3</code>, <code>-17 % 5 = -2</code> (C99 truncates toward zero).</p>
              <p>Pre-C99: implementation-defined for negative remainder.</p>
            </>
          }
        />

        <WarningCallout title="Integer Division Pitfall">
          <p><code>int result = 5 / 2;</code> → <code>result = 2</code> (not 2.5!)</p>
          <p>Fix: <code>float result = 5.0 / 2;</code> or <code>float result = (float)5 / 2;</code></p>
        </WarningCallout>
      </>
    ),
  },
  {
    id: 'arithmetic-precedence',
    title: 'Arithmetic Precedence and Associativity',
    content: (
      <>
        <ComparisonTable
          title="Arithmetic Operator Precedence (High to Low)"
          headers={['Precedence', 'Operators', 'Associativity']}
          rows={[
            ['1 (highest)', '<code>+</code> (unary), <code>-</code> (unary), <code>++</code>, <code>--</code>', 'Right-to-left'],
            ['2', '<code>*</code>, <code>/</code>, <code>%</code>', 'Left-to-right'],
            ['3 (lowest)', '<code>+</code> (binary), <code>-</code> (binary)', 'Left-to-right'],
          ]}
        />

        <CodeExample
          title="Precedence Examples"
          code={`#include <stdio.h>

int main(void) {
    int a = 10, b = 5, c = 2;

    // * and / before + and -
    printf("a + b * c = %d\\n", a + b * c);       // 10 + (5*2) = 20
    printf("(a + b) * c = %d\\n", (a + b) * c);   // (10+5)*2 = 30

    // Left-to-right for same precedence
    printf("a / b * c = %d\\n", a / b * c);       // (10/5)*2 = 4
    printf("a * b / c = %d\\n", a * b / c);       // (10*5)/2 = 25

    // Unary minus
    printf("-a + b = %d\\n", -a + b);             // (-10) + 5 = -5
    printf("-(a + b) = %d\\n", -(a + b));         // -(10+5) = -15

    return 0;
}`}
          output={`a + b * c = 20
(a + b) * c = 30
a / b * c = 4
a * b / c = 25
-a + b = -5
-(a + b) = -15`}
          explanation={
            <>
              <p>Multiplication/division/modulo bind tighter than addition/subtraction.</p>
              <p>Same precedence: left-to-right associativity.</p>
              <p>Use parentheses to make intent explicit and avoid bugs.</p>
            </>
          }
        />
      </>
    ),
  },
  {
    id: 'modulo-details',
    title: 'Remainder (%) Operator Details',
    content: (
      <>
        <KeyConcept>
          <code>a % b</code> = <code>a - (a / b) * b</code> (C99+).<br/>
          Result has the same sign as the dividend (<code>a</code>).
        </KeyConcept>

        <CodeExample
          title="Modulo Behavior"
          code={`#include <stdio.h>

int main(void) {
    // Positive dividends
    printf("17 %% 5 = %d\\n", 17 % 5);    // 2
    printf("17 %% -5 = %d\\n", 17 % -5);   // 2

    // Negative dividends (C99: sign follows dividend)
    printf("-17 %% 5 = %d\\n", -17 % 5);   // -2
    printf("-17 %% -5 = %d\\n", -17 % -5); // -2

    // Practical uses
    int n = 1234;
    printf("\\nLast digit of %d: %d\\n", n, n % 10);        // 4
    printf("Last 2 digits: %d\\n", n % 100);                 // 34
    printf("Is even: %s\\n", n % 2 == 0 ? "yes" : "no");    // yes

    // Wrapping (circular buffer)
    int size = 5;
    for (int i = 0; i < 12; i++) {
        printf("index %d → slot %d\\n", i, i % size);
    }

    return 0;
}`}
          output={`17 % 5 = 2
17 % -5 = 2
-17 % 5 = -2
-17 % -5 = -2

Last digit of 1234: 4
Last 2 digits: 34
Is even: yes
index 0 → slot 0
index 1 → slot 1
index 2 → slot 2
index 3 → slot 3
index 4 → slot 4
index 5 → slot 0
index 6 → slot 1
index 7 → slot 2
index 8 → slot 3
index 9 → slot 4
index 10 → slot 0
index 11 → slot 1`}
          explanation={
            <>
              <p>Modulo is useful for: extracting digits, even/odd checks, circular buffers, wrapping indices.</p>
              <p>In C99+, <code>-17 % 5 = -2</code> (not 3 as in Python/mathematics).</p>
              <p>For positive modulo: <code>((a % b) + b) % b</code>.</p>
            </>
          }
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: Relational Operators (op-equal, op-not-equal, need op-less, op-greater, op-less-equal, op-greater-equal)
 * ==========================================
 */
const relationalSections = [
  {
    id: 'relational-overview',
    title: 'Relational (Comparison) Operators',
    content: (
      <>
        <ComparisonTable
          title="Relational Operators"
          headers={['Operator', 'Name', 'Example', 'Result (true=1, false=0)']}
          rows={[
            ['<code>==</code>', 'Equal to', '<code>a == b</code>', '1 if equal, 0 otherwise'],
            ['<code>!=</code>', 'Not equal to', '<code>a != b</code>', '1 if not equal, 0 otherwise'],
            ['<code><</code>', 'Less than', '<code>a < b</code>', '1 if a less than b'],
            ['<code>></code>', 'Greater than', '<code>a > b</code>', '1 if a greater than b'],
            ['<code><=</code>', 'Less than or equal', '<code>a <= b</code>', '1 if a ≤ b'],
            ['<code>>=</code>', 'Greater than or equal', '<code>a >= b</code>', '1 if a ≥ b'],
          ]}
        />

        <KeyConcept>
          Relational operators return <strong>int</strong>: <code>1</code> for true, <code>0</code> for false.<br/>
          They have <strong>lower precedence</strong> than arithmetic operators.
        </KeyConcept>

        <CodeExample
          title="Comparison Examples"
          code={`#include <stdio.h>

int main(void) {
    int a = 10, b = 20;

    printf("a = %d, b = %d\\n", a, b);
    printf("a == b: %d\\n", a == b);  // 0
    printf("a != b: %d\\n", a != b);  // 1
    printf("a < b:  %d\\n", a < b);   // 1
    printf("a > b:  %d\\n", a > b);   // 0
    printf("a <= b: %d\\n", a <= b);  // 1
    printf("a >= b: %d\\n", a >= b);  // 0

    // Chained comparisons DON'T work as in math!
    // a < b < c is (a < b) < c → 1 < c or 0 < c
    int c = 30;
    printf("\\na < b < c: %d\\n", a < b < c);  // (10<20)=1, then 1<30=1
    printf("(a < b) && (b < c): %d\\n", (a < b) && (b < c));  // Correct way

    // Result can be used in arithmetic
    int diff = (a > b) * 100 + (a < b) * 200;
    printf("\\nArithmetic with bool: %d\\n", diff);  // 200

    return 0;
}`}
          output={`a = 10, b = 20
a == b: 0
a != b: 1
a < b: 1
a > b: 0
a <= b: 1
a >= b: 0

a < b < c: 1
(a < b) && (b < c): 1

Arithmetic with bool: 200`}
          explanation={
            <>
              <p><code>{'a < b < c'}</code> does NOT mean "a &lt; b AND b &lt; c" in C.</p>
              <p>It parses as <code>{'(a < b) < c'}</code> → <code>{'1 < c'}</code> (since <code>{'a<b'}</code> is true=1).</p>
              <p>Use <code>&&</code> for logical AND: <code>{'(a < b) && (b < c)'}</code>.</p>
            </>
          }
        />

        <WarningCallout title="= vs ==">
          <p><code>if (x = 5)</code> assigns 5 to x, then evaluates to 5 (true) — almost always a bug!</p>
          <p><code>if (x == 5)</code> compares x to 5.</p>
          <p>Some compilers warn with <code>-Wparentheses</code> or <code>-Werror=parentheses</code>.</p>
          <p>Yoda notation: <code>if (5 == x)</code> — makes assignment a compile error.</p>
        </WarningCallout>
      </>
    ),
  },
  {
    id: 'floating-point-comparison',
    title: 'Floating-Point Comparison',
    content: (
      <>
        <WarningCallout title="Never Use == for Float/Double">
          <p>Floating-point arithmetic has rounding errors. <code>0.1 + 0.2 == 0.3</code> is <strong>false</strong> in C.</p>
        </WarningCallout>

        <CodeExample
          title="Correct Float Comparison"
          code={`#include <stdio.h>
#include <math.h>
#include <float.h>

int float_equal(float a, float b, float epsilon) {
    return fabsf(a - b) <= epsilon;
}

int double_equal(double a, double b, double epsilon) {
    return fabs(a - b) <= epsilon;
}

int main(void) {
    float f1 = 0.1f + 0.2f;
    float f2 = 0.3f;

    printf("0.1f + 0.2f = %.20f\\n", f1);
    printf("0.3f = %.20f\\n", f2);
    printf("f1 == f2: %s\\n", f1 == f2 ? "true" : "false");  // false!

    // Epsilon comparison
    const float EPS = 1e-6f;
    printf("|f1 - f2| <= EPS: %s\\n", float_equal(f1, f2, EPS) ? "true" : "false");

    // Relative comparison for large numbers
    double d1 = 1e10 + 1e-5;
    double d2 = 1e10;
    const double REL_EPS = 1e-9;
    int rel_equal = fabs(d1 - d2) <= REL_EPS * fmax(fabs(d1), fabs(d2));
    printf("\\nLarge numbers relative equal: %s\\n", rel_equal ? "true" : "false");

    return 0;
}`}
          output={`0.1f + 0.2f = 0.30000001192092895508
0.3f = 0.30000000000000000000
f1 == f2: false
|f1 - f2| <= EPS: true

Large numbers relative equal: true`}
          explanation={
            <>
              <p>Use absolute epsilon for values near 1.0.</p>
              <p>Use relative epsilon for large values: <code>{'|a-b| <= eps * max(|a|,|b|)'}</code>.</p>
              <p><code>FLT_EPSILON</code> and <code>DBL_EPSILON</code> are machine epsilons (difference between 1 and next representable).</p>
            </>
          }
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: Logical Operators (op-and, op-or, op-not)
 * ==========================================
 */
const logicalSections = [
  {
    id: 'logical-overview',
    title: 'Logical Operators',
    content: (
      <>
        <ComparisonTable
          title="Logical Operators"
          headers={['Operator', 'Name', 'Description', 'Short-Circuit?']}
          rows={[
            ['<code>&&</code>', 'Logical AND', 'True if both operands true', 'Yes (left-to-right)'],
            ['<code>||</code>', 'Logical OR', 'True if at least one true', 'Yes (left-to-right)'],
            ['<code>!</code>', 'Logical NOT', 'Inverts truth value', 'N/A (unary)'],
          ]}
        />

        <KeyConcept>
          <strong>Short-circuit evaluation:</strong> Right operand is not evaluated if the result is determined by the left operand.<br/>
          <code>&&</code>: if left is false (0), right is skipped.<br/>
          <code>||</code>: if left is true (non-zero), right is skipped.
        </KeyConcept>

        <CodeExample
          title="Logical Operator Examples"
          code={`#include <stdio.h>

int side_effect(int x) {
    printf("  side_effect(%d) called\\n", x);
    return x;
}

int main(void) {
    int a = 1, b = 0, c = 5;

    // && short-circuit
    printf("a && side_effect(c):\\n");
    int r1 = a && side_effect(c);  // Evaluates side_effect
    printf("Result: %d\\n\\n", r1);

    printf("b && side_effect(c):\\n");
    int r2 = b && side_effect(c);  // SKIPS side_effect (b is 0)
    printf("Result: %d\\n\\n", r2);

    // || short-circuit
    printf("b || side_effect(c):\\n");
    int r3 = b || side_effect(c);  // Evaluates side_effect
    printf("Result: %d\\n\\n", r3);

    printf("a || side_effect(c):\\n");
    int r4 = a || side_effect(c);  // SKIPS side_effect (a is 1)
    printf("Result: %d\\n\\n", r4);

    // ! operator
    printf("!a = %d\\n", !a);   // 0
    printf("!b = %d\\n", !b);   // 1
    printf("!!c = %d\\n", !!c); // 1 (normalize to 0/1)

    return 0;
}`}
          output={`a && side_effect(c):
  side_effect(5) called
Result: 1

b && side_effect(c):
Result: 0

b || side_effect(c):
  side_effect(5) called
Result: 1

a || side_effect(c):
Result: 1

!a = 0
!b = 1
!!c = 1`}
          explanation={
            <>
              <p>Short-circuit allows safe patterns like <code>{'ptr && ptr->member'}</code>.</p>
              <p><code>!!x</code> is a common idiom to convert any non-zero to 1, zero to 0.</p>
              <p>Logical operators return <code>int</code> (0 or 1).</p>
            </>
          }
        />

        <ComparisonTable
          title="Truth Tables"
          headers={['a', 'b', 'a && b', 'a || b', '!a', '!b']}
          rows={[
            ['0', '0', '0', '0', '1', '1'],
            ['0', '1', '0', '1', '1', '0'],
            ['1', '0', '0', '1', '0', '1'],
            ['1', '1', '1', '1', '0', '0'],
          ]}
        />
      </>
    ),
  },
  {
    id: 'logical-vs-bitwise',
    title: 'Logical vs Bitwise Operators',
    content: (
      <>
        <WarningCallout title="Common Confusion: && vs &, || vs |">
          <p><code>&&</code> and <code>||</code> are <strong>logical</strong> (boolean) — work on truth values.</p>
          <p><code>&</code> and <code>|</code> are <strong>bitwise</strong> — work on individual bits.</p>
        </WarningCallout>

        <CodeExample
          title="Logical vs Bitwise"
          code={`#include <stdio.h>

int main(void) {
    int a = 5;   // 0101
    int b = 3;   // 0011

    printf("a = %d (0x%X), b = %d (0x%X)\\n", a, a, b, b);

    // Logical
    printf("a && b = %d (both non-zero → true)\\n", a && b);
    printf("a || b = %d (at least one non-zero → true)\\n", a || b);

    // Bitwise
    printf("a & b = %d (0x%X)  // 0101 & 0011 = 0001\\n", a & b, a & b);
    printf("a | b = %d (0x%X)  // 0101 | 0011 = 0111\\n", a | b, a | b);
    printf("a ^ b = %d (0x%X)  // 0101 ^ 0011 = 0110\\n", a ^ b, a ^ b);

    // Logical with non-1 values
    int x = 10, y = 20;
    printf("\\nx = %d, y = %d\\n", x, y);
    printf("x && y = %d (not 1 && 1, but true && true)\\n", x && y);

    return 0;
}`}
          output={`a = 5 (0x5), b = 3 (0x3)
a && b = 1 (both non-zero → true)
a || b = 1 (at least one non-zero → true)
a & b = 1 (0x1)  // 0101 & 0011 = 0001
a | b = 7 (0x7)  // 0101 | 0011 = 0111
a ^ b = 6 (0x6)  // 0101 ^ 0011 = 0110

x = 10, y = 20
x && y = 1 (not 1 && 1, but true && true)`}
          explanation={
            <>
              <p>Logical: any non-zero is "true", result is always 0 or 1.</p>
              <p>Bitwise: operates on each bit independently, result can be any value.</p>
              <p>For flags/bitmasks, use <code>&</code>, <code>|</code>, <code>^</code>, <code>~</code>.</p>
            </>
          }
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: Assignment Operators (op-assign, op-compound-assign)
 * ==========================================
 */
const assignmentSections = [
  {
    id: 'assignment-overview',
    title: 'Assignment Operators',
    content: (
      <>
        <ComparisonTable
          title="Assignment Operators"
          headers={['Operator', 'Name', 'Example', 'Equivalent To']}
          rows={[
            ['<code>=</code>', 'Simple assignment', '<code>a = b</code>', '—'],
            ['<code>+=</code>', 'Add and assign', '<code>a += b</code>', '<code>a = a + b</code>'],
            ['<code>-=</code>', 'Subtract and assign', '<code>a -= b</code>', '<code>a = a - b</code>'],
            ['<code>*=</code>', 'Multiply and assign', '<code>a *= b</code>', '<code>a = a * b</code>'],
            ['<code>/=</code>', 'Divide and assign', '<code>a /= b</code>', '<code>a = a / b</code>'],
            ['<code>%=</code>', 'Modulo and assign', '<code>a %= b</code>', '<code>a = a % b</code>'],
            ['<code>&=</code>', 'Bitwise AND assign', '<code>a &= b</code>', '<code>a = a & b</code>'],
            ['<code>|=</code>', 'Bitwise OR assign', '<code>a |= b</code>', '<code>a = a | b</code>'],
            ['<code>^=</code>', 'Bitwise XOR assign', '<code>a ^= b</code>', '<code>a = a ^ b</code>'],
            ['<code><<=</code>', 'Left shift assign', '<code>a <<= b</code>', '<code>a = a << b</code>'],
            ['<code>>>=</code>', 'Right shift assign', '<code>a >>= b</code>', '<code>a = a >> b</code>'],
          ]}
        />

        <KeyConcept>
          Compound assignment <code>a op= b</code> evaluates <code>a</code> only once.<br/>
          Equivalent to <code>a = a op b</code> but <code>a</code> is evaluated once (matters for side effects).
        </KeyConcept>

        <CodeExample
          title="Assignment Examples"
          code={`#include <stdio.h>

int get_index(void) {
    static int idx = 0;
    printf("  get_index() called, returning %d\\n", idx);
    return idx++;
}

int main(void) {
    int a = 10;
    a += 5;
    printf("a += 5 → %d\\n", a);  // 15

    a = 10;
    a *= 2 + 3;  // a = a * (2+3) = 10 * 5 = 50
    printf("a *= 2+3 → %d\\n", a);

    // Side effect difference
    int arr[5] = {0};
    printf("\\nSimple assignment:\\n");
    arr[get_index()] = arr[get_index()] + 1;  // get_index called TWICE!

    printf("\\nCompound assignment:\\n");
    arr[get_index()] += 1;  // get_index called ONCE!

    return 0;
}`}
          output={`a += 5 → 15
a *= 2+3 → 50

Simple assignment:
  get_index() called, returning 0
  get_index() called, returning 1

Compound assignment:
  get_index() called, returning 2`}
          explanation={
            <>
              <p><code>arr[get_index()] = arr[get_index()] + 1</code> calls <code>get_index()</code> twice (index 0 and 1).</p>
              <p><code>arr[get_index()] += 1</code> calls <code>get_index()</code> once (index 2).</p>
              <p>Compound assignment is safer and clearer when the LHS has side effects.</p>
            </>
          }
        />

        <WarningCallout title="Assignment in Conditions">
          <p><code>if (x = y)</code> assigns y to x, then tests x.</p>
          <p>Almost always a typo for <code>if (x == y)</code>.</p>
          <p>If intentional, write <code>if ((x = y) != 0)</code> to make it clear.</p>
        </WarningCallout>
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: Increment and Decrement (op-increment, op-decrement)
 * ==========================================
 */
const incrementSections = [
  {
    id: 'inc-dec-overview',
    title: 'Increment (++) and Decrement (--) Operators',
    content: (
      <>
        <ComparisonTable
          title="Increment/Decrement Forms"
          headers={['Form', 'Name', 'Effect', 'Value of Expression']}
          rows={[
            ['<code>++x</code>', 'Prefix increment', 'Increment x', 'New value of x'],
            ['<code>x++</code>', 'Postfix increment', 'Increment x', 'Old value of x'],
            ['<code>--x</code>', 'Prefix decrement', 'Decrement x', 'New value of x'],
            ['<code>x--</code>', 'Postfix decrement', 'Decrement x', 'Old value of x'],
          ]}
        />

        <KeyConcept>
          Both forms modify the variable. The difference is the <strong>value of the expression</strong>.
        </KeyConcept>

        <CodeExample
          title="Prefix vs Postfix"
          code={`#include <stdio.h>

int main(void) {
    int a = 5, b = 5;

    printf("Initial: a = %d, b = %d\\n", a, b);

    // Prefix
    int pre = ++a;
    printf("++a: a = %d, expression = %d\\n", a, pre);

    // Postfix
    int post = b++;
    printf("b++: b = %d, expression = %d\\n", b, post);

    // In expressions
    int x = 10;
    int y = ++x + 5;  // x=11, y=16
    printf("\\n++x + 5: x=%d, y=%d\\n", x, y);

    x = 10;
    y = x++ + 5;  // y=15, x=11
    printf("x++ + 5: x=%d, y=%d\\n", x, y);

    // Multiple in one expression (UB in C!)
    // int z = ++x + x++;  // UNDEFINED BEHAVIOR - don't do this!

    return 0;
}`}
          output={`Initial: a = 5, b = 5
++a: a = 6, expression = 6
b++: b = 6, expression = 5

++x + 5: x=11, y=16
x++ + 5: x=11, y=15}`}
          explanation={
            <>
              <p>Prefix: increment first, then use new value.</p>
              <p>Postfix: use old value, then increment.</p>
              <p>In simple statements (<code>x++;</code> vs <code>++x;</code>), result is identical.</p>
            </>
          }
        />

        <WarningCallout title="Undefined Behavior: Multiple Modifications">
          <p><code>x = x++ + ++x;</code> — <strong>undefined behavior</strong> (unsequenced modifications).</p>
          <p><code>a[i] = i++;</code> — <strong>undefined behavior</strong>.</p>
          <p>C does not specify order of evaluation for most operators.</p>
          <p>Use separate statements for clarity and defined behavior.</p>
        </WarningCallout>
      </>
    ),
  },
  {
    id: 'inc-dec-in-loops',
    title: 'Increment/Decrement in Loops',
    content: (
      <>
        <CodeExample
          title="Loop Patterns"
          code={`#include <stdio.h>

int main(void) {
    // Standard for loop: prefix or postfix doesn't matter here
    printf("for (int i = 0; i < 3; ++i): ");
    for (int i = 0; i < 3; ++i) printf("%d ", i);
    printf("\\n");

    printf("for (int i = 0; i < 3; i++): ");
    for (int i = 0; i < 3; i++) printf("%d ", i);
    printf("\\n");

    // While with postfix
    printf("\\nwhile (n-- > 0): ");
    int n = 3;
    while (n-- > 0) printf("%d ", n);
    printf(" (n = %d)\\n", n);

    // Prefix in condition
    printf("while (--n > 0): ");
    n = 3;
    while (--n > 0) printf("%d ", n);
    printf(" (n = %d)\\n", n);

    return 0;
}`}
          output={`for (int i = 0; i < 3; ++i): 0 1 2
for (int i = 0; i < 3; i++): 0 1 2

while (n-- > 0): 2 1 0  (n = -1)
while (--n > 0): 1 0  (n = 0)`}
          explanation={
            <>
              <p>In <code>for</code> loops, <code>i++</code> and <code>++i</code> in the increment clause are equivalent (result discarded).</p>
              <p><code>{'while (n-- > 0)'}</code> is a common idiom: tests current value, then decrements.</p>
              <p><code>{'while (--n > 0)'}</code> decrements first, then tests.</p>
            </>
          }
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: Bitwise Operators (op-bitwise-and, op-bitwise-or, op-bitwise-xor, op-bitwise-not, op-shift-left, op-shift-right)
 * ==========================================
 */
const bitwiseSections = [
  {
    id: 'bitwise-overview',
    title: 'Bitwise Operators',
    content: (
      <>
        <ComparisonTable
          title="Bitwise Operators"
          headers={['Operator', 'Name', 'Description', 'Truth Table (per bit)']}
          rows={[
            ['<code>&</code>', 'Bitwise AND', '1 if both bits are 1', '0&0=0, 0&1=0, 1&0=0, 1&1=1'],
            ['<code>|</code>', 'Bitwise OR', '1 if either bit is 1', '0|0=0, 0|1=1, 1|0=1, 1|1=1'],
            ['<code>^</code>', 'Bitwise XOR', '1 if bits differ', '0^0=0, 0^1=1, 1^0=1, 1^1=0'],
            ['<code>~</code>', 'Bitwise NOT', 'Inverts each bit', '~0=1, ~1=0'],
            ['<code><<</code>', 'Left shift', 'Shifts bits left, fills with 0', 'x << n = x * 2^n'],
            ['<code>>></code>', 'Right shift', 'Shifts bits right', 'Unsigned: logical; Signed: implementation-defined'],
          ]}
        />

        <CodeExample
          title="Bitwise Operations"
          code={`#include <stdio.h>

void print_bits(unsigned char x) {
    for (int i = 7; i >= 0; i--) {
        printf("%d", (x >> i) & 1);
    }
}

int main(void) {
    unsigned char a = 0b01010101;  // 0x55 = 85
    unsigned char b = 0b00001111;  // 0x0F = 15

    printf("a = %d (", a); print_bits(a); printf(")\\n");
    printf("b = %d (", b); print_bits(b); printf(")\\n\\n");

    printf("a & b = %d (", a & b); print_bits(a & b); printf(")  // Mask lower 4 bits\\n");
    printf("a | b = %d (", a | b); print_bits(a | b); printf(")  // Set lower 4 bits\\n");
    printf("a ^ b = %d (", a ^ b); print_bits(a ^ b); printf(")  // Toggle lower 4 bits\\n");
    printf("~a = %d (", (unsigned char)~a); print_bits(~a); printf(")  // Invert all bits\\n");

    // Shifts
    printf("\\na << 2 = %d (", a << 2); print_bits(a << 2); printf(")  // Multiply by 4\\n");
    printf("a >> 2 = %d (", a >> 2); print_bits(a >> 2); printf(")  // Divide by 4\\n");

    return 0;
}`}
          output={`a = 85 (01010101)
b = 15 (00001111)

a & b = 5 (00000101)  // Mask lower 4 bits
a | b = 95 (01011111)  // Set lower 4 bits
a ^ b = 90 (01011010)  // Toggle lower 4 bits
~a = 170 (10101010)  // Invert all bits

a << 2 = 84 (01010100)  // Multiply by 4
a >> 2 = 21 (00010101)  // Divide by 4`}
          explanation={
            <>
              <p><code>&</code> used for <strong>masking</strong> (extracting bits).</p>
              <p><code>|</code> used for <strong>setting</strong> bits.</p>
              <p><code>^</code> used for <strong>toggling</strong> bits.</p>
              <p><code>~</code> used for <strong>inverting</strong> / creating masks.</p>
              <p>Shifts: <code>{'x << n'}</code> = <code>x * 2^n</code>, <code>{'x >> n'}</code> = <code>x / 2^n</code> (unsigned).</p>
            </>
          }
        />

        <WarningCallout title="Shift Undefined Behavior">
          <ul>
            <li>Shift by ≥ width of type: <code>{'int x = 1 << 32;'}</code> (UB if int is 32-bit)</li>
            <li>Shift negative signed value: <code>{'-1 >> 1'}</code> (implementation-defined, often arithmetic shift)</li>
            <li>Left shift into sign bit: <code>{'INT_MAX << 1'}</code> (UB)</li>
          </ul>
        </WarningCallout>
      </>
    ),
  },
  {
    id: 'bitwise-practical',
    title: 'Practical Bitwise Patterns',
    content: (
      <>
        <CodeExample
          title="Common Bitwise Idioms"
          code={`#include <stdio.h>
#include <stdbool.h>

// Check if bit is set
bool is_bit_set(unsigned int x, int n) {
    return (x & (1u << n)) != 0;
}

// Set bit
unsigned int set_bit(unsigned int x, int n) {
    return x | (1u << n);
}

// Clear bit
unsigned int clear_bit(unsigned int x, int n) {
    return x & ~(1u << n);
}

// Toggle bit
unsigned int toggle_bit(unsigned int x, int n) {
    return x ^ (1u << n);
}

// Check if power of two
bool is_power_of_two(unsigned int x) {
    return x && !(x & (x - 1));
}

// Swap without temp (XOR swap)
void xor_swap(int *a, int *b) {
    if (a != b) {
        *a ^= *b;
        *b ^= *a;
        *a ^= *b;
    }
}

int main(void) {
    unsigned int flags = 0;

    // Set bits 0, 3, 5
    flags = set_bit(flags, 0);
    flags = set_bit(flags, 3);
    flags = set_bit(flags, 5);
    printf("flags = 0x%X\\n", flags);

    // Check bit 3
    printf("bit 3 set: %s\\n", is_bit_set(flags, 3) ? "yes" : "no");

    // Toggle bit 0
    flags = toggle_bit(flags, 0);
    printf("after toggle 0: 0x%X\\n", flags);

    // Power of two check
    for (int i = 1; i <= 16; i++) {
        if (is_power_of_two(i)) printf("%d is power of 2\\n", i);
    }

    return 0;
}`}
          output={`flags = 0x29
bit 3 set: yes
after toggle 0: 0x28
1 is power of 2
2 is power of 2
4 is power of 2
8 is power of 2
16 is power of 2`}
          explanation={
            <>
              <p><code>{'1u << n'}</code> creates a mask with bit <code>n</code> set.</p>
              <p><code>{'~(1u << n)'}</code> creates a mask with all bits set except <code>n</code>.</p>
              <p><code>x & (x - 1)</code> clears the lowest set bit — zero for powers of two.</p>
              <p>XOR swap is a curiosity; use temp variable in practice (clearer, same speed).</p>
            </>
          }
        />

        <DryRun
          title="XOR Swap Dry Run: a=5, b=9"
          headers={['Step', 'Operation', 'a (binary)', 'b (binary)', 'a (dec)', 'b (dec)']}
          rows={[
            ['Start', '—', '0101', '1001', '5', '9'],
            ['1', 'a ^= b', '1100', '1001', '12', '9'],
            ['2', 'b ^= a', '1100', '0101', '12', '5'],
            ['3', 'a ^= b', '0101', '0101', '5', '5'],
          ]}
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: Conditional/Ternary Operator (op-ternary)
 * ==========================================
 */
const ternarySections = [
  {
    id: 'ternary-overview',
    title: 'Conditional (Ternary) Operator ?:',
    content: (
      <>
        <SyntaxBlock title="Ternary Operator Syntax">
{`condition ? expression_if_true : expression_if_false`}
// The only ternary (3-operand) operator in C
        </SyntaxBlock>

        <KeyConcept>
          <code>condition ? a : b</code> evaluates to <code>a</code> if condition is true (non-zero), else <code>b</code>.<br/>
          It is an <strong>expression</strong> (has a value), not a statement.
        </KeyConcept>

        <CodeExample
          title="Ternary Operator Examples"
          code={`#include <stdio.h>

int main(void) {
    int a = 10, b = 20;

    // Simple use
    int max = (a > b) ? a : b;
    printf("max(%d, %d) = %d\\n", a, b, max);

    // In printf
    printf("a is %s\\n", (a % 2 == 0) ? "even" : "odd");

    // Nested (use sparingly!)
    int x = 5;
    const char *sign = (x > 0) ? "positive" : (x < 0) ? "negative" : "zero";
    printf("%d is %s\\n", x, sign);

    // Assignment
    int y = (x > 0) ? 1 : -1;
    printf("sign multiplier: %d\\n", y);

    // Lvalue in C (result can be assigned to if both branches are lvalues)
    int u = 1, v = 2;
    (a > b ? u : v) = 99;  // v = 99 since a <= b
    printf("u=%d, v=%d\\n", u, v);

    return 0;
}`}
          output={`max(10, 20) = 20
a is even
5 is positive
sign multiplier: 1
u=1, v=99`}
          explanation={
            <>
              <p>Ternary is an expression — can be used anywhere a value is needed.</p>
              <p>Both branches must have compatible types (usual arithmetic conversions apply).</p>
              <p>In C, the result can be an lvalue if both branches are lvalues of compatible type.</p>
              <p>Avoid deep nesting — use if-else for readability.</p>
            </>
          }
        />

        <ComparisonTable
          title="if-else vs Ternary"
          headers={['Aspect', 'if-else', 'Ternary ?:']}
          rows={[
            ['Type', 'Statement', 'Expression'],
            ['Can return value', 'No (but can assign)', 'Yes, directly'],
            ['Readability', 'Better for complex logic', 'Better for simple choices'],
            ['Side effects', 'Clear', 'Can be confusing'],
            ['Debugging', 'Easy to set breakpoints', 'Harder to debug'],
          ]}
        />
      </>
    ),
  },
];

/**
 * ==========================================
 * LESSON: Operator Precedence and Associativity
 * ==========================================
 */
const precedenceSections = [
  {
    id: 'precedence-table',
    title: 'Complete Operator Precedence Table',
    content: (
      <>
        <KeyConcept>
          Higher precedence binds operators more tightly. At equal precedence, associativity determines grouping.<br/>
          Grouping is not the same as evaluation order or sequencing.
        </KeyConcept>

        <ComparisonTable
          title="C Operator Precedence (Highest to Lowest)"
          headers={['Precedence', 'Operators', 'Associativity', 'Category']}
          rows={[
            ['1', '<code>() [] -&gt; . ++ --</code>', 'Left-to-right', 'Postfix'],
            ['2', '<code>++ -- + - ! ~ (type) * & sizeof</code>', 'Right-to-left', 'Unary / Prefix'],
            ['3', '<code>* / %</code>', 'Left-to-right', 'Multiplicative'],
            ['4', '<code>+ -</code>', 'Left-to-right', 'Additive'],
            ['5', '<code>&lt;&lt; &gt;&gt;</code>', 'Left-to-right', 'Shift'],
            ['6', '<code>&lt; &lt;= &gt; &gt;=</code>', 'Left-to-right', 'Relational'],
            ['7', '<code>== !=</code>', 'Left-to-right', 'Equality'],
            ['8', '<code>&</code>', 'Left-to-right', 'Bitwise AND'],
            ['9', '<code>^</code>', 'Left-to-right', 'Bitwise XOR'],
            ['10', '<code>|</code>', 'Left-to-right', 'Bitwise OR'],
            ['11', '<code>&&</code>', 'Left-to-right', 'Logical AND'],
            ['12', '<code>||</code>', 'Left-to-right', 'Logical OR'],
            ['13', '<code>?:</code>', 'Right-to-left', 'Conditional'],
            ['14', '<code>= += -= *= /= %= &amp;= ^= |= &lt;&lt;= &gt;&gt;=</code>', 'Right-to-left', 'Assignment'],
            ['15', '<code>,</code>', 'Left-to-right', 'Comma'],
          ]}
        />

        <InfoCallout title="Precedence Mnemonics">
          <ul>
            <li><strong>"My Dear Aunt Sally"</strong> for arithmetic: Multiply/Divide before Add/Subtract</li>
            <li><strong>Bitwise before logical:</strong> <code>& ^ |</code> before <code>&& ||</code></li>
            <li><strong>Assignment has low precedence:</strong> <code>a = b + c</code> means <code>a = (b + c)</code></li>
            <li><strong>Comma is lowest:</strong> <code>a = 1, b = 2</code> means <code>(a = 1), (b = 2)</code></li>
          </ul>
        </InfoCallout>
      </>
    ),
  },
  {
    id: 'precedence-examples',
    title: 'Precedence Examples and Pitfalls',
    content: (
      <>
        <CodeExample
          title="Precedence in Action"
          code={`#include <stdio.h>

int main(void) {
    int a = 10, b = 5, c = 2;

    // Arithmetic
    printf("a + b * c = %d  // %d + (%d * %d)\\n", a + b * c, a, b, c);
    printf("(a + b) * c = %d  // (%d + %d) * %d\\n", (a + b) * c, a, b, c);

    // Relational + logical
    printf("a > b && b > c = %d  // (%d > %d) && (%d > %d)\\n", a > b && b > c, a, b, b, c);
    printf("a > b > c = %d  // (%d > %d) > %d = 1 > %d\\n", (a > b) > c, a, b, c, c);

    // Bitwise + equality
    int x = 5, y = 3;
    printf("x & y == 1 = %d  // x & (%d == 1) = x & 0\\n", x & (y == 1), y);
    printf("(x & y) == 1 = %d  // (%d & %d) == 1\\n", (x & y) == 1, x, y);

    // Assignment
    int z = a + b;
    printf("z = a + b = %d  // z = (%d + %d)\\n", z, a, b);

    // Comma operator
    int d = ((void)a, (void)b, c);  // Evaluates a, then b, result is c
    printf("(a, b, c) = %d\\n", d);

    return 0;
}`}
          output={`a + b * c = 20  // 10 + (5 * 2)
(a + b) * c = 30  // (10 + 5) * 2
a > b && b > c = 1  // (10 > 5) && (5 > 2)
a > b > c = 0  // (10 > 5) > 2 = 1 > 2
x & y == 1 = 0  // x & (3 == 1) = x & 0
(x & y) == 1 = 1  // (5 & 3) == 1
z = a + b = 15  // z = (10 + 5)
(a, b, c) = 2`}
          explanation={
            <>
              <p><code>{'a > b > c'}</code> is parsed as <code>{'(a > b) > c'}</code> → <code>{'1 > c'}</code>.</p>
              <p><code>&</code> has lower precedence than <code>==</code> — <code>x & y == 1</code> is <code>x & (y == 1)</code>!</p>
              <p>Always use parentheses for bitwise operators mixed with comparisons.</p>
              <p>Comma operator: evaluates left, discards result, returns right.</p>
            </>
          }
        />

        <DryRun
          title="Parsing: a = b + c * d / e - f"
          headers={['Step', 'Operation', 'Reason']}
          rows={[
            ['1', 'c * d', 'Multiplicative (prec 3)'],
            ['2', '(c*d) / e', 'Multiplicative, left-to-right'],
            ['3', 'b + (c*d/e)', 'Additive (prec 4)'],
            ['4', 'b + (c*d/e) - f', 'Additive, left-to-right'],
            ['5', 'a = (b + c*d/e - f)', 'Assignment (prec 14), right-to-left'],
          ]}
        />
      </>
    ),
  },
  {
    id: 'associativity-details',
    title: 'Associativity Details',
    content: (
      <>
        <ComparisonTable
          title="Associativity Examples"
          headers={['Expression', 'Parsed As', 'Associativity']}
          rows={[
            ['<code>a - b - c</code>', '<code>(a - b) - c</code>', 'Left-to-right'],
            ['<code>a / b / c</code>', '<code>(a / b) / c</code>', 'Left-to-right'],
            ['<code>a = b = c</code>', '<code>a = (b = c)</code>', 'Right-to-left'],
            ['<code>a ? b : c ? d : e</code>', '<code>a ? b : (c ? d : e)</code>', 'Right-to-left'],
            ['<code>a += b += c</code>', '<code>a += (b += c)</code>', 'Right-to-left'],
            ['<code>a, b, c</code>', '<code>(a, b), c</code>', 'Left-to-right'],
          ]}
        />

        <CodeExample
          title="Right-to-Left Assignment"
          code={`#include <stdio.h>

int main(void) {
    int a, b, c;

    a = b = c = 5;
    printf("a = b = c = 5 → a=%d, b=%d, c=%d\\n", a, b, c);

    // Equivalent to:
    c = 5;
    b = c;  // b = 5
    a = b;  // a = 5

    // Right-to-left ternary
    int x = 1 ? 2 : 3 ? 4 : 5;
    printf("1 ? 2 : 3 ? 4 : 5 = %d\\n", x);  // 2

    return 0;
}`}
          output={`a = b = c = 5 → a=5, b=5, c=5
1 ? 2 : 3 ? 4 : 5 = 2`}
          explanation={
            <>
              <p>Assignment chains right-to-left so <code>a = b = c</code> assigns <code>c</code> to <code>b</code>, then <code>b</code> to <code>a</code>.</p>
              <p>Ternary is right-to-left: <code>a ? b : c ? d : e</code> means <code>a ? b : (c ? d : e)</code>.</p>
            </>
          }
        />
      </>
    ),
  },
];

/**
 * Export all operator lessons
 */
export const operatorLessons = {
  // Arithmetic
  'op-multiply': createLesson('op-multiply', arithmeticSections),
  'op-add': createLesson('op-add', arithmeticSections),  // Will need to add these IDs
  'op-subtract': createLesson('op-subtract', arithmeticSections),
  'op-divide': createLesson('op-divide', arithmeticSections),
  'op-modulo': createLesson('op-modulo', arithmeticSections),

  // Relational
  'op-equal': createLesson('op-equal', relationalSections),
  'op-not-equal': createLesson('op-not-equal', relationalSections),
  'op-less': createLesson('op-less', relationalSections),
  'op-greater': createLesson('op-greater', relationalSections),
  'op-less-equal': createLesson('op-less-equal', relationalSections),
  'op-greater-equal': createLesson('op-greater-equal', relationalSections),

  // Logical
  'op-and': createLesson('op-and', logicalSections),
  'op-or': createLesson('op-or', logicalSections),
  'op-not': createLesson('op-not', logicalSections),

  // Assignment
  'op-assign': createLesson('op-assign', assignmentSections),
  'op-compound-assign': createLesson('op-compound-assign', assignmentSections),

  // Increment/Decrement
  'op-increment': createLesson('op-increment', incrementSections),
  'op-decrement': createLesson('op-decrement', incrementSections),

  // Bitwise
  'op-bitwise-and': createLesson('op-bitwise-and', bitwiseSections),
  'op-bitwise-or': createLesson('op-bitwise-or', bitwiseSections),
  'op-bitwise-xor': createLesson('op-bitwise-xor', bitwiseSections),
  'op-bitwise-not': createLesson('op-bitwise-not', bitwiseSections),
  'op-shift-left': createLesson('op-shift-left', bitwiseSections),
  'op-shift-right': createLesson('op-shift-right', bitwiseSections),

  // Ternary
  'op-ternary': createLesson('op-ternary', ternarySections),

  // Precedence
  'precedence': createLesson('precedence', precedenceSections),
};