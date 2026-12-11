This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


## Hostinger / testartech.site

Deploy this repository as a **Next.js / Node.js web app**, rather than a static HTML upload.

- Repository: `https://github.com/artechsoftware42/sempa-pompa`
- Branch: `main`
- Project root: `/`
- Node.js: `22`
- Package manager: `npm` (lockfile included)
- Install: `npm ci`
- Build: `npm run build` (runs `next build --webpack` for Hostinger compatibility)
- Next.js output directory: `.next`
- Start: `npm run start` (uses the hosting environment's `PORT`)
- Domain: `testartech.site`; configure the domain and HTTPS in Hostinger hPanel.

The repository includes only the Home Hero 3D assets under `public/`. Assets absent from the deployed filesystem are served from the existing private Cloudflare R2 bucket via the checked-in site media manifest. Configure `CLOUDFLARE_ACCOUNT_ID`, `R2_BUCKET_NAME`, `R2_ACCESS_KEY_ID`, and `R2_SECRET_ACCESS_KEY` on the hosting service. Keep `node_modules`, `.next`, local environment files and temporary work files outside Git.

Hostinger's Node.js Web Apps hosting or a configured Node.js VPS is required. A static-only hosting plan does not support all routes and Next.js image optimization in this project.

Hostinger requires Webpack for Next.js 16.3.3 and newer: https://www.hostinger.com/support/how-to-fix-next-js-16-turbopack-build-errors-on-hostinger/


### Shared-host process limits

On Hostinger set the following application environment variables, then redeploy:

- `UV_THREADPOOL_SIZE=2`
- `NODE_OPTIONS=--v8-pool-size=2`

The hosting plan counts threads toward its shared NPROC limit. These settings limit this app's libuv/V8 pools. `next.config.ts` also caps build workers at two and image-processing concurrency at one. This keeps image optimization enabled, with lower parallelism for cold image requests. Do not stop processes belonging to other sites on the hosting plan.
