use std::sync::LazyLock;
use tera::Tera;

pub static TEMPLATES: LazyLock<Tera> = LazyLock::new(|| {
    let mut tera = Tera::new();
    if let Err(e) = tera.load_from_glob("templates/**/*.html") {
        eprintln!("Parsing error(s): {e}");
        std::process::exit(1);
    }
    tera.autoescape_on([".html"]);
    tera
});
