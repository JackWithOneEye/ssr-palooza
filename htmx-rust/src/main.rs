use sqlx::postgres::PgPoolOptions;
use ssr_htmx_workflow::{templates::TEMPLATES, views};
use std::{env, sync::LazyLock};
use tokio::signal::unix::{SignalKind, signal};
use tower_http::services::ServeDir;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    LazyLock::force(&TEMPLATES);
    let database_url = env::var("DATABASE_URL")
        .unwrap_or_else(|_| "postgres://admin:admin@127.0.0.1:5432/palooza".into());
    let host = env::var("HOST").unwrap_or_else(|_| "127.0.0.1".into());
    let port: u16 = env::var("PORT").map_or(Ok(3300), |port| port.parse())?;

    let pool = PgPoolOptions::new().connect_lazy(&database_url)?;
    let app = views::router()
        .nest_service("/static", ServeDir::new("static"))
        .with_state(pool);

    let listener = tokio::net::TcpListener::bind((host.as_str(), port)).await?;
    println!("listening on http://{}", listener.local_addr()?);
    axum::serve(listener, app)
        .with_graceful_shutdown(shutdown())
        .await?;
    Ok(())
}

async fn shutdown() {
    let mut terminate = signal(SignalKind::terminate()).expect("cannot listen for SIGTERM");
    tokio::select! {
        _ = terminate.recv() => {}
        _ = tokio::signal::ctrl_c() => {}
    }
}
