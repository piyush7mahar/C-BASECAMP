# C Basecamp Community and role badges

## Features

- **Identity and usernames.** The nullable `profiles.username` is independent
  of display name. Learners choose it once in Community, Messages, or Privacy.
  Existing learners are not assigned handles from private data. Strict ASCII
  accepts 3–24 letters, digits, or underscores, with alphanumeric endpoints.
  The database lowercases claims and uses a case-insensitive unique index as
  the source of truth for concurrent claims. Ordinary client writes cannot
  update the column directly, and claimed usernames cannot be changed. System
  names are reserved in the database; `hyun_dyo` cannot be claimed by learners.
  The separate admin-only, one-time binding requires the existing trusted
  owner role and binds the reserved username to one immutable Auth UID,
  which is never sent as public profile data.
- **Formatting and routes.** `communityUsername.js` is the shared formatter
  and normalizer. Visible handles are uppercase with an `@`; canonical
  profile routes and stored values stay lowercase. `/u/:username` redirects
  case variants. Find Learners searches the database for exact usernames,
  prefixes, or display-name matches, ranks exact handles first, and returns
  at most 20 results. Search is signed-in; known public profiles are viewable
  without signing in. Message links preserve their destination through Login
  and don't offer a self-message action. Community pages are not in the
  education sitemap.
- **Public data.** Public/profile RPC projections return explicitly selected
  username, display name, avatar color, and trusted role only. Email-shaped
  names and structurally obvious identifiers are masked. Email, Auth UID,
  tokens, provider and last-login data are not public fields. The private
  Account screen can still show the signed-in viewer their own email.
- **Private messaging.** One canonical pair per conversation, member rows,
  plain-text messages only, maximum 2,000 characters, bounded history pages,
  readable timestamps, and an unread cursor. Authenticated RPCs use
  `auth.uid()` for membership and authorship. RLS is enabled and direct
  public/browser table access is denied; explicitly granted RPCs check
  the caller before returning or writing private data. Basic database limits
  cover new threads, sends and reports. The UI also prevents duplicate pending
  sends. Message text is rendered as text, not HTML.
- **Blocking, privacy, reports.** Either person can block new messages in
  both directions, including in an existing conversation. Existing history
  remains available to its participants. Everyone is the default; Nobody
  prevents new inbound conversations but does not close prior conversations.
  Report reasons are Spam, Harassment, Impersonation, and Other, with an
  optional bounded description. Reports are private to the site operator;
  no moderation dashboard, notification or status-sharing UI is included.
- **Polling and cost.** The UI refreshes while visible (roughly every 18
  seconds), not via WebSockets, Realtime or push. There are no new production
  dependencies or paid services. This does not imply unlimited free usage;
  Supabase and hosting limits still apply.
- **Navigation and visual roles.** Community routes are lazy-loaded.
  The existing Account dropdown adds My Profile, Edit Profile, Find
  Learners, Messages, Privacy and Log out. No main navigation item was added.
  The trusted `owner` role retains the original public snowy Chaukhamba badge,
  glint, tooltip, and tiny Header mountain. The trusted `learner` role is
  displayed as a static dark-lavender LEARNER badge beside names in Account
  and Community identity views, including directory and Messages. Missing or
  unexpected roles render neither badge. The header has no LEARNER label.
  The shared owner decoration obeys Pause Motion and reduced motion.
- **Accessibility and failure isolation.** Labeled search/forms, semantic
  buttons/links, keyboard focus indicators, status/errors, screen-readable
  Owner identity, and mobile-friendly thread navigation. Existing educational
  pages do not depend on Community or messaging being available.

## Files

Added:
- `src/pages/CommunityPages.jsx`, `src/pages/MessagePages.jsx`
- `src/utils/community.js`, `src/utils/communityUsername.js`
- `src/components/CommunityIdentity.jsx`, `src/components/ProfileRoleBadge.jsx`
- `src/styles/community-directory.css`, `src/styles/community-identity.css`,
  `src/styles/message-pages.css`, `src/styles/profile-role-badge.css`
- `scripts/qa-community.mjs`, `scripts/qa-community-db.mjs`,
  `scripts/qa-community-db.sql`
- `COMMUNITY-SETUP.md`, `COMMUNITY-RELEASE.md`
- `supabase/migrations/20261204200000_community_profiles.sql`
- `supabase/migrations/20261204201000_community_messaging.sql`

Modified:
- `src/App.jsx`, `src/components/Footer.jsx`,
  `src/components/HeaderAuth.jsx`, `src/components/header-auth.css`
- `src/components/ProfileOwnerBadge.jsx` (shared compact variant and accessible
  label; original Account/Header artwork and animation kept)
- `src/pages/AuthPages.jsx`, `src/styles/main.css`, `src/utils/pageMetadata.js`
- `package.json` (QA script only), `scripts/qa-profile.mjs`
- `README-FIRST.txt` links to the new setup instructions.

The later role display request changes frontend presentation only:
`ProfileRoleBadge.jsx`, `profile-role-badge.css` and integration in
`AuthPages.jsx` and `CommunityIdentity.jsx`. No SQL was added for the label.

## Installation

See **COMMUNITY-SETUP.md** for the Community migrations in order, exact one-time
owner assignment SQL and local QA commands. Earlier shipped migrations and
Auth credentials/configuration are unchanged.

## Verification and release limits

- `npm run build` was attempted. It stops before site compilation in this
  environment because the Linux native Rollup optional dependency
  `@rollup/rollup-linux-x64-gnu` is absent. This is not a verified production
  build.
- Community frontend/static checks are not evidence of PostgreSQL isolation.
  The included multi-user SQL harness is ready to run against a disposable
  local Supabase database. It could not run here because PostgreSQL/psql
  is not installed. Do not enable live messaging until that suite passes.
- No migrations were applied to the hosted project, no live accounts were
  used, and no deployment or hosted end-to-end tests were performed.
- Bio/member date, attachments, group messaging, notifications, and Realtime
  are not included. No external avatars or services were added.

## Browser and regression checks

The source ran in Chromium with a simulated Supabase provider. Passed guest
case-normalized profiles, login return intent, reserved-name feedback, username
setup, directory search, owner/learner role rendering, private chat with text
send, report, block/unblock, Nobody privacy settings, and the Account menu
and editor. Simulated Community failure left Explore available. A separate
chat check passed duplicate-submit prevention, paused background polling,
and rejection of stale private responses after a session switch. No
horizontal overflow in the checked directory, public profile, messages,
composer, and privacy views at 1440, 1280, 1024, 768, 430 and 390 px.
Emulated reduced motion kept the public and private owner artwork static.

The role-badge check compared Account view geometry with comparable owner
and learner profiles at all six widths. Both badges aligned beside the name
without overlap; badge choice did not shift the Account card or header. The
LEARNER label stayed static and never appeared in the header.

## Search sidebar fix

- **Root cause:** the sticky `.filters` aside grew to fit its entire content
  and used a fixed 100 px top offset, with no viewport-bounded inner scroll
  area. On short desktop windows the lower filters ran out of view.
- **Files:** `src/pages/SearchResults.jsx` and
  `src/styles/search-filter-scroll.css`. This change does not alter ranking,
  search data, filter options, selection logic, or result routing.
- **Layout:** stick the existing sidebar below the measured site header and
  limit it to remaining viewport height. Type, Category, and Difficulty
  share one vertical auto-scroll area with bottom room, a thin lavender
  scrollbar, contained wheel movement when scrolling, and normal keyboard
  focus. Results still scroll with the document. At 900 px and below the
  filters revert to normal page flow.

Existing static catalog (166 topics/22 categories), search (124 checks), C
examples, deployment metadata, auth/profile, and dependency checks passed.
The original Playwright launcher did not run because its installed headless
browser executable is absent; the runtime results above used embedded
Chromium and simulated Auth/RPC responses instead.

The Search desktop runtime used a measured 65 px header and 81 px sticky
anchor. Layout and horizontal bounds passed at 1440×900, 1366×768, 1280×720,
and 1024×768. The filter area naturally fit at 1440×900; it had 32 px of
independent vertical travel at 1366×768 and 1024×768, and 80 px at 1280×720.
Native wheel input over the sidebar scrolled in both directions without
changing document position or moving the results column.
Native wheel over results scrolled the document while the sidebar stayed
pinned. End reached the last filter with bottom padding; Home returned to the
top; Tab entered and exited without a trap. The bottom Advanced filter still
returned only advanced results. At 768, 430, and 390 px, the filters scrolled
with the page with no independent scroll box or horizontal overflow. Simulated
native wheel input with pixel deltas and a Qt angle fallback passed; a physical
trackpad was not tested.
