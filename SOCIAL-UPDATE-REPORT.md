# C Basecamp: follows, notifications, and public profile links

## Following and requests

- **Everyone** is the default. Follow accepts immediately unless the recipient
  chose **Approval required** in Privacy. Requests can be canceled or decided
  by their recipient only. A rejected request disappears publicly. A private
  cooldown limits repeated requests (24 hours after rejection, 60 seconds
  after cancel or unfollow). Existing pending requests remain actionable if
  the recipient later changes their setting.
- The database owns the relationship. Its composite key enforces one row per
  pair, it rejects self-follows, and it scopes changes to the signed-in
  account. Only accepted edges contribute to counts and Followers/Following
  lists. Public list results contain safe profile fields, not private data.
  Browse either list, or tap a username in a chat or notification to visit
  the lowercase public profile route.
- Public profiles and Find Learners show Follow/Request follow, Requested,
  Following/Unfollow and Follows you as appropriate. Profile lists show 12
  results at a time; SQL caps page size at 50 and the offset at 1,000.

## Owner, blocking, messaging, reporting

- Owner auto-follow applies in both directions only for the **trusted role plus
  the existing immutable owner binding**. The literal handle, name, avatar,
  email, and browser state do not authorize an exception.
- New attempts to block the official bound owner are denied by the database.
  Existing blocks remain effective so the update does not silently remove a
  learner's prior protection. Users may still remove a block they previously
  set. Ordinary blocking remains in both directions, stops new messages
  and follow requests, and removes both follow edges/requests for the pair.
  Never tell a learner who blocked them through follow responses.
- Following grants no messaging rights. **Nobody** stops new conversations.
  It also stops the owner from opening or sending into an existing chat with
  that learner. Other existing chats continue under the original rules.
  History access is unchanged for actual chat participants.
- Report remains available for the owner and learners. Signed-in users with a
  public username can report another account from its public profile without
  having to open a chat. Report submission is explicit and does not change a
  person's role. Existing access controls for reports are unchanged.

## In-app notifications

- Notifications cover New message, Follow request, Follow accepted and New
  follower. Trusted actions write structured rows; the browser cannot write
  an actor, recipient, or notification body. Reads and mark-one/all operations
  scope to the current recipient. Unread counts use actual notice read state.
- The header marker overlays the existing Account region without enlarging
  it; the label caps at 9+. The panel shows five recent notices and has
  **View all**. The page offers **All** and **Unread**, pages of 30 rows, a
  refresh action, and **Mark all as read**. A notice can open its actor's
  profile; message notices can open the conversation. The panel and page
  handle request decisions with explicit Accept/Reject buttons.
- Message events aggregate into one notice per recipient and conversation.
  A new incoming message reopens it as unread. Reading a conversation advances
  its normal cursor and clears the matching notice; marking just the notice
  read does not mark the chat itself read. Existing unread chats are backfilled.
- Open panels refresh by polling while visible, with no SMS, email, mobile
  push, paid dependency or new backend. Older *read* follow history (90 days)
  can be pruned without deleting unread notices, pending requests, or message
  summaries. Status rows for rejected/canceled follows are privately retained
  only to enforce cooldown and may be pruned after seven days.

## Files and exact SQL

See **COMMUNITY-SETUP.md** for the three new migrations in order. **No owner
rebind required.** Previous migrations and Auth settings are unchanged.

| Area | Files |
|---|---|
| Follow UI | `src/components/CommunityFollow.jsx`, `src/pages/CommunityPages.jsx`, `src/styles/community-follow.css` |
| Profiles and safety | `src/components/CommunityReport.jsx`, `src/pages/MessagePages.jsx`, `src/utils/community.js` |
| Notifications | `src/components/NotificationCenter.jsx`, `src/pages/FollowNotifications.jsx`, `src/components/HeaderAuth.jsx`, `src/components/header-auth.css`, `src/styles/notifications.css` |
| Routes | `src/App.jsx`, `src/utils/pageMetadata.js` |
| Database | `20261204201500_community_notifications.sql`, `20261204202000_community_follows.sql`, `20261204203000_community_owner_safeguards.sql` |
| QA and docs | `scripts/qa-community.mjs`, `scripts/qa-community-db.sql`, `COMMUNITY-SETUP.md`, this report |

## Release limits

The packaged source was not deployed, and no hosted Supabase migration
was run. The production Vite build must be checked on your machine:
the build environment lacked the Linux Rollup package
`@rollup/rollup-linux-x64-gnu`. The database test runner was prepared for a
disposable loopback Supabase instance but could not run here because there is
no PostgreSQL/psql. Security claims about real database isolation remain
unverified until that suite passes. The mock browser runs below check UI
behavior, not authorization by the real database.

## Checks run

- The source ran in embedded Chromium with three simulated users. Tested guest
  login return, setting approval, request to accepted, accepted-only counts,
  accepted/new-follower/message notifications, Mark all and Unread filters,
  access to public profiles from lists/notices/chat, and report access for
  the owner. Notification page, mini panel, and followers list had no
  horizontal overflow at 1440, 1280, 1024, 768, 430 and 390 px. Additional
  mocked checks cover request cancellation, list pagination and batch-loaded
  directory buttons. Existing owner/learner badge rendering is unchanged.
- Static checks passed for 166 C topics, 22 Explore groups, 124 search
  checks, C examples, site metadata, auth/profile guards, follow ownership,
  notification scoping and creator messaging safeguards.
- The local SQL suite contains synthetic cases for authenticated follow
  ownership, requests and rejection, creator-only exceptions, blocked pairs,
  private notification isolation and aggregation, read state, owner Nobody
  enforcement, and owner reports. They were **not executed** here because
  `psql` and PostgreSQL were not available. No production build passed here.
- Separate embedded Chromium notification checks covered all four kinds,
  exact unread state vs. the 9+ display, geometry comparison (Account,
  logo, search and navigation unchanged) across all six widths,
  keyboard Escape and focus restoration, navigation, refresh/reload,
  pagination, and isolation after a simulated account switch.
