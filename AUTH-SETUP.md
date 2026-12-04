# C Basecamp accounts: $0 Supabase setup

**Recommended public setup:** Anyone can browse the site without an account. Use optional Google sign-in through a Supabase Free project. People who already have a confirmed email/password account in that project can still sign in with it. The public site does not send signup or reset emails by default. It does not create anonymous Auth users or fake accounts.

When Supabase is not configured, optionally skip this entire guide. For Free limits and the service inventory, see [FREE-TIER-AUDIT.md](FREE-TIER-AUDIT.md). No credentials, sender, billing, or live Auth verification are included.

## 1. Start on Supabase Free

Choose **Free** for the Supabase organization and project. Don't add a card, select a paid plan, enable paid add-ons, or configure a paid mail/SMS provider. Stop if the dashboard offers or requires checkout. Open **SQL Editor** in a project you control and run `supabase/migrations/20261204000000_create_profiles.sql` once. If you use Supabase CLI migrations, apply it through that workflow instead. If `public.profiles` already exists, review its schema and policies first; don't overwrite live data to make the migration pass.

The profile stores a Supabase Auth user UUID, display name, optional Google avatar URL, and timestamps. The owner can read that row and edit their own display name; clients cannot create profiles or edit avatar, ownership, or timestamps. Auth creates the profile on signup. Passwords stay with Supabase Auth and never go in the profile table or website storage.

In **Authentication → Sign In / Providers**, leave **Email** enabled if you need existing email/password sign-in, keep **Confirm email** on, and disable **Phone**. Configure no SMS provider. Keep anonymous Auth sign-ins off. Public browsing does not require an Auth session. Keep the global new-user signup option on if new Google users should be able to sign in for the first time. [Supabase Auth configuration](https://supabase.com/docs/guides/auth/general-configuration)

## 2. Set only public frontend credentials

Copy `.env.example` to your private local env file or set the same build variables on your host:

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLIC_PUBLISHABLE_KEY
# Legacy fallback only if the project doesn't have a publishable key:
# VITE_SUPABASE_ANON_KEY=YOUR_LEGACY_PUBLIC_ANON_KEY
# For public canonicals and sitemap:
# VITE_SITE_URL=https://YOUR_SITE.netlify.app
```

Use the public project URL and publishable key from the Connect dialog or **Project Settings → API Keys**. The legacy `anon` key is also public and is unrelated to enabling anonymous accounts. **Never** put a service-role key, secret key, database password, OAuth client secret, or SMTP password in a `VITE_*` variable or frontend file. Vite exposes those build values to browsers. Restart/rebuild after changing environment variables. [Supabase API key guidance](https://supabase.com/docs/guides/getting-started/api-keys)

## 3. Configure redirects and Google

In Supabase **Authentication → URL Configuration**, set **Site URL** to the actual app origin, for example `https://YOUR_SITE.netlify.app`. Add exact **Redirect URLs** for the origins you use:

- `https://YOUR_SITE.netlify.app/auth/callback`
- `http://localhost:3000/auth/callback` for the project's local dev server
- `http://localhost:4173/auth/callback` for local Vite preview

Use the actual final Netlify subdomain and Vite ports. `127.0.0.1` and `localhost` are different origins. Prefer an independent test project for localhost and retain only the production callback on the production project. Serve `/auth/callback` through the SPA fallback. [Supabase redirect URL configuration](https://supabase.com/docs/guides/auth/redirect-urls)

In **Google Auth Platform**, configure branding/audience and a **Web application** OAuth client with the minimal identity scopes `openid`, `email`, and `profile`. Add the app's exact authorized JavaScript origins as needed, and configure test users if the consent app is in testing. In **Authorized redirect URIs**, enter the **Callback URL displayed by Supabase's Google provider**, normally:

```text
https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback
```

Do **not** enter the Netlify `/auth/callback` URL in that Google field. The first callback returns to Supabase; Supabase then sends the browser to the app callback you allowlisted. In Supabase **Authentication → Sign In / Providers → Google**, enable Google and save the OAuth client ID and secret there only. Follow the browser redirect back to the same app origin from the same browser. This project needs no billable Google Cloud products; do not enable Cloud Billing if prompted. [Supabase Google setup](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) · [Google OAuth client setup](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid)

## 4. Understand what email does at $0

| Action | Default HTTPS deployment | Loopback localhost test |
| --- | --- | --- |
| Google signup/sign-in | Available after provider setup | Available if its origin is allowlisted |
| Email/password sign-in | Existing **confirmed** users only | Existing confirmed users in the configured test project |
| Send signup confirmation/reset | Disabled by the website | Supported by the form, subject to the Auth project's email setup |
| Public browsing | No account required | No account required |

Supabase's built-in sender on hosted projects only delivers to email addresses belonging to the project's organization team. The current project-wide limit is **2 messages per hour** (signup and recovery share the sending allowance), with best-effort availability. It is **not** for arbitrary student emails. Test outbound emails either in a local Supabase stack with Mailpit (no real mail delivery) or using a test project and an existing organization-team address. Keep email confirmation enabled, even when mail is unavailable. [Built-in SMTP](https://supabase.com/docs/guides/auth/auth-smtp) · [Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits) · [Local Auth testing](https://supabase.com/docs/guides/auth/testing-auth-flows)

**Hosted email templates:** New Supabase Free projects using the built-in sender cannot customize their Auth emails. Use the stock templates for eligible team tests. For stock PKCE links, open the message in the same browser, on the same application origin used to request it. Older projects may retain templates already configured; do not rely on being able to edit them. [Supabase Free email-template change](https://supabase.com/changelog/46599-changes-to-email-template-customisation-on-free-tier)

**Optional future path:** No SMTP provider is chosen or required here. Only consider a sender after verifying that the exact plan (including sender/domain requirements) can serve your users **without a card or billing** and stops sending at quota rather than charging, across the countries/conditions that matter. Test confirmation and reset before explicitly changing `PUBLIC_AUTH_EMAIL_DELIVERY` in `src/auth/emailPolicy.js` from `false` to `true` and rebuilding. If those conditions stop being true, disable it again. The flag controls the website's requests, not access to Supabase's public Auth API.

When testing with customizable **local Mailpit** templates, or if a future verified no-charge sender lets you customize templates, use these links. The app passes the exact same-origin `/auth/callback` as `.RedirectTo`; `.TokenHash` lets the app verify a one-time link without the original PKCE verifier:

```html
<!-- Confirm signup -->
<a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&amp;type=email">Confirm email</a>

<!-- Reset password -->
<a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&amp;type=recovery">Open password reset</a>
```

Do not log or share callback query values. Follow fresh one-time links and verify both templates in the app. An HTTPS site must be reachable from another device before a cross-device test is meaningful. [Supabase email template variables](https://supabase.com/docs/guides/auth/auth-email-templates)

## 5. Optional provider-level protection for public signup

Hiding signup email in the site is not a security boundary. If you want to enforce **Google-only new account creation** at Supabase while keeping existing confirmed email/password sign-in enabled, install a **Before User Created** Postgres Auth Hook. Supabase lists this hook on Free and shows how the trusted event provider can be read from `user.app_metadata.provider`. It only runs when Auth is about to create a user, not ordinary sign-ins. Keep a separate test project without the hook for email signup exercises. Don't disable all new users as a substitute, because that would also block new Google users. [Auth Hook availability and grants](https://supabase.com/docs/guides/auth/auth-hooks) · [Provider-based hook example](https://supabase.com/docs/guides/auth/auth-hooks/before-user-created-hook)

For the public project, test the following separately from the profiles migration first. It rejects every non-Google user creation handled by the hook. It does not block a password recovery request for an existing eligible address; built-in sender and rate limits still apply. Leave this hook off for local/team projects used for email signup tests.

```sql
begin;
create function public.basecamp_google_only_signup(event jsonb)
returns jsonb
language sql
set search_path = ''
as $$
  select case
    when event #>> '{user,app_metadata,provider}' = 'google' then '{}'::jsonb
    else '{"error":{"http_code":403,"message":"New accounts use Google on this site."}}'::jsonb
  end
$$;
revoke execute on function public.basecamp_google_only_signup(jsonb) from public, anon, authenticated;
grant usage on schema public to supabase_auth_admin;
grant execute on function public.basecamp_google_only_signup(jsonb) to supabase_auth_admin;
commit;
```

In **Authentication → Hooks**, choose the **Before User Created** event and register the **Postgres** function in schema `public`. Adding the SQL function alone does not turn it on. Verify a brand-new Google signup, an existing confirmed email/password sign-in, and a rejected new email signup. If the hook misbehaves, disable it in the dashboard while you review its configuration. The hook is optional; it is not already installed by this ZIP.

## 6. Verify with real test accounts

- Open a public lesson in a private window with no account and without Supabase configured; browse and search should still work.
- In your Free project, test Google sign-in, cancellation, return to the exact app callback, reload/session persistence, and sign-out. Verify an existing confirmed email sign-in (if you have one).
- On a local or eligible team-only test setup, request confirmation/recovery, follow the link, change the password, and verify that the old password no longer works. Do not expect public mail on the default deployment.
- Use two signed-in browser clients. Each can read and edit its own display name; attempts against the other UUID should return no row or update zero rows. A browser client also cannot write other profile columns or insert/delete rows. Do not use a project-owner SQL session or a service-role key to test RLS.

**Not verified live in this archive:** Supabase provisioning, Google consent, email delivery, and real cross-user RLS enforcement require your project and test accounts.
