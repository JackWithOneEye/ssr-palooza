# LISTS! in Nuxt 4

The app reads `DATABASE_URL` (default `postgres://admin:admin@127.0.0.1:5432/palooza`) and uses the `frameworks` table that `../init_db.sh` creates.

```bash
bun install --frozen-lockfile
bun run dev        # http://localhost:3000
bun run build      # production build, including the vue-tsc type check
bun run typecheck  # TypeScript 7 over the .ts files
bun run lint
node .output/server/index.mjs
```

`typescript` is the TypeScript 6 API package (`@typescript/typescript6`), which vue-tsc and typescript-eslint still need; `tsc` is TypeScript 7 (`@typescript/native`).

```bash
docker build -t palooza-nuxt .
docker run -p 3000:3000 -e DATABASE_URL=postgres://admin:admin@host:5432/palooza palooza-nuxt
```
