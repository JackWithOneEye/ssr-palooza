use serde::{Deserialize, Serialize};

#[derive(Clone, Debug, Deserialize, PartialEq, Eq, Hash, Serialize)]
pub struct Framework {
    pub id: i32,
    pub name: String,
    pub description: String,
    pub is_poop: bool,
}

/// The list filter, as read from and written to the query string.
#[derive(Clone, Debug, Default, Deserialize, PartialEq, Eq, Serialize)]
pub struct Filter {
    pub order_by_id: bool,
    pub name: String,
    pub description: String,
    pub is_poop: Option<bool>,
}

impl Filter {
    /// Reads a query string (without the leading `?`), ignoring empty and unknown values.
    pub fn parse(search: &str) -> Self {
        let mut filter = Filter::default();
        for (key, value) in form_urlencoded::parse(search.as_bytes()) {
            match (key.as_ref(), value.as_ref()) {
                ("orderBy", "id") => filter.order_by_id = true,
                ("orderBy", "name") => filter.order_by_id = false,
                ("name", _) => filter.name = value.into_owned(),
                ("description", _) => filter.description = value.into_owned(),
                ("isPoop", "true") => filter.is_poop = Some(true),
                ("isPoop", "false") => filter.is_poop = Some(false),
                _ => {}
            }
        }
        filter
    }

    /// The query string for links, with a leading `?`, or an empty string.
    pub fn to_query(&self) -> String {
        let mut query = form_urlencoded::Serializer::new(String::new());
        if self.order_by_id {
            query.append_pair("orderBy", "id");
        }
        if !self.name.is_empty() {
            query.append_pair("name", &self.name);
        }
        if !self.description.is_empty() {
            query.append_pair("description", &self.description);
        }
        if let Some(is_poop) = self.is_poop {
            query.append_pair("isPoop", if is_poop { "true" } else { "false" });
        }
        let query = query.finish();
        if query.is_empty() {
            query
        } else {
            format!("?{query}")
        }
    }
}

/// An ID is a positive Postgres `integer` written with digits only.
pub fn parse_id(id: &str) -> Option<i32> {
    if id.is_empty() || !id.bytes().all(|b| b.is_ascii_digit()) {
        return None;
    }
    id.parse().ok().filter(|id| *id > 0)
}

#[cfg(feature = "ssr")]
mod queries {
    use super::{Filter, Framework};
    use sqlx::PgPool;

    type Row = (i32, String, String, bool);

    fn framework((id, name, description, is_poop): Row) -> Framework {
        Framework {
            id,
            name,
            description,
            is_poop,
        }
    }

    pub async fn list(pool: &PgPool, filter: &Filter) -> sqlx::Result<Vec<Framework>> {
        let rows: Vec<Row> = sqlx::query_as(
            "SELECT id, name, description, ispoop FROM frameworks
             WHERE ($1 = '' OR strpos(lower(name), lower($1)) > 0)
               AND ($2 = '' OR strpos(lower(description), lower($2)) > 0)
               AND ($3::boolean IS NULL OR ispoop = $3)
             ORDER BY CASE WHEN $4 THEN id END, lower(name), id",
        )
        .bind(&filter.name)
        .bind(&filter.description)
        .bind(filter.is_poop)
        .bind(filter.order_by_id)
        .fetch_all(pool)
        .await?;
        Ok(rows.into_iter().map(framework).collect())
    }

    pub async fn get(pool: &PgPool, id: i32) -> sqlx::Result<Option<Framework>> {
        let row: Option<Row> =
            sqlx::query_as("SELECT id, name, description, ispoop FROM frameworks WHERE id = $1")
                .bind(id)
                .fetch_optional(pool)
                .await?;
        Ok(row.map(framework))
    }

    pub async fn create(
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

    pub async fn update(
        pool: &PgPool,
        id: i32,
        name: &str,
        description: &str,
        is_poop: bool,
    ) -> sqlx::Result<()> {
        sqlx::query("UPDATE frameworks SET name = $2, description = $3, ispoop = $4 WHERE id = $1")
            .bind(id)
            .bind(name)
            .bind(description)
            .bind(is_poop)
            .execute(pool)
            .await?;
        Ok(())
    }

    pub async fn delete(pool: &PgPool, id: i32) -> sqlx::Result<()> {
        sqlx::query("DELETE FROM frameworks WHERE id = $1")
            .bind(id)
            .execute(pool)
            .await?;
        Ok(())
    }
}

#[cfg(feature = "ssr")]
pub use queries::*;
