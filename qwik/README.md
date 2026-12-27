# LISTS! in Qwik ⚡️

The ssr-palooza CRUD app built with [Qwik 2](https://qwik.dev/) and Qwik Router, Tailwind CSS and Postgres (via Drizzle).

- `src/routes`: directory-based routes and layouts with route loaders and actions.
- `src/components`: shared components.
- `src/lib/db.ts`: the database access; it reads `DATABASE_URL` (default `postgres://admin:admin@127.0.0.1:5432/palooza`).

## Development

```shell
bun install --frozen-lockfile
DATABASE_URL=postgres://... npm run dev
```

## Production

`npm run build` builds the client, the Node server (`adapters/node-server`), type checks with TypeScript 7 (`tsc`) and lints. ESLint's typescript-eslint uses the TypeScript 6 API from `@typescript/typescript6`, installed under the name `typescript`.

```shell
npm run build
DATABASE_URL=postgres://... PORT=3000 npm run serve
```

The `Dockerfile` builds an image that serves on `0.0.0.0:3000` and reads `DATABASE_URL` at run time.
