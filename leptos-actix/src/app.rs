use crate::{dashboard::Dashboard, frameworks::FrameworksRoutes};
use leptos::{html, prelude::*};
use leptos_meta::{provide_meta_context, Meta, MetaTags, Stylesheet, Title};
use leptos_router::{
    components::{Redirect, Route, Router, Routes, A},
    hooks::use_location,
    path,
};

pub fn shell(options: LeptosOptions) -> impl IntoView {
    view! {
        <!DOCTYPE html>
        <html lang="en">
            <head>
                <meta charset="utf-8"/>
                <meta name="viewport" content="width=device-width, initial-scale=1"/>
                <AutoReload options=options.clone()/>
                <HydrationScripts options/>
                <MetaTags/>
            </head>
            <body>
                <App/>
            </body>
        </html>
    }
}

#[component]
pub fn App() -> impl IntoView {
    provide_meta_context();

    view! {
        // id=leptos means cargo-leptos will hot-reload this stylesheet
        <Stylesheet id="leptos" href="/pkg/leptos_start.css"/>
        <Title text="LISTS!"/>
        <Meta name="description" content="just lists"/>

        <Router>
            <div class="h-screen flex flex-col">
                <nav class="flex items-center px-1 py-2 bg-slate-100 dark:bg-gray-900 shadow-sm">
                    <div class="basis-1/3">
                        <Menu/>
                    </div>
                    <div class="flex basis-1/3 justify-center">
                        <a class="text-2xl font-bold tracking-tight mx-2" href="/">
                            "LISTS!"
                        </a>
                    </div>
                </nav>
                <main class="flex flex-1 flex-col overflow-hidden">
                    <Routes fallback=NotFound>
                        <Route path=path!("") view=|| view! { <Redirect path="/dashboard"/> }/>
                        <Route path=path!("/dashboard") view=Dashboard/>
                        <FrameworksRoutes/>
                    </Routes>
                </main>
            </div>
        </Router>
    }
}

#[component]
fn Menu() -> impl IntoView {
    let dialog = NodeRef::<html::Dialog>::new();
    let close = move || {
        if let Some(dialog) = dialog.get_untracked() {
            dialog.close();
        }
    };
    let pathname = use_location().pathname;
    Effect::new(move || {
        pathname.track();
        close();
    });

    view! {
        <button
            class="rounded-sm px-2 py-2 hover:bg-slate-200 dark:hover:bg-gray-800"
            on:click=move |_| {
                if let Some(dialog) = dialog.get_untracked() {
                    _ = dialog.show_modal();
                }
            }
        >
            "MENU"
        </button>
        <dialog
            node_ref=dialog
            aria-labelledby="menu-title"
            class="menu m-0 h-full max-h-none w-64 bg-white p-0 text-gray-900 shadow-lg backdrop:bg-black/60 dark:bg-gray-900 dark:text-white"
            on:click=move |ev| {
                // A click on the backdrop lands on the dialog itself.
                if ev.target() == ev.current_target() {
                    close();
                }
            }
        >
            <div class="flex h-full flex-col overflow-y-auto p-4">
                <div class="flex items-center pt-2 pb-4 pl-1">
                    <button
                        class="flex items-center justify-center p-2 mr-4 h-8 w-8 hover:bg-slate-200 dark:hover:bg-gray-700"
                        aria-label="Close menu"
                        on:click=move |_| close()
                    >
                        <span class="font-mono" aria-hidden="true">"x"</span>
                    </button>
                    <span id="menu-title">"Menu"</span>
                </div>
                <ul class="flex-1">
                    <li class="menu-item"><A href="/dashboard" attr:class="block ml-1">"Dashboard"</A></li>
                    <li class="menu-item"><A href="/frameworks" attr:class="block ml-1">"Frameworks"</A></li>
                    <li class="menu-item"><span class="block ml-1">"Movies"</span></li>
                    <li class="menu-item"><span class="block ml-1">"People"</span></li>
                </ul>
            </div>
        </dialog>
    }
}

#[component]
fn NotFound() -> impl IntoView {
    #[cfg(feature = "ssr")]
    expect_context::<leptos_actix::ResponseOptions>()
        .set_status(actix_web::http::StatusCode::NOT_FOUND);

    view! {
        <div class="flex flex-1 flex-col items-center justify-center gap-4 p-4">
            <h1 class="text-2xl font-bold tracking-tight">"Not found"</h1>
            <a class="btn-secondary" href="/dashboard">"Dashboard"</a>
        </div>
    }
}
