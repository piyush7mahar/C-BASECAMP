import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { canRequestAuthEmails, PUBLIC_AUTH_EMAIL_DELIVERY } from '../src/auth/emailPolicy.js';

assert.equal(PUBLIC_AUTH_EMAIL_DELIVERY, true);
assert.equal(canRequestAuthEmails('https://c-basecamp.netlify.app'), true);
for (const endpoint of ['http://localhost:3000','http://127.0.0.1:4173','http://[::1]:4173']) {
  assert.equal(canRequestAuthEmails(endpoint), true, endpoint);
}
for (const endpoint of ['https://basecamp.netlify.app','https://not-localhost.example','http://host.test','http://127.0.0.1.example','',undefined,'http://localhost:4173/x']) {
  assert.equal(canRequestAuthEmails(endpoint), false, endpoint);
}
assert.equal(canRequestAuthEmails('https://basecamp.netlify.app', true), false);
assert.equal(canRequestAuthEmails('https://c-basecamp.netlify.app', false), false);
assert.equal(canRequestAuthEmails('http://host.test', true), false);

const scanned = [];
function walk(dir) {
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (['.js','.jsx','.json','.css','.sql'].includes(extname(f.name))) {
      scanned.push([p, readFileSync(p, 'utf8')]);
    }
  }
}
walk('src');
walk('supabase');
const manifest = readFileSync('package.json', 'utf8');
const env = readFileSync('.env.example', 'utf8');
assert.doesNotMatch(manifest + env, /(?:stripe|paddle|twilio|vonage|messagebird|textlocal|whatsapp|sendgrid|postmark|ses-sdk|brevo|resend)/i);
for (const [file, source] of scanned) {
  assert.doesNotMatch(source, /\b(?:signInWithOtp|signInWithPhone|signUpWithPhone|smsOtp|\w+_SMS_KEY|SUPABASE_SERVICE_ROLE_KEY)\b/, file);
  assert.doesNotMatch(source, /\.auth\.mfa\b|\.verifyOtp\s*\(\s*\{[^}]*\bphone\s*:/, file);
}
const state = readFileSync('src/auth/authState.js', 'utf8');
assert.match(state, /\['email', 'signup', 'recovery', 'email_change'\]\.includes\(type\)/);
assert.match(state, /auth\.verifyOtp\(\{ type: info\.type, token_hash: info\.tokenHash \}\)/);
const app = readFileSync('src/App.jsx', 'utf8');
for (const route of ['Home','SearchResults','Explore','Programs','IndexPage','TopicRoute']) {
  assert.match(app, new RegExp('<Route[^\\n]+element=\\{<' + route + '\\b'));
}
console.log('Free account checks passed: email policy, public routes, email-only link verification, no billing or text-message integrations in application source.');
