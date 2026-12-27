# LISTS! with React Router

The app runs on [React Router](https://reactrouter.com/) 8 in framework mode with Vite and Tailwind. It reads `DATABASE_URL` (default `postgres://admin:admin@127.0.0.1:5432/palooza`).

```sh
bun install --frozen-lockfile
npm run dev         # development server
npm run typecheck   # react-router typegen && tsc (TypeScript 7)
npm run lint        # ESLint 10
npm run build
npm start           # node server.js on $PORT (3000)
```

`server.js` is a small Express server around the build. It trusts `X-Forwarded-Proto` and `X-Forwarded-Host` from proxies on loopback and private networks, so React Router's origin check accepts forms posted through an HTTPS proxy.

`typescript` is aliased to `@typescript/typescript6`, because typescript-eslint needs the TypeScript 6 API. `tsc` comes from TypeScript 7, which is installed as `@typescript/native`.

`docker build -t palooza-remix .` builds an image that listens on port 3000.
