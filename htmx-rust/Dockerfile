FROM node:26-slim AS assets
WORKDIR /app
RUN npm install -g pnpm@12.27.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY input.css ./
COPY scripts scripts
COPY templates templates
RUN pnpm run build:all

FROM rust:slim-trixie AS server
WORKDIR /app
COPY rust-toolchain.toml ./
RUN rustup show active-toolchain || rustup toolchain install
COPY Cargo.toml Cargo.lock ./
RUN mkdir src && echo "fn main() {}" > src/main.rs && touch src/lib.rs \
    && cargo build --release --locked && rm -rf src
COPY src src
RUN touch src/main.rs src/lib.rs && cargo build --release --locked

FROM debian:trixie-slim
WORKDIR /app
RUN useradd --system --no-create-home app
COPY --from=server /app/target/release/ssr-htmx-workflow /usr/local/bin/ssr-htmx-workflow
COPY templates templates
COPY --from=assets /app/static static
USER app
ENV HOST=0.0.0.0 PORT=3000
EXPOSE 3000
CMD ["ssr-htmx-workflow"]
