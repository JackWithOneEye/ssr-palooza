use super::{AppError, render};
use crate::database::{self, Filter, Framework};
use axum::{
    Form,
    extract::{
        FromRequestParts, Path, Query, State, rejection::PathRejection, rejection::QueryRejection,
    },
    http::{HeaderValue, StatusCode, request::Parts},
    response::{IntoResponse, Redirect, Response},
};
use serde::{Deserialize, Serialize};
use sqlx::PgPool;

#[derive(Clone, Copy, PartialEq)]
enum Panel {
    List,
    Detail,
    Edit,
    New,
    Filter,
    NotFound,
}

impl Panel {
    fn name(self) -> &'static str {
        match self {
            Panel::List => "list",
            Panel::Detail => "detail",
            Panel::Edit => "edit",
            Panel::New => "new",
            Panel::Filter => "filter",
            Panel::NotFound => "not_found",
        }
    }

    fn title(self) -> &'static str {
        match self {
            Panel::List => "Frameworks",
            Panel::Detail => "Framework",
            Panel::Edit => "Edit Framework",
            Panel::New => "New Framework",
            Panel::Filter => "Filter",
            Panel::NotFound => "Not found",
        }
    }
}

#[derive(Default, Deserialize, Serialize)]
pub struct FrameworkForm {
    #[serde(default)]
    name: String,
    #[serde(default)]
    description: String,
    is_poop: Option<String>,
}

impl FrameworkForm {
    fn validated(&self) -> Option<(&str, &str)> {
        let (name, description) = (self.name.trim(), self.description.trim());
        (!name.is_empty() && !description.is_empty()).then_some((name, description))
    }
}

impl From<&Framework> for FrameworkForm {
    fn from(framework: &Framework) -> Self {
        FrameworkForm {
            name: framework.name.clone(),
            description: framework.description.clone(),
            is_poop: framework.is_poop.then(|| "on".into()),
        }
    }
}

#[derive(Deserialize)]
pub struct DeleteForm {
    #[serde(default)]
    next: String,
}

/// The path, the query string as the user wrote it, and the filter it describes.
pub struct Location {
    path: String,
    query: String,
    filter: Filter,
}

impl<S: Send + Sync> FromRequestParts<S> for Location {
    type Rejection = QueryRejection;

    async fn from_request_parts(parts: &mut Parts, state: &S) -> Result<Self, Self::Rejection> {
        let Query(pairs) = Query::<Vec<(String, String)>>::from_request_parts(parts, state).await?;
        let mut filter = Filter::default();
        for (key, value) in pairs {
            match key.as_str() {
                "orderBy" => filter.order_by_id = value == "id",
                "name" => filter.name = value,
                "description" => filter.description = value,
                "isPoop" => filter.is_poop = value.parse().ok(),
                _ => {}
            }
        }
        Ok(Location {
            path: parts.uri.path().to_owned(),
            query: parts
                .uri
                .query()
                .filter(|query| !query.is_empty())
                .map(|query| format!("?{query}"))
                .unwrap_or_default(),
            filter,
        })
    }
}

#[derive(Serialize)]
struct Page<'a> {
    section: &'static str,
    panel: &'static str,
    title: &'static str,
    path: &'a str,
    query: &'a str,
    filter: &'a Filter,
    frameworks: Vec<Framework>,
    open_id: i32,
    framework: Option<Framework>,
    form: Option<FrameworkForm>,
    error: bool,
}

impl Location {
    async fn render(
        &self,
        pool: &PgPool,
        panel: Panel,
        framework: Option<Framework>,
        form: Option<FrameworkForm>,
        status: StatusCode,
    ) -> Result<Response, AppError> {
        let frameworks = database::list_frameworks(pool, &self.filter).await?;
        let page = Page {
            section: "frameworks",
            panel: panel.name(),
            title: panel.title(),
            path: &self.path,
            query: &self.query,
            filter: &self.filter,
            frameworks,
            open_id: framework.as_ref().map_or(0, |framework| framework.id),
            framework,
            form,
            error: status == StatusCode::UNPROCESSABLE_ENTITY,
        };
        render("frameworks/page.html", &page, status)
    }

    async fn not_found(&self, pool: &PgPool) -> Result<Response, AppError> {
        self.render(pool, Panel::NotFound, None, None, StatusCode::NOT_FOUND)
            .await
    }

    fn redirect(&self, path: &str) -> Response {
        Redirect::to(&format!("{path}{}", self.query)).into_response()
    }
}

/// Answers a form post that did not succeed without adding a history entry.
fn stay(mut response: Response) -> Response {
    response
        .headers_mut()
        .insert("HX-Push-Url", HeaderValue::from_static("false"));
    response
}

fn parse_id(id: Result<Path<String>, PathRejection>) -> Option<i32> {
    let Path(id) = id.ok()?;
    if id.is_empty() || !id.bytes().all(|byte| byte.is_ascii_digit()) {
        return None;
    }
    id.parse().ok().filter(|id| *id > 0)
}

async fn find(
    pool: &PgPool,
    id: Result<Path<String>, PathRejection>,
) -> Result<Option<Framework>, AppError> {
    match parse_id(id) {
        Some(id) => Ok(database::get_framework(pool, id).await?),
        None => Ok(None),
    }
}

pub async fn list(State(pool): State<PgPool>, location: Location) -> Result<Response, AppError> {
    location
        .render(&pool, Panel::List, None, None, StatusCode::OK)
        .await
}

pub async fn filter(State(pool): State<PgPool>, location: Location) -> Result<Response, AppError> {
    location
        .render(&pool, Panel::Filter, None, None, StatusCode::OK)
        .await
}

pub async fn new(State(pool): State<PgPool>, location: Location) -> Result<Response, AppError> {
    let form = FrameworkForm::default();
    location
        .render(&pool, Panel::New, None, Some(form), StatusCode::OK)
        .await
}

pub async fn create(
    State(pool): State<PgPool>,
    location: Location,
    Form(form): Form<FrameworkForm>,
) -> Result<Response, AppError> {
    let Some((name, description)) = form.validated() else {
        let status = StatusCode::UNPROCESSABLE_ENTITY;
        let response = location.render(&pool, Panel::New, None, Some(form), status);
        return Ok(stay(response.await?));
    };
    let id = database::create_framework(&pool, name, description, form.is_poop.is_some()).await?;
    Ok(location.redirect(&format!("/frameworks/{id}")))
}

pub async fn detail(
    State(pool): State<PgPool>,
    location: Location,
    id: Result<Path<String>, PathRejection>,
) -> Result<Response, AppError> {
    match find(&pool, id).await? {
        Some(framework) => {
            location
                .render(&pool, Panel::Detail, Some(framework), None, StatusCode::OK)
                .await
        }
        None => location.not_found(&pool).await,
    }
}

pub async fn edit(
    State(pool): State<PgPool>,
    location: Location,
    id: Result<Path<String>, PathRejection>,
) -> Result<Response, AppError> {
    match find(&pool, id).await? {
        Some(framework) => {
            let form = FrameworkForm::from(&framework);
            location
                .render(
                    &pool,
                    Panel::Edit,
                    Some(framework),
                    Some(form),
                    StatusCode::OK,
                )
                .await
        }
        None => location.not_found(&pool).await,
    }
}

pub async fn update(
    State(pool): State<PgPool>,
    location: Location,
    id: Result<Path<String>, PathRejection>,
    Form(form): Form<FrameworkForm>,
) -> Result<Response, AppError> {
    let Some(id) = parse_id(id) else {
        return Ok(stay(location.not_found(&pool).await?));
    };
    let Some((name, description)) = form.validated() else {
        let Some(framework) = database::get_framework(&pool, id).await? else {
            return Ok(stay(location.not_found(&pool).await?));
        };
        let status = StatusCode::UNPROCESSABLE_ENTITY;
        let response = location.render(&pool, Panel::Edit, Some(framework), Some(form), status);
        return Ok(stay(response.await?));
    };
    let is_poop = form.is_poop.is_some();
    if database::update_framework(&pool, id, name, description, is_poop).await? {
        Ok(location.redirect(&format!("/frameworks/{id}")))
    } else {
        Ok(stay(location.not_found(&pool).await?))
    }
}

pub async fn delete(
    State(pool): State<PgPool>,
    location: Location,
    id: Result<Path<String>, PathRejection>,
    Form(form): Form<DeleteForm>,
) -> Result<Response, AppError> {
    let Some(id) = parse_id(id) else {
        return Ok(stay(location.not_found(&pool).await?));
    };
    if !database::delete_framework(&pool, id).await? {
        return Ok(stay(location.not_found(&pool).await?));
    }
    let next = form.next;
    let was_open = next == format!("/frameworks/{id}") || next == format!("/frameworks/{id}/edit");
    let is_local = next.starts_with("/frameworks")
        && next
            .bytes()
            .all(|byte| byte.is_ascii_alphanumeric() || b"/-._~%".contains(&byte));
    if was_open || !is_local {
        Ok(location.redirect("/frameworks"))
    } else {
        Ok(location.redirect(&next))
    }
}
