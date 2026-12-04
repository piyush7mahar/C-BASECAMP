# C Basecamp: combined Header Fix + Edit Profile release

## What changed

- Account is read-only by default. **Edit profile** opens name, Auth email,
  and a keyboard-operable eight-color palette; a local preview reacts without
  writing. Cancel discards the draft. Save validates the draft, prevents
  duplicate submissions, and updates only changed profile fields. A successful
  database write updates the shared avatar in Account and Header immediately.
- The centralized state is keyed by the signed-in UUID, discarded on account
  switch, and refreshed from the database on login/reload. The avatar fallback
  order is saved profile name, valid Auth metadata name, Auth email, then `?`.
- The animated Save button follows Start Learning's lavender border, pixel shadow,
  hover lift and pressed state. Only an active request pulses the loading blocks.
  No numeric progress is simulated. Success draws a pixel check; pending email
  uses an envelope; a failure keeps uncommitted edits available to retry.
- The reusable PixelLoader is used for account startup, profile fetch, and
  sign-in-link verification. A small local pixel Himalayan monal decorates the
  profile. The local four-peak Chaukhamba SVG badge has a subtle moving snow glint
  and a keyboard/hover tooltip. Pause Motion and reduced motion stop decorative
  animation; loading, success and errors remain readable.
- Only the UUID-owned database row can provide the badge's `owner` signal. Normal
  users default to `learner` and cannot modify the role. The Header now displays
  the compact icon within the existing fixed Account slot, without moving the
  search or creator signature. See HEADER-OWNER-BADGE.md.
- The new migration adds appearance and role only. It preserves existing RLS,
  adds column-level update permission for color, and denies protected column
  writes. The original migration is byte-for-byte unchanged. Exact schema SQL
  lives in `supabase/migrations/20261204170000_add_profile_appearance_and_role.sql`;
  the separate one-time owner assignment SQL is in `PROFILE-SETUP.md`.
- The existing Supabase SDK handles email changes. No email is duplicated in the
  profile. The current email is shown until Supabase reports a confirmed value.
  Name/color success is reported separately if the email request fails. See
  PROFILE-SETUP.md for built-in email delivery limits and callback requirements.

## Files

Added: `PROFILE-SETUP.md`, `PROFILE-RELEASE.md`, `src/auth/profileState.js`,
`src/components/ProfileAvatar.jsx`, `src/components/ProfileMotion.jsx`,
`src/components/ProfileOwnerBadge.jsx`, `src/styles/profile-avatar.css`,
`src/styles/profile-editor.css`, `src/styles/profile-motion.css`,
`src/styles/profile-owner-badge.css`, `scripts/qa-profile.mjs`, and the new SQL
migration named above.

Modified since Header Fix: `src/auth/AuthProvider.jsx`, `src/auth/authState.js`,
`src/components/HeaderAuth.jsx`, `src/components/header-auth.css`,
`src/components/ValleyLandscape.jsx` (one event to propagate its existing
pause toggle), `src/pages/AuthPages.jsx`, and `scripts/qa-free-auth.mjs`.
No lesson, search, router, original migration, or homepage animation source
changed. No new npm package was added.

## Validation and limits

- Ran the React app in Chromium with a simulated Supabase service, including
  login, avatar precedence, live preview, cancel, prevention of duplicate
  saves, successful save, name/color synchronization, invalid email, partial
  success, email-only retry, pending email, simulated final confirmation,
  logout, re-login, refresh, second-user isolation, and pre-migration fallback.
- Checked Account and Edit Profile at 1440, 1280, 1024, 768, 430 and 390 px:
  no horizontal overflow and unchanged core header rectangles between modes.
- Browser-tested full monal and Chaukhamba animation cycles, focus/hover tooltip
  and Escape, progress and success effects, the Account motion toggle, and
  reduced-motion emulation. No external art or animation dependency.
- Static QA passed for the profile/role SQL contract, Auth state, free-account
  policy, 166 lessons and 124 search cases. No live Postgres policy test, real
  email delivery/confirmation, or cross-device Supabase test was performed.
- Ran `npm run build`; the workspace stopped before compiling the site because
  it lacks Linux's `@rollup/rollup-linux-x64-gnu`. No production build is claimed.
- No live migration was applied and no account was promoted here. Apply the two
  one-time steps in PROFILE-SETUP.md to make the feature and owner badge live.
