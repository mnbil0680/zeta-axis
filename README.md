This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Developer console

The interactive console wraps the common server, dependency, quality, and cleanup commands:

```bash
./scripts/zetaaxis.sh
# or
bun run menu
```

Direct commands are also available, for example:

```bash
./scripts/zetaaxis.sh dev
./scripts/zetaaxis.sh deps
./scripts/zetaaxis.sh test
./scripts/zetaaxis.sh e2e
./scripts/zetaaxis.sh check
./scripts/zetaaxis.sh help
```

Server output and task logs are written to `.logs/`; runtime state lives in `.run/`. Both directories are gitignored.

## Getting Started

First, run the development server:

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## End-to-end tests

Playwright covers the home hero, navbar, dialogs, responsive layout, and route shells.

```bash
bun run test:e2e
bun run test:e2e:ui
bun run test:e2e:headed
bun run test:e2e:report
```

The suite targets [http://localhost:3000](http://localhost:3000), reuses a running dev server, and starts one if needed. The localhost origin is required for Next dev's HMR and client hydration; the loopback IP is treated as cross-origin. Playwright is pinned to `1.65.2`; on a fresh machine, install the browser with `bunx playwright install chromium`.

CI runs the same suite via `.github/workflows/e2e.yml`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
