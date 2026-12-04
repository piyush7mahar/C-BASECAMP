C BASECAMP | OPTIONAL FREE ACCOUNTS + FOREGROUND SNOW
=======================================
Extract this source project into a fresh folder. The original website 2.zip
remains your backup. Do not copy node_modules or dist from an older ZIP.

Use Node.js 22 or newer. In Windows PowerShell, from the folder with package.json:
  npm.cmd install
  npm.cmd run qa:static
  npm.cmd run qa:search
  npm.cmd run build
  npm.cmd run preview

With preview running in one terminal:
  npx.cmd playwright install chromium
  npm.cmd run qa:browser
  npm.cmd run qa:auth

If you already have a Linux/macOS shell, use npm/npx rather than npm.cmd/npx.cmd.
Optional GCC example checks are described in PRODUCTION-REPORT.md.

Read FREE-TIER-AUDIT.md for the cost and provider audit.
Read AUTH-SETUP.md before enabling account flows. It explains the Supabase
profile migration, public configuration values, Google OAuth and email templates.
This ZIP retains the original lock as a starting point; npm.cmd install will
add the pinned Supabase dependency to it. Use npm.cmd ci on later fresh installs.

Read DEPLOYMENT.md for the SPA fallback, deep links, and the optional
VITE_SITE_URL setting. No deployment has been made.
Read DATA-AUDIT.md for Explore counts, route consolidation, and resolved broken IDs.
Read PRODUCTION-REPORT.md for checks completed versus build/browser checks pending.

Community + private messaging: read COMMUNITY-SETUP.md before applying any SQL.
Release scope, verification, and limitations: COMMUNITY-RELEASE.md.

Social update details: SOCIAL-UPDATE-REPORT.md. Follow COMMUNITY-SETUP.md for the new migrations.
