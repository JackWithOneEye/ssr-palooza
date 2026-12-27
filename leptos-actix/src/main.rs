#[cfg(feature = "ssr")]
#[actix_web::main]
async fn main() -> std::io::Result<()> {
    use actix_web::{web, App, HttpServer};
    use leptos::config::get_configuration;
    use leptos_actix::{generate_route_list, render_app_async, site_pkg_files, LeptosRoutes};
    use leptos_router::Method;
    use leptos_start::app::{shell, App};
    use sqlx::postgres::PgPoolOptions;

    let database_url = std::env::var("DATABASE_URL")
        .unwrap_or_else(|_| "postgres://admin:admin@127.0.0.1:5432/palooza".into());
    let pool = PgPoolOptions::new()
        .max_connections(5)
        .connect_lazy(&database_url)
        .map_err(std::io::Error::other)?;

    let conf = get_configuration(None).map_err(std::io::Error::other)?;
    let addr = conf.leptos_options.site_addr;
    let routes = generate_route_list(App);

    HttpServer::new(move || {
        let leptos_options = &conf.leptos_options;

        App::new()
            .service(site_pkg_files(leptos_options))
            .service(favicon)
            .leptos_routes(routes.to_owned(), {
                let leptos_options = leptos_options.to_owned();
                move || shell(leptos_options.to_owned())
            })
            .default_service(render_app_async(
                {
                    let leptos_options = leptos_options.to_owned();
                    move || shell(leptos_options.to_owned())
                },
                Method::Get,
            ))
            .app_data(web::Data::new(leptos_options.to_owned()))
            .app_data(web::Data::new(pool.clone()))
    })
    .bind(addr)?
    .run()
    .await
}

#[cfg(feature = "ssr")]
#[actix_web::get("favicon.ico")]
async fn favicon(
    leptos_options: actix_web::web::Data<leptos::config::LeptosOptions>,
) -> actix_web::Result<actix_files::NamedFile> {
    let site_root = &leptos_options.site_root;
    Ok(actix_files::NamedFile::open(format!(
        "{site_root}/favicon.ico"
    ))?)
}

#[cfg(not(feature = "ssr"))]
pub fn main() {
    // the client is started by `hydrate` in lib.rs
}
