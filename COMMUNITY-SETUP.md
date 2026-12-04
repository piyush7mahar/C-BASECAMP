# C Basecamp social update setup

Use the **same Supabase project** and keep your existing `.env`. Your prior
Community migrations are already applied. **Do not rerun them. No owner rebind
required.** Nothing in this release changes your Auth account or claims the
reserved handle again.

Before applying to a hosted project, use a fresh disposable local Supabase
database and require the included multi-account SQL tests to pass. No hosted
changes were made, and browser tests with simulated accounts do not verify
PostgreSQL isolation.

## Run exactly these three new migrations, once, in this order

1. **`supabase/migrations/20261204201500_community_notifications.sql`**:
   creates the private notice feed, unread actions and message aggregation.
2. **`supabase/migrations/20261204202000_community_follows.sql`**:
   adds follow privacy, requests, public accepted counts/lists and follow notices.
3. **`supabase/migrations/20261204203000_community_owner_safeguards.sql`**:
   prevents new blocks against the trusted bound owner, keeps ordinary blocking
   and reporting, and enforces Nobody even for owner messages to an existing chat.

Open each file and run its contents in the same Supabase SQL Editor. Wait
for all three to succeed before deploying this version. Do not run maintenance
functions as part of setup. Keep your existing callback/origin settings.

### Windows preview and production build

Extract the ZIP into a fresh folder and keep your current `.env` locally.
In PowerShell:

```powershell
npm.cmd install
npm.cmd run build
npm.cmd run preview
```

Then try two learner sessions and your owner session. Open a public profile
from Find Learners, try Follow and Request follow, and use Account →
Notifications and Privacy. Successfully following does not grant messaging
access. A learner can set **Who can message me? → Nobody** to stop owner
messages. **Report User** is still available even without an existing chat.

### Disposable local database QA (not the hosted project)

Use an empty **local** Supabase stack, numeric loopback, and `psql` in PATH.
Only in that blank local stack, load the supplied migration files in filename
order. The earlier files are necessary to construct the blank test schema, not
to update your live project. The test creates its own synthetic owner binding.

```powershell
$env:COMMUNITY_QA_LOCAL = '1'
$env:COMMUNITY_QA_DATABASE_URL = 'postgresql://postgres:YOUR_LOCAL_PASSWORD@127.0.0.1:54322/postgres'
node scripts/qa-community-db.mjs
Remove-Item Env:COMMUNITY_QA_DATABASE_URL
Remove-Item Env:COMMUNITY_QA_LOCAL
```

The test refuses a non-loopback address or an existing Auth user/binding and
rolls back its synthetic fixtures. Never use hosted credentials, forwarded
tunnels, or a shared database for it. Do not expose or send your Auth UID.
