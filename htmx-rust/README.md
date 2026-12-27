# htmx

axum + Tera + htmx, data in Postgres (`frameworks` table).

```sh
pnpm install --frozen-lockfile && pnpm run build:all   # writes static/
DATABASE_URL=postgres://admin:admin@127.0.0.1:5432/palooza cargo run --locked
```

`HOST` (default `127.0.0.1`) and `PORT` (default `3300`) set the address. The Docker image listens on `0.0.0.0:3000`.
