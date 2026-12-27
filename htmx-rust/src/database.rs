use serde::Serialize;
use sqlx::{FromRow, PgPool};

#[derive(Debug, FromRow, Serialize)]
pub struct Framework {
    pub id: i32,
    pub name: String,
    pub description: String,
    #[sqlx(rename = "ispoop")]
    pub is_poop: bool,
}

#[derive(Debug, Default, Serialize)]
pub struct Filter {
    pub order_by_id: bool,
    pub name: String,
    pub description: String,
    pub is_poop: Option<bool>,
}

macro_rules! list_query {
    ($order:literal) => {
        concat!(
            "SELECT id, name, description, ispoop FROM frameworks
    WHERE ($1 = '' OR strpos(lower(name), lower($1)) > 0)
      AND ($2 = '' OR strpos(lower(description), lower($2)) > 0)
      AND ($3::boolean IS NULL OR ispoop = $3) ORDER BY ",
            $order
        )
    };
}

pub async fn list_frameworks(pool: &PgPool, filter: &Filter) -> sqlx::Result<Vec<Framework>> {
    let query = if filter.order_by_id {
        list_query!("id")
    } else {
        list_query!("lower(name), id")
    };
    sqlx::query_as(query)
        .bind(&filter.name)
        .bind(&filter.description)
        .bind(filter.is_poop)
        .fetch_all(pool)
        .await
}

pub async fn get_framework(pool: &PgPool, id: i32) -> sqlx::Result<Option<Framework>> {
    sqlx::query_as("SELECT id, name, description, ispoop FROM frameworks WHERE id = $1")
        .bind(id)
        .fetch_optional(pool)
        .await
}

pub async fn create_framework(
    pool: &PgPool,
    name: &str,
    description: &str,
    is_poop: bool,
) -> sqlx::Result<i32> {
    sqlx::query_scalar(
        "INSERT INTO frameworks (name, description, ispoop) VALUES ($1, $2, $3) RETURNING id",
    )
    .bind(name)
    .bind(description)
    .bind(is_poop)
    .fetch_one(pool)
    .await
}

pub async fn update_framework(
    pool: &PgPool,
    id: i32,
    name: &str,
    description: &str,
    is_poop: bool,
) -> sqlx::Result<bool> {
    let result =
        sqlx::query("UPDATE frameworks SET name = $2, description = $3, ispoop = $4 WHERE id = $1")
            .bind(id)
            .bind(name)
            .bind(description)
            .bind(is_poop)
            .execute(pool)
            .await?;
    Ok(result.rows_affected() > 0)
}

pub async fn delete_framework(pool: &PgPool, id: i32) -> sqlx::Result<bool> {
    let result = sqlx::query("DELETE FROM frameworks WHERE id = $1")
        .bind(id)
        .execute(pool)
        .await?;
    Ok(result.rows_affected() > 0)
}
