# Jazzy Trips N' Tours

The website and admin for Jazzy Trips N' Tours. Next.js on Vercel, Prisma with Postgres on Neon, Resend for email, Claude for Ask Jazzy.

## Put it live

Do these in order. Each step gives you a value for the next one.

1. **Vercel, the project.** Add New, Project, import this repository. A first deploy without the settings below fails, which is fine.
2. **Neon, the database.** In the Vercel project: Storage, Create Database, Neon. Pick Frankfurt, because `vercel.json` runs the site there too, and connect it to the project. It adds `DATABASE_URL` and `DATABASE_URL_UNPOOLED` for you. Turn on the option that makes a database branch for each preview, so previews never touch live data.
3. **Resend, the email.** Domains, Add domain, and add the DNS records it shows (SPF, DKIM, and DMARC) where the domain is managed. Wait for "Verified". Then API Keys, Create.
4. **Anthropic, the AI.** console.anthropic.com, API Keys, Create. Set a monthly spending limit there. Then add the rest of the table below in Vercel, Settings, Environment Variables, and redeploy. The first successful deploy creates the tables and adds the starting trips, places and stories.
5. **The domain.** Vercel, Settings, Domains, add the domain and set the DNS records it shows. Keep the existing MX records, or company email stops working. Set `NEXT_PUBLIC_SITE_URL` to the final address and deploy again.
6. **Resend webhook.** Webhooks, Add: `https://YOUR-DOMAIN/api/webhooks/resend`. Tick delivered, opened, clicked, bounced and complained. Put the signing secret in `RESEND_WEBHOOK_SECRET` and deploy again. For open and click numbers, turn on tracking for the domain in Resend.
7. **Sign in** at `/admin` with an email from `ADMIN_EMAILS`.
8. **Google.** In Search Console add the domain, put the verification token in `GOOGLE_SITE_VERIFICATION`, and submit `https://YOUR-DOMAIN/sitemap.xml`. Do the same in Bing Webmaster Tools, and create a Google Business Profile for the office.

| Name | Needed | Where it comes from |
| --- | --- | --- |
| `DATABASE_URL` | yes | added by the Neon integration (pooled address) |
| `DATABASE_URL_UNPOOLED` | yes | added by the Neon integration (direct address) |
| `AUTH_SECRET` | yes | `openssl rand -base64 48` |
| `NEXT_PUBLIC_SITE_URL` | yes | your address, such as `https://jazzytripsntours.com` |
| `ADMIN_EMAILS` | yes | emails that may sign in first, with commas |
| `RESEND_API_KEY` | yes | Resend, API Keys |
| `MAIL_FROM` | yes | `Jazzy Trips N' Tours <hello@your-verified-domain>` |
| `TEAM_INBOX` | yes | who is told about new requests |
| `RESEND_WEBHOOK_SECRET` | for newsletter numbers | Resend, Webhooks |
| `CRON_SECRET` | for planned newsletters | `openssl rand -base64 32` |
| `ANTHROPIC_API_KEY` | for Ask Jazzy and AI replies | console.anthropic.com |
| `GOOGLE_SITE_VERIFICATION` | no | Search Console HTML tag verification token |
| `NEXT_PUBLIC_GA4_ID` or `NEXT_PUBLIC_GTM_ID` | no | Google Analytics 4 or Tag Manager |
| `JAZZY_MODEL`, `CHAT_DAILY_LIMIT` | no | see `.env.example` |

Changing `AUTH_SECRET` later breaks unsubscribe links in letters already sent, so keep it.

Google Analytics and Tag Manager are optional. The site loads configured Google tags only after a visitor allows **Analytics and reader counts** in the cookie choices. Configure either the GA4 ID directly or use a Tag Manager container; if using both, do not send the same GA4 page view twice. Tag Manager receives internal navigation events named `jazzy_page_view`.

Google chooses sitelinks automatically; there is no supported setting that guarantees them. Clear page titles, crawlable navigation, internal links and the submitted sitemap help Google understand the site.

Public pages also emit curated, page-specific `keywords` metadata for compatibility with consumers that read it. Google Search does not use the keywords meta tag for ranking, so the primary SEO work remains the page titles, descriptions, structured data and useful visible content; avoid treating these lists as a ranking shortcut.

## Run it on your computer

Needs Node 22 or newer and a Postgres database (a separate Neon branch, not the live one).

```bash
npm install
cp .env.example .env    # then fill it in
npm run db:migrate      # creates the tables
npm run db:seed         # adds the starting content
npm run dev             # http://localhost:3000
```

Without a Resend key, emails (including your sign-in code) are printed in the terminal.

`npm test` runs the tests, `npm run typecheck` checks the types.

## Changing the database

Edit `prisma/schema.prisma`, then run `npx prisma migrate dev --name what-changed` against your own database and commit the new folder in `prisma/migrations`. Vercel applies it on the next deploy.

## Where things are

| Folder | What is in it |
| --- | --- |
| `app/(site)` | the public pages |
| `app/api` | forms, bookmarks, chat, newsletters, webhook; `app/api/admin` is for the signed-in team only |
| `app/admin`, `public/admin-app` | the admin screens. Plain JavaScript that talks to `/api/admin` |
| `components` | page pieces: hero, planner, chat, cookie notice |
| `lib` | database, sign-in, email, newsletters, search data |
| `prisma` | database design and starting content |

## Good to know

- Pages are prebuilt and refresh when someone publishes in the admin, or after an hour.
- New photos go in through the admin and are stored in the database. To add to the built-in library, use `node scripts/photos.mjs`.
- Planned newsletters go out once a day, around 9 in the morning in Nairobi. "Send now" goes straight away. If Resend's daily limit is reached, the rest go out on the next run.
- Preview deployments should use their own Neon branch. Do not give them the live database.
- Neon sleeps when nobody is using it. Pages are prebuilt, so visitors rarely notice; the first form or sign-in after a quiet spell can take a moment longer.
