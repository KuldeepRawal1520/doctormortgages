# Doctor Mortgages

An Ontario mortgage education and inquiry website for Meet Patel. Built with Next.js App Router, TypeScript, Tailwind CSS, React Hook Form, Zod and Recharts.

## Local development

Use Node.js 24 and pnpm 11.25.0. With Corepack enabled, run:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:3000. Copy .env.example to .env.local for local configuration. The site works without credentials, with online inquiries inactive.

## Checks

```sh
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

The browser tests start the production server on port 3100. They assume lead collection is disabled.

## Content and configuration

Edit business.ts, content.ts, blog.ts and rates.ts in src/config. Mortgage topic pages explain products. Publish commercial offers only once approved by the brokerage. Demonstration rate offers are independent from approved offers. The historical chart uses monthly Bank of Canada insured mortgage lending series, with a pinned data snapshot and a source link. See [missing business information](docs/MISSING_BUSINESS_INFORMATION.md) for launch dependencies and [calculation assumptions](docs/CALCULATIONS.md) for coverage and sources.

## Inquiry delivery

Calendly consultation booking is activated with the confirmed URL in src/config/business.ts. Set a brokerage-approved secure application URL in the appropriate Vercel environment when supplied. Inquiries and email reminders are off by default. See [customer data integrations](docs/CUSTOMER_DATA_INTEGRATIONS.md) for approval gates, provider configuration, throttling, retries and retention. The website accepts no application documents. The calendar reminder and financing-sheet PDF work in the browser without an account or external service.

## Vercel

In the intended Vercel workspace, select Add New → Project, import KuldeepRawal1520/doctormortgages, choose Next.js and the repository root, and set Node.js 24. Set main as the production branch in the Git/Environments settings. Vercel’s Git integration deploys main to the generated production URL and creates previews for other branches, subject to account and Git permissions. Keep the purchased domain disconnected during review. Leave SITE_INDEXABLE unset or false until launch approval. Indexing also requires an explicit approved HTTPS SITE_URL. Development pages emit noindex, and robots.txt allows crawlers to read that directive. Development builds omit public sitemap URLs. Vercel’s public deployment URL remains accessible to anyone with the URL unless deployment protection is enabled. See [Vercel for GitHub](https://vercel.com/docs/git/vercel-for-github).

Residential stock images are served locally from Unsplash image IDs 1570129477492-45c003edd2be and 1600607687920-4e2a09cf159d. The advisor portrait awaits an approved asset.
