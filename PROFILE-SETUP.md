# C Basecamp: profile upgrade and owner badge

This ZIP builds on the Header Fix release. It does not require any new service,
paid dependency, photo upload or storage bucket. Keep your existing local
`.env` and hosting environment variables. Do not paste a secret/server key
into website code. Do not rerun the original profiles migration.

## 1. Apply the new schema once

On the already configured Supabase project, open **SQL Editor → New query**.
Open `supabase/migrations/20261204170000_add_profile_appearance_and_role.sql`
in the ZIP, paste the **entire** file into the editor, and run it **once**.
That file is the exact SQL to run; it is enclosed in a transaction.

It adds `avatar_color` (default `lavender`, eight allowed values) and `role`
(default `learner`, allowed values `learner` and `owner`). Existing rows and
new signups receive these defaults. The existing ownership policies do not
change. The authenticated browser can update only `display_name` and
`avatar_color` on its own row; it cannot change `role`, IDs, timestamps, or
`avatar_url`. The existing timestamp trigger continues to set `updated_at`.
No credentials or email data are stored in this table.

## 2. Assign the existing owner once

In **Authentication → Users** for the same project, search for the owner’s
current email and copy the **User UID** of the correct existing account.
Do not copy the email into source code. As the project owner in **SQL Editor**,
replace `PASTE_OWNER_USER_UUID_HERE` below with that UID and run this once:

```sql
update public.profiles
set role = 'owner'
where id = 'PASTE_OWNER_USER_UUID_HERE'::uuid
returning id, role;
```

Check that exactly one row came back and that its role is `owner`. If no row
came back, stop and check the UID/profile rather than running an update without
a filter. Refresh the Account page. The badge is displayed on Account from this
trusted row only. The saved role stays with the same UUID even if the display
name, avatar or login email changes. No email check exists in the app and the
header adds a small icon without taking extra layout space. The badge is not an
admin tool and does not grant extra privileges in this release.

## 3. Apply the website files

Use the ZIP as the new source, preserving your existing `.env` and local
settings. If overlaying an existing copy, see PROFILE-RELEASE.md for the exact
changed file list. On Windows, use `npm.cmd install` if dependencies are not yet
installed, then `npm.cmd run build` and `npm.cmd run preview`.

## Secure email change

The editable email is **Supabase Auth’s** address, not a profile column. Save
sends a request only when it differs from the current or already-pending
address. Keep **Secure email change** enabled in Supabase; when enabled,
confirm from both your current and your new inbox. Open the links in the
browser that requested the change if possible; the existing PKCE flow uses
that browser's verifier. The redirect allow-list must already include this
site’s exact `/auth/callback` URL. The first confirmation is not treated as
a completed change, and the Account page displays the address from Auth, not
the edit draft. If the final email confirmation succeeded but the browser
could not finish a PKCE exchange, sign in again and check Account.

With the built-in Supabase email service, production delivery is not
guaranteed: it sends only to project-team addresses, with a shared
two-email-per-hour limit. No custom SMTP is enabled by this ZIP. If an email
request fails, the current address remains active and any already-saved name
or color stays saved. Hosted signup and password-reset options remain
unchanged.

Official references: [updateUser](https://supabase.com/docs/reference/javascript/auth-updateuser)
and [Supabase built-in email limits](https://supabase.com/docs/guides/auth/auth-smtp).
