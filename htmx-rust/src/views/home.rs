use super::{AppError, Section, render};
use axum::{
    http::StatusCode,
    response::{IntoResponse, Redirect, Response},
};

pub async fn home() -> impl IntoResponse {
    Redirect::to("/dashboard")
}

pub async fn dashboard() -> Result<Response, AppError> {
    render(
        "dashboard.html",
        &Section {
            section: "dashboard",
        },
        StatusCode::OK,
    )
}

pub async fn not_found() -> Result<Response, AppError> {
    render(
        "not-found.html",
        &Section { section: "" },
        StatusCode::NOT_FOUND,
    )
}
