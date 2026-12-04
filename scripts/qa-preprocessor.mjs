import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { preprocessorTopics } from '../src/data/preprocessor.js';
const dir = mkdtempSync(join(tmpdir(), 'basecamp-c-'));
let runs = 0;
try {
  for (const topic of preprocessorTopics) {
    writeFileSync(join(dir, 'main.c'), topic.code + '\n');
    for (const file of topic.files || []) writeFileSync(join(dir, file.name), file.code + '\n');
    for (const build of [{ flags: [], output: topic.output }, ...(topic.variants || [])]) {
      const bin = join(dir, 'example' + (process.platform === 'win32' ? '.exe' : ''));
      execFileSync(process.env.CC || 'gcc', ['-std=c11', '-pedantic-errors', '-Wall', '-Wextra', '-Werror', ...build.flags, 'main.c', '-o', bin], { cwd: dir, stdio: 'pipe' });
      const actual = execFileSync(bin, { cwd: dir, encoding: 'utf8' }).replace(/\r\n/g, '\n').trimEnd();
      assert.equal(actual, build.output, topic.id + ' ' + build.flags.join(' '));
      runs++;
    }
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log(`Passed: ${runs} C11 example runs across ${preprocessorTopics.length} lessons.`);
