# LISTS! with Leptos and Actix

The ssr-palooza app built with [Leptos](https://github.com/leptos-rs/leptos) 0.9 (server functions, `ActionForm`) on Actix Web, storing its data in Postgres with sqlx. The shared behaviour and tests are in [`../e2e`](../e2e).

## Requirements

- Rust nightly (see `rust-toolchain.toml`) with the `wasm32-unknown-unknown` target
- [`cargo-leptos`](https://github.com/leptos-rs/cargo-leptos) 0.3
- pnpm, for the Tailwind CLI

## Building and running

```sh
pnpm install --frozen-lockfile
pnpm run tailwind                 # input.css -> style/output.css
cargo leptos build --release
DATABASE_URL=postgres://admin:admin@127.0.0.1:5432/palooza target/release/leptos_start
```

`cargo leptos watch` runs a development server. Run `pnpm run tailwind:watch` next to it to rebuild the CSS.

The server reads `DATABASE_URL` (default `postgres://admin:admin@127.0.0.1:5432/palooza`) and the cargo-leptos settings `LEPTOS_OUTPUT_NAME`, `LEPTOS_SITE_ROOT`, `LEPTOS_SITE_PKG_DIR` and `LEPTOS_SITE_ADDR`. A release deployment needs only the binary `target/release/leptos_start` and the `target/site` directory.

## Docker

```sh
docker build -t palooza-leptos-actix .
docker run -p 3000:3000 -e DATABASE_URL=postgres://... palooza-leptos-actix
```
