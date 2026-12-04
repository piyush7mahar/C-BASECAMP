// Validate the exact code/output pairs presented in the newly indexed lessons.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const pluginRequire = createRequire(require.resolve('@vitejs/plugin-react'));
const babelRequire = createRequire(pluginRequire.resolve('@babel/core'));
const { parse } = babelRequire('@babel/parser');

const cases = [
  ['operators', 'Precedence in Action', ''],
  ['io', 'getchar/putchar Examples', 'Hello\n'],
];
const tmp = mkdtempSync(join(tmpdir(), 'basecamp-recovered-'));
try {
  for (const [file, title, input] of cases) {
    const source = readFileSync(new URL(`../src/data/lessons/${file}.jsx`, import.meta.url), 'utf8');
    const program = parse(source, { sourceType: 'module', plugins: ['jsx'] });
    let sample;
    function walk(node) {
      if (!node || typeof node !== 'object') return;
      if (node.type === 'JSXOpeningElement' && node.name?.name === 'CodeExample') {
        const attr = (name) => node.attributes.find((a) => a.name?.name === name)?.value;
        if (attr('title')?.value === title) {
          const exactText = (key) => {
            const template = attr(key).expression;
            assert.equal(template.expressions.length, 0, title + ': example is not a static string');
            return template.quasis[0].value.cooked;
          };
          sample = { code: exactText('code'), output: exactText('output') };
        }
      }
      Object.values(node).forEach((value) => Array.isArray(value) ? value.forEach(walk) : walk(value));
    }
    walk(program);
    assert(sample, 'Missing lesson sample: ' + title);
    const c = join(tmp, 'example.c');
    const binary = join(tmp, process.platform === 'win32' ? 'example.exe' : 'example');
    writeFileSync(c, sample.code);
    execFileSync(process.env.CC || 'gcc', ['-std=c11', '-Wall', '-Wextra', '-Werror', '-pedantic', c, '-o', binary]);
    assert.equal(execFileSync(binary, [], { input, encoding: 'utf8' }).replace(/\r\n/g, '\n').trimEnd(), sample.output.trimEnd(), title);
    console.log('C11 example passed: ' + title);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
