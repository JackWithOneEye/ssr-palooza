use crate::templates::TEMPLATES;
use axum::{
    Router,
    http::StatusCode,
    response::{Html, IntoResponse, Response},
    routing::get,
};
use serde::Serialize;
use sqlx::PgPool;
use tera::Context;

pub mod frameworks;
pub mod home;

pub fn router() -> Router<PgPool> {
    Router::new()
        .route("/", get(home::home))
        .route("/dashboard", get(home::dashboard))
        .route("/frameworks", get(frameworks::list))
        .route("/frameworks/filter", get(frameworks::filter))
        .route(
            "/frameworks/new",
            get(frameworks::new).post(frameworks::create),
        )
        .route("/frameworks/{id}", get(frameworks::detail))
        .route(
            "/frameworks/{id}/edit",
            get(frameworks::edit).post(frameworks::update),
        )
        .route(
            "/frameworks/{id}/delete",
            axum::routing::post(frameworks::delete),
        )
        .fallback(home::not_found)
}

#[derive(Debug)]
pub enum AppError {
    Database(sqlx::Error),
    Template(tera::Error),
}

impl From<sqlx::Error> for AppError {
    fn from(error: sqlx::Error) -> Self {
        AppError::Database(error)
    }
}

impl From<tera::Error> for AppError {
    fn from(error: tera::Error) -> Self {
        AppError::Template(error)
    }
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        eprintln!("{self:?}");
        (StatusCode::INTERNAL_SERVER_ERROR, "Internal Server Error").into_response()
    }
}

fn render(
    template: &str,
    context: &impl Serialize,
    status: StatusCode,
) -> Result<Response, AppError> {
    let html = TEMPLATES.render(template, &Context::from_serialize(context)?)?;
    Ok((status, Html(html)).into_response())
}

#[derive(Serialize)]
struct Section {
    section: &'static str,
}
