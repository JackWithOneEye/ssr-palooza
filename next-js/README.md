The LISTS! app in [Next.js](https://nextjs.org/) (App Router) with Postgres.

## Getting Started

The app reads `DATABASE_URL` (default `postgres://admin:admin@127.0.0.1:5432/palooza`) and uses the `frameworks` table from `../init_db.sh`.

```bash
npm ci
npm run dev        # development server on http://localhost:3000
npm run build      # production build, also type checks
npm run lint
npm run typecheck
```

The build uses `output: "standalone"`; start it with `node .next/standalone/server.js` after copying `.next/static` and `public` next to it, or use the `Dockerfile`:

```bash
docker build -t palooza-next-js .
docker run -p 3000:3000 -e DATABASE_URL=postgres://admin:admin@host:5432/palooza palooza-next-js
```

`tsc` is TypeScript 7 (`@typescript/native`); the `typescript` package is TypeScript 6 (`@typescript/typescript6`), which `typescript-eslint` needs for its compiler API.
