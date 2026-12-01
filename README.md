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

Edit business.ts, content.ts, blog.ts and rates.ts in src/config. Mortgage topic pages explain products. Publish commercial offers only once approved by the brokerage. Demonstration rate and chart data are independent from verified offers. See [missing business information](docs/MISSING_BUSINESS_INFORMATION.md) for launch dependencies and [calculation assumptions](docs/CALCULATIONS.md) for coverage and sources.

## Inquiry delivery

Set the approved HTTPS booking or application URLs in the appropriate Vercel environment. To enable inquiries, configure a Resend verified sender, approved recipient and Turnstile widget restricted to the deployment hostnames. Set the values listed in .env.example in Vercel, then set LEAD_COLLECTION_ENABLED=true after privacy and consent approval and redeploy. The form forwards a limited plain-text inquiry to the approved mailbox. It has no application-document storage or CRM. Test one consented inquiry from the deployment host and confirm receipt with the mailbox owner. Keep secrets in the deployment platform or .env.local.

## Vercel

In the intended Vercel workspace, select Add New → Project, import KuldeepRawal1520/doctormortgages, choose Next.js and the repository root, and set Node.js 24. Set main as the production branch in the Git/Environments settings. Vercel’s Git integration deploys main to the generated production URL and creates previews for other branches, subject to account and Git permissions. Keep the purchased domain disconnected during review. Leave SITE_INDEXABLE unset or false until launch approval. Vercel’s public deployment URL remains accessible to anyone with the URL unless deployment protection is enabled. See [Vercel for GitHub](https://vercel.com/docs/git/vercel-for-github).

Residential stock images are served locally from Unsplash image IDs 1570129477492-45c003edd2be and 1600607687920-4e2a09cf159d. The advisor portrait awaits an approved asset.
