# LISTS! in SvelteKit

SvelteKit 3 with Svelte 5, built with `@sveltejs/adapter-node`. Data lives in the Postgres `frameworks` table; the server reads `DATABASE_URL` at start (default `postgres://admin:admin@127.0.0.1:5432/palooza`).

```bash
pnpm install
pnpm dev          # development server
pnpm build        # production build in build/
pnpm start        # serves the build with server.js on port 3000
pnpm check        # svelte-check with TypeScript 7
pnpm lint         # prettier and eslint
```

`server.js` wraps the adapter's handler. With `PROTOCOL_HEADER=x-forwarded-proto` and `HOST_HEADER=x-forwarded-host` (set in the `Dockerfile`) it takes the origin from a TLS proxy's headers, and requests without them are treated as plain HTTP, so SvelteKit's form origin check passes in both cases.

The end-to-end tests are in `../e2e`.
