FROM node:26-slim AS css
WORKDIR /app
RUN npm install -g pnpm@12.27.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY input.css ./
COPY src src
RUN pnpm run tailwind --minify

FROM rust:slim-trixie AS build
WORKDIR /app
COPY rust-toolchain.toml ./
RUN rustup toolchain install && rustup target add wasm32-unknown-unknown
ADD https://github.com/leptos-rs/cargo-leptos/releases/download/v0.3.14/cargo-leptos-x86_64-unknown-linux-gnu.tar.gz /tmp/cargo-leptos.tar.gz
RUN tar -xzf /tmp/cargo-leptos.tar.gz -C /usr/local/cargo/bin --strip-components=1 cargo-leptos-x86_64-unknown-linux-gnu/cargo-leptos \
    && rm /tmp/cargo-leptos.tar.gz
COPY Cargo.toml Cargo.lock ./
RUN mkdir src && echo "fn main() {}" > src/main.rs && touch src/lib.rs \
    && cargo build --locked --release --no-default-features --features ssr --bin leptos_start \
    && cargo build --locked --profile wasm-release --target wasm32-unknown-unknown --target-dir target/front \
       --no-default-features --features hydrate --lib \
    && rm -rf src
COPY assets assets
COPY src src
COPY --from=css /app/style style
RUN touch src/main.rs src/lib.rs && cargo leptos build --release --cargo-locked

FROM debian:trixie-slim
WORKDIR /app
RUN useradd --system --no-create-home app
COPY --from=build /app/target/release/leptos_start /usr/local/bin/leptos_start
COPY --from=build /app/target/site site
USER app
ENV LEPTOS_OUTPUT_NAME=leptos_start LEPTOS_SITE_ROOT=site LEPTOS_SITE_PKG_DIR=pkg \
    LEPTOS_SITE_ADDR=0.0.0.0:3000 LEPTOS_ENV=PROD
EXPOSE 3000
CMD ["leptos_start"]
