# C Basecamp: Chaukhamba beside Account

## Changes

- `src/components/HeaderAuth.jsx`: Render the mountain only when the
  signed-in profile returned by the database has `profile.role === 'owner'`.
  The avatar still uses the saved display name and selected color. The label
  Account and its menu are unchanged; no visible OWNER text is added. The
  Account button describes the badge for screen readers, with no extra Tab stop.
- `src/components/header-auth.css`: Position the 24 × 16 px badge 4 px left of
  Account, using the existing 7rem Account region without adding a layout column
  or forcing space for learners. An eight-second loop has one brief glint; Pause
  Motion and reduced motion leave the static mountain visible. The badge or
  Account hover and Account focus show “Creator of C Basecamp”; Escape dismisses it.
- `src/components/ProfileOwnerBadge.jsx` and
  `src/styles/profile-owner-badge.css`: Reuse the original four-peak snowy SVG
  for both placements, with the original full-size Account artwork and animation.
- `src/pages/AuthPages.jsx` and `src/styles/profile-editor.css`: Place the full
  badge beside the profile name, wrapping below long names when necessary.
- `scripts/qa-profile.mjs`: Check the header’s trusted role gate and continued
  use of the shared avatar.
- `PROFILE-RELEASE.md` and `PROFILE-SETUP.md`: Update the placement notes.

No database migration, change to Supabase auth, or live deployment is included
in this update. If the existing appearance and role migration/owner assignment
has already been applied, keep your current `.env` and do not rerun the SQL.
If you want an H avatar, keep the saved display name as HYUN_DYO.

## Verification

- Static profile/role checks, catalog checks (166 topics, 22 categories), and
  all 124 search checks passed.
- Production build: `npm run build` was attempted, but Vite could not start
  because this environment lacked Rollup's Linux native package
  `@rollup/rollup-linux-x64-gnu`. This is not a verified production build.
  On Windows, run `npm.cmd install` then `npm.cmd run build` from the project.
- In Chromium with a simulated Supabase service, the owner saw both badges,
  a learner did not see either (even with the same display name), and logging
  back in as the owner restored both. No live account was used.
- Header positions and lack of horizontal overflow were measured across owner,
  learner and logged-out states at 1920, 1600, 1440, 1366, 1280, 1024, 768, 430
  and 390 px. The badge stayed beside Account at every tested width; no search
  or navigation shift. Desktop and phone visuals were checked.
- Observed the full eight-second animation, verified the hover/focus/Escape
  tooltip, and checked Pause Motion and browser-emulated reduced motion.
