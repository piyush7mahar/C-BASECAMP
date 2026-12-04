# Deploy C Basecamp without starting a bill

**Recommended:** Put the static site on a Netlify **Free** team using its assigned `.netlify.app` URL. You can launch without accounts, or add the optional Supabase **Free** account setup later. No custom domain, paid host, server, Netlify Identity, billing method, credit add-on, or auto recharge is required. Do not proceed if the account or project flow displays a paid plan or checkout. [Netlify Free plan](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/) · [Default domains](https://docs.netlify.com/manage/domains/domains-fundamentals/understand-domains/) · [HTTPS](https://docs.netlify.com/manage/domains/secure-domains-with-https/https-ssl/)

## Build locally

Use a supported Node.js LTS with npm. In the extracted folder containing `package.json`, run the following in Windows PowerShell. On Linux/macOS, use `npm` rather than `npm.cmd`.

```powershell
npm.cmd install
npm.cmd run qa:static
npm.cmd run build
npm.cmd run preview
```

Use `npm.cmd ci` for reproducible installs when your ZIP's lockfile is in sync. Keep `package-lock.json`; do not copy `node_modules` between machines. Check the preview locally before publishing. For the browser QA suite, with preview open, install Chromium using `npx.cmd playwright install chromium`, then run `npm.cmd run qa:browser` from another terminal. No browser testing account or paid tool is required.

## Netlify Free, static files only

1. Create a project on a **Free** team. You can publish the built `dist/` folder manually; a Git host is not required. With Git deployment, use build command `npm run build` and publish directory `dist`. Do not enable Functions, hosted databases, Identity, paid observability, or AI add-ons for this project.
2. Check the assigned `https://YOUR_SITE.netlify.app` URL. If desired, set `VITE_SITE_URL` to that exact origin (no path or query) and rebuild for sitemap/canonical URLs. For a manual upload, set variables **before the local build**; for Git builds, use Netlify's build-time environment.
3. If you want Google accounts, use a Supabase Free project from [AUTH-SETUP.md](AUTH-SETUP.md), rebuild with the public Supabase URL/key, and allowlist the exact `https://YOUR_SITE.netlify.app/auth/callback` URL. Do not enable hosted email signup/reset or select any SMTP/SMS provider as part of this setup. The app is still fully readable without an account.

Netlify Free currently includes **300 credits per month with a hard cap**, shared across that team's projects. Site traffic and production deployments use credits. If the balance runs out, the site can show **Site not available** until the next billing cycle. Stay on Free; don't upgrade or add a payment method to bring it back sooner. Supabase Free can separately pause inactive projects. If Auth pauses or has an outage, public pages can still work as long as the static host is serving them; account features won't. Neither service is promised free or online forever. [Netlify credits and pauses](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/how-credits-work/) · [Netlify billing FAQ](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/billing-faq-for-credit-based-plans/) · [Supabase Free project pausing](https://supabase.com/docs/guides/platform/free-project-pausing)

## Routing and metadata

The project uses BrowserRouter. Deploy the full `dist/` folder including `_redirects`. Netlify serves existing files and uses the included SPA fallback for other application routes. Confirm direct visits to `/topic/ptr-pointer` and `/auth/callback` work. On an alternative static host, configure its equivalent history fallback; for nginx, for example, use `try_files $uri $uri/ /index.html;`. An unknown route displays the app's Not Found screen; an SPA fallback can return HTTP 200 unless the host also has a true 404 rule.

With no `VITE_SITE_URL`, page titles and descriptions remain available but the site emits no guessed canonical URLs or sitemap. The build generates metadata HTML for core pages and canonical topics, and the app updates it during navigation. Search/account surfaces and unknown pages are not intended for indexing. This is a static SPA, not server-rendered lesson content.

Only commit source, config, the lockfile, and public assets. Don't commit `dist/`, dependencies, test artifacts, logs, private env files, or real credentials. [Free-tier service inventory](FREE-TIER-AUDIT.md)
