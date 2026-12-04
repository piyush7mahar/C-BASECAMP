# C Basecamp: cost and service inventory

Official service terms checked **4 December 2026**. This is a no-billing setup, not a lifetime price or uptime guarantee. A provider may pause, throttle, restrict, or change its Free service. If a dashboard requires a card, checkout, paid upgrade, auto recharge, or billable add-on for this setup, stop. No account, mail service, subscription, or deployment was created by this archive.

## Recommended $0 configuration

1. **Static public site:** Deploy the built website to a Netlify **Free** team and keep its assigned HTTPS netlify.app address. No custom domain, hosted function, or Netlify Identity is required.
2. **Optional accounts:** Use Supabase **Free** and Google OAuth only if you want accounts. Visitors do not need sign-in to learn C, search, or browse examples. If Supabase is disabled or paused, accounts can be unavailable without taking down static browsing.
3. **No public outbound email by default:** The public build offers Google. Email/password sign-in still works for existing confirmed users. New email signup and password-reset emails are disabled in the public build. Local email flows remain for Mailpit or eligible team-address tests. Don't enable phone/SMS.

## Dependency and service classification

| Dependency/service | Classification | Need and cost implications |
| --- | --- | --- |
| React, React DOM, React Router, Fuse.js | Free/open-source npm libraries | UI, routes, and local browser search. Lessons and the search index are bundled. No hosted search API. |
| Vite, React/Babel build plugin, Node.js, npm | Free/open-source build tools | Local tools, not a subscription or production server. Installation reads public packages. |
| Playwright/Chromium, GCC, optional Supabase CLI/Mailpit | Free/open-source development tools | Local testing; no hosted testing subscription. GCC checks example code locally. Mailpit captures local test emails without SMTP delivery. |
| @supabase/supabase-js | Free/open-source SDK | No SDK charge. Account runtime connects only if a Supabase project is configured. |
| Netlify hosting + assigned subdomain + HTTPS | Hosted Free tier, limited | Current credit-based Free plan: **300 credits per month, hard cap**, shared across the team. No auto recharge or purchases on Free. Sites can pause at the cap. [Pricing](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) · [Billing FAQ](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/billing-faq-for-credit-based-plans/) · [Default HTTPS URL](https://docs.netlify.com/manage/domains/secure-domains-with-https/https-ssl/) |
| Supabase Auth and Postgres | Optional hosted Free tier, limited | Current included limits: two active Free projects, 500 MB database size per project and 50,000 monthly active users. Fair-use restrictions can apply; projects can pause after insufficient activity over a week. Confirm your organization is on Free. [Pricing](https://supabase.com/pricing) · [Billing](https://supabase.com/docs/guides/platform/billing-on-supabase) · [Pausing](https://supabase.com/docs/guides/platform/free-project-pausing) |
| Google OAuth and provider avatar | Optional external service | A Google Web OAuth client for basic identity and the Supabase provider; no billable Google Cloud products are part of this setup. Don't enable Cloud Billing if prompted. Google availability can affect authentication or avatar display, not lessons. [Google setup](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid) · [Supabase provider](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) |
| Supabase built-in Auth mail | Included but limited; test-only here | Only eligible organization-team email addresses receive it. Current limit: **2 emails/hour per project** across Auth sending endpoints. New Free projects using the built-in sender cannot customize Auth templates. Not workable for arbitrary public student emails. [SMTP limits](https://supabase.com/docs/guides/auth/auth-smtp) · [Rate limits](https://supabase.com/docs/guides/auth/rate-limits) · [Template restriction](https://supabase.com/changelog/46599-changes-to-email-template-customisation-on-free-tier) |
| Third-party SMTP or sender/domain verification | **Not selected or required**; potential cost | Only consider a future sender after verifying no card or billing, no paid sender/domain prerequisites, and a hard stop at quota. The default public email flag stays false. |
| Phone/SMS, payments, paid domain, analytics/AI services, hosted code execution, extra databases or storage | **Not configured or required** | Do not select any such add-on for this setup. |
| Google Fonts: Inter and JetBrains Mono | Optional free/open-source web fonts | Public font CSS; no keyed Fonts Developer API. System fallback fonts keep the page legible. [Google Fonts](https://developers.google.com/fonts/) |
| Instagram creator link | Optional external hyperlink | No Instagram API, login integration, payment, or key. |
| Git/GitHub | Free local Git; hosted repository optional | You can deploy a local static build without a hosted repository or CI. If you use GitHub, choose Free and avoid enabling paid Actions usage. [GitHub plans](https://docs.github.com/en/get-started/learning-about-github/githubs-plans) |

## Boundaries

- Lessons, index, navigation, art, assets, and fallback routes are static. The app requires no paid runtime process.
- The public browser signup/reset flag is not access control. [AUTH-SETUP.md](AUTH-SETUP.md) describes the optional Supabase signup hook for provider-level Google-only new accounts without blocking existing email sign-in. The hook and real provider behavior still need verification in your project.
- Keep OAuth secrets and any future approved sender credentials outside the frontend. Set only public Supabase keys at build time. The app never stores passwords in profiles or browser storage.
- Deployment availability, real Auth, email delivery and RLS are not proven by a source or cost audit. See [DEPLOYMENT.md](DEPLOYMENT.md) and [AUTH-SETUP.md](AUTH-SETUP.md).
