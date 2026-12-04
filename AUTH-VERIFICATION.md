# Account and snow update: verification

This is source code for a real Supabase Auth integration, not a running tenant
or an end-to-end production sign-off. The C lessons stay public and ungated.

## Free-plan policy (this revision)
Google is shown first. Existing email/password sign-in stays available when Auth
is configured. Secure email registration and reset are available for loopback
testing; hosted sends are off by default. Confirmations were not disabled.
No paid mail, text-message, billing, or domain provider was added. If optional
Auth is unavailable, public lessons are still independent of it. See
FREE-TIER-AUDIT.md and AUTH-SETUP.md for rollout and hosting quota caveats.

## Changes
- Email/password registration and sign-in, Google OAuth, logout, persisted
  Supabase sessions, email confirmation, password recovery, protected account
  page and display-name editing. All account pages have setup/unavailable states.
- Source-only profile migration grants the authenticated role owner-only
  profile access. The browser receives no privileged credentials.
- Kept the HYUN_DYO Instagram link, removed the animated snake. The homepage hero
  has 54 brighter decorative foreground flakes (38 on small screens). They
  render over the title without intercepting clicks. Pause and reduced motion
  still hide the snow.
- Existing lesson and topic data are unchanged. Auth pages are excluded from
  sitemap indexing and callback responses do not forward a referrer.

## What passed
- React and React Router server-render: six account screens without a configured
  backend, six public page samples, all 166 lesson routes, the snake-free
  signature markup, and the foreground snow count.
- Static project QA, 124 Fuse search assertions, account route metadata and
  noindex checks, migration/RLS and Free-email policy checks, and authentication helper
  checks with simulated provider responses.
- ZIP integrity and published-source hygiene: no real .env, keys, test email,
  passwords, node_modules or dist.

## Still needs your environment
- The cloud registry returned HTTP 403 for the official npm dependency. The
  official SDK is pinned to 2.120.0 in package.json, and the retained prior
  lock does not include it yet. Run `npm.cmd install` before building; that
  writes the new lock. Thereafter use `npm.cmd ci` with the updated lock.
- Cloud Vite build could not start: Linux Rollup binary unavailable. Chromium
  was also unavailable. No browser animation, responsive layout, provider
  login/logout, email, password reset, Google or live RLS flow was verified.
- The Supabase project, migration, email delivery and Google OAuth must be
  configured and tested by the project owner. Instructions and exact callback
  URLs are in AUTH-SETUP.md. Browser QA defaults to non-mutating unconfigured
  checks; its opt-in staging scenarios are described in the script.
