// Test only a disposable local Supabase database, never a hosted project or tunnel.
// Apply the shipped migrations in an empty local project first, then run:
//   ACCOUNT_QA_LOCAL=1 ACCOUNT_QA_DATABASE_URL='postgresql://postgres:<local-password>@127.0.0.1:54322/postgres' node scripts/qa-account-management-db.mjs
// PowerShell (same local-only requirement):
//   $env:ACCOUNT_QA_LOCAL='1'
//   $env:ACCOUNT_QA_DATABASE_URL='postgresql://postgres:<local-password>@127.0.0.1:54322/postgres'
//   node scripts/qa-account-management-db.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

assert.equal(process.env.ACCOUNT_QA_LOCAL, '1',
  'Opt in only with ACCOUNT_QA_LOCAL=1 against a disposable local Supabase database');
const raw = process.env.ACCOUNT_QA_DATABASE_URL;
assert(raw, 'Set ACCOUNT_QA_DATABASE_URL to your disposable local PostgreSQL URL');
let target;
try {
  target = new URL(raw);
} catch {
  throw new Error('ACCOUNT_QA_DATABASE_URL is not a valid local PostgreSQL URL');
}
assert(['postgresql:', 'postgres:'].includes(target.protocol)
  && ['127.0.0.1', '[::1]'].includes(target.hostname)
  && target.port && !target.search && !target.hash,
'Use an explicit numeric loopback host and port, with no query or fragment. No hosted projects or forwarded tunnels.');
const database = decodeURIComponent(target.pathname.slice(1));
assert(/^(postgres|basecamp_community_qa(_[a-z0-9]+)?)$/.test(database),
  'Only postgres (local Supabase default) or basecamp_community_qa[_suffix] is permitted');
const username = decodeURIComponent(target.username);
assert(username === 'postgres', 'Use the disposable local database admin role postgres');

const sql = fileURLToPath(new URL('./qa-account-management-db.sql', import.meta.url));
const env = {};
for (const key of ['PATH', 'Path', 'SystemRoot', 'SYSTEMROOT', 'TEMP', 'TMP', 'LANG', 'LC_ALL']) {
  if (process.env[key]) env[key] = process.env[key];
}
// The local password is not put on the command line or emitted.
Object.assign(env, {
  PGPASSWORD: decodeURIComponent(target.password),
  PGSSLMODE: 'disable',
  PGCONNECT_TIMEOUT: '5',
});
const result = spawnSync('psql', ['--no-psqlrc', '--no-password', '--quiet',
  '--host', target.hostname.replace(/^\[|\]$/g, ''), '--port', target.port,
  '--username', username, '--dbname', database, '--set', 'ON_ERROR_STOP=on', '--file', sql],
{ env, stdio: 'inherit', timeout: 90_000 });
if (result.error?.code === 'ENOENT') {
  console.error('Local PostgreSQL client psql is missing; no database test was run.');
  process.exitCode = 1;
} else if (result.error || result.status !== 0) {
  console.error('Account management database checks did not pass; see the SQL failure above.');
  process.exitCode = result.status || 1;
}
