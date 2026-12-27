# SSR-PALOOZA!

The same small CRUD app in seven server-side rendering frameworks. All of them share one PostgreSQL database.

```sh
docker compose up --build
```

Then open <http://localhost:8080>, which links to every app:

| App | Directory | Address |
|---|---|---|
| htmx, axum | `htmx-rust` | <http://localhost:3001> |
| Leptos, Actix Web | `leptos-actix` | <http://localhost:3002> |
| Next.js | `next-js` | <http://localhost:3003> |
| Nuxt | `nuxt` | <http://localhost:3004> |
| Qwik | `qwik` | <http://localhost:3005> |
| React Router (formerly Remix) | `remix` | <http://localhost:3006> |
| SvelteKit | `svelte-kit` | <http://localhost:3007> |

`init_db.sh` creates and fills the table when the database volume is new. Postgres is published on port 5432; set `POSTGRES_PORT` if that port is taken. `docker compose down --volumes` starts over. A volume created by an older Postgres version has to be removed this way once.

[e2e/README.md](e2e/README.md) describes the behaviour that all apps share and how to test it.

In an Amp orb, `.agents/start-stack` starts everything and opens a portal for each app.
