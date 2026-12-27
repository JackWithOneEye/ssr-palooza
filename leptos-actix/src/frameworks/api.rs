use crate::database::{Filter, Framework};
use leptos::prelude::*;
use leptos::server_fn::{
    codec::JsonEncoding,
    error::{FromServerFnError, ServerFnErrorErr},
};
use serde::{Deserialize, Serialize};
use std::fmt;

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
pub enum FrameworkError {
    Required,
    BadRequest(String),
    Server(String),
}

impl fmt::Display for FrameworkError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            FrameworkError::Required => f.write_str("Name and description are required."),
            FrameworkError::BadRequest(message) | FrameworkError::Server(message) => {
                f.write_str(message)
            }
        }
    }
}

impl std::error::Error for FrameworkError {}

impl FromServerFnError for FrameworkError {
    type Encoder = JsonEncoding;

    fn from_server_fn_error(error: ServerFnErrorErr) -> Self {
        match error {
            ServerFnErrorErr::Args(_) | ServerFnErrorErr::MissingArg(_) => {
                FrameworkError::BadRequest(error.to_string())
            }
            _ => FrameworkError::Server(error.to_string()),
        }
    }

    fn status_code(&self) -> http::StatusCode {
        match self {
            FrameworkError::Required => http::StatusCode::UNPROCESSABLE_ENTITY,
            FrameworkError::BadRequest(_) => http::StatusCode::BAD_REQUEST,
            FrameworkError::Server(_) => http::StatusCode::INTERNAL_SERVER_ERROR,
        }
    }
}

#[cfg(feature = "ssr")]
mod server {
    use super::FrameworkError;
    use crate::database::Filter;
    use actix_web::web::Data;
    use sqlx::PgPool;

    pub async fn pool() -> Result<Data<PgPool>, FrameworkError> {
        leptos_actix::extract()
            .await
            .map_err(|error| FrameworkError::Server(error.to_string()))
    }

    pub fn database_error(error: sqlx::Error) -> FrameworkError {
        eprintln!("database error: {error}");
        FrameworkError::Server("Database error.".into())
    }

    /// Trims both fields and refuses blank ones.
    pub fn validate(name: &str, description: &str) -> Result<(String, String), FrameworkError> {
        let (name, description) = (name.trim(), description.trim());
        if name.is_empty() || description.is_empty() {
            return Err(FrameworkError::Required);
        }
        Ok((name.to_owned(), description.to_owned()))
    }

    /// Opens the detail panel, keeping the list's filter.
    pub fn redirect_to(id: i32, search: &str) {
        let query = Filter::parse(search.trim_start_matches('?')).to_query();
        leptos_actix::redirect(&format!("/frameworks/{id}{query}"), false);
    }
}

#[server]
pub async fn list_frameworks(filter: Filter) -> Result<Vec<Framework>, FrameworkError> {
    use server::*;
    crate::database::list(&*pool().await?, &filter)
        .await
        .map_err(database_error)
}

#[server]
pub async fn get_framework(id: i32) -> Result<Option<Framework>, FrameworkError> {
    use server::*;
    if id <= 0 {
        return Ok(None);
    }
    crate::database::get(&*pool().await?, id)
        .await
        .map_err(database_error)
}

#[server]
pub async fn create_framework(
    name: String,
    description: String,
    is_poop: Option<String>,
    search: String,
) -> Result<i32, FrameworkError> {
    use server::*;
    let (name, description) = validate(&name, &description)?;
    let id = crate::database::create(&*pool().await?, &name, &description, is_poop.is_some())
        .await
        .map_err(database_error)?;
    redirect_to(id, &search);
    Ok(id)
}

/// Saving an item that no longer exists still opens its detail panel, which then says "not found".
#[server]
pub async fn update_framework(
    id: i32,
    name: String,
    description: String,
    is_poop: Option<String>,
    search: String,
) -> Result<i32, FrameworkError> {
    use server::*;
    if id <= 0 {
        return Err(FrameworkError::BadRequest("Invalid ID.".into()));
    }
    let (name, description) = validate(&name, &description)?;
    crate::database::update(&*pool().await?, id, &name, &description, is_poop.is_some())
        .await
        .map_err(database_error)?;
    redirect_to(id, &search);
    Ok(id)
}

#[server]
pub async fn delete_framework(id: i32) -> Result<i32, FrameworkError> {
    use server::*;
    if id <= 0 {
        return Err(FrameworkError::BadRequest("Invalid ID.".into()));
    }
    crate::database::delete(&*pool().await?, id)
        .await
        .map_err(database_error)?;
    Ok(id)
}
