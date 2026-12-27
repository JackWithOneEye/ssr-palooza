mod api;
mod panels;

use crate::{
    components::{Card, CardBody, CardFooter, CardHeader},
    database::{parse_id, Filter, Framework},
};
use api::{CreateFramework, DeleteFramework, FrameworkError, UpdateFramework};
use leptos::{html, prelude::*};
use leptos_router::{
    components::{Outlet, ParentRoute, Route},
    hooks::{use_location, use_navigate},
    path, MatchNestedRoutes, SsrMode,
};

/// The state that the list and its panels share.
#[derive(Copy, Clone)]
struct Frameworks {
    create: ServerAction<CreateFramework>,
    update: ServerAction<UpdateFramework>,
    delete: ServerAction<DeleteFramework>,
    /// The query string that links inside `/frameworks` keep.
    query: Memo<String>,
    /// The ID in the path, if it is a valid one.
    open_id: Memo<Option<i32>>,
    /// The open item, `None` when it does not exist.
    open: Resource<Result<Option<Framework>, FrameworkError>>,
    /// The item that the delete dialog asks about.
    deleting: RwSignal<Option<Framework>>,
}

#[component(transparent)]
pub fn FrameworksRoutes() -> impl MatchNestedRoutes + Clone {
    view! {
        <ParentRoute path=path!("/frameworks") view=FrameworksPage ssr=SsrMode::Async>
            <Route path=path!("") view=|| ()/>
            <Route path=path!("filter") view=panels::FilterPanel/>
            <Route path=path!("new") view=panels::NewPanel/>
            <Route path=path!(":id") view=panels::DetailPanel/>
            <Route path=path!(":id/edit") view=panels::EditPanel/>
        </ParentRoute>
    }
    .into_inner()
}

/// The part of the path after `/frameworks`.
#[derive(Clone, Copy, PartialEq)]
enum Panel {
    List,
    Filter,
    New,
    Detail,
    Edit,
}

fn panel_of(pathname: &str) -> (Panel, Option<&str>) {
    let rest = pathname.trim_start_matches("/frameworks").trim_matches('/');
    let mut segments = rest.split('/');
    match (segments.next(), segments.next()) {
        (Some(""), None) => (Panel::List, None),
        (Some("filter"), None) => (Panel::Filter, None),
        (Some("new"), None) => (Panel::New, None),
        (Some(id), None) => (Panel::Detail, Some(id)),
        (Some(id), Some("edit")) => (Panel::Edit, Some(id)),
        _ => (Panel::List, None),
    }
}

#[component]
fn FrameworksPage() -> impl IntoView {
    let location = use_location();
    let create = ServerAction::<CreateFramework>::new();
    let update = ServerAction::<UpdateFramework>::new();
    let delete = ServerAction::<DeleteFramework>::new();

    // Every successful write reloads the list and the open item.
    let saved = RwSignal::new(0usize);
    for value in [create.value(), update.value(), delete.value()] {
        Effect::new(move || {
            if let Some(Ok(_)) = value.get() {
                saved.update(|n| *n += 1);
            }
        });
    }

    let filter = Memo::new(move |_| Filter::parse(&location.search.get()));
    let query = Memo::new(move |_| filter.with(Filter::to_query));
    let open_id = Memo::new(move |_| {
        location
            .pathname
            .with(|pathname| panel_of(pathname).1.and_then(parse_id))
    });
    let list = Resource::new(
        move || (filter.get(), saved.get()),
        |(filter, _)| api::list_frameworks(filter),
    );
    let open = Resource::new(
        move || (open_id.get(), saved.get()),
        |(id, _)| async move {
            match id {
                Some(id) => api::get_framework(id).await,
                None => Ok(None),
            }
        },
    );
    let state = Frameworks {
        create,
        update,
        delete,
        query,
        open_id,
        open,
        deleting: RwSignal::new(None),
    };
    provide_context(state);

    let navigate = use_navigate();
    Effect::new(move || {
        if let Some(Ok(id)) = delete.value().get() {
            if open_id.get_untracked() == Some(id) {
                navigate(
                    &format!("/frameworks{}", query.get_untracked()),
                    Default::default(),
                );
            }
        }
    });

    view! {
        <Breadcrumbs/>
        <div class="flex flex-1 gap-4 overflow-auto p-4">
            <Card label="Frameworks">
                <CardHeader slot:header>
                    <h5 class="panel-header">"Frameworks"</h5>
                    <div class="flex-1 flex justify-end gap-4">
                        <a
                            class="btn-secondary"
                            aria-label="Filter"
                            title="Filter"
                            href=move || {
                                let target = if panel_of(&location.pathname.get()).0 == Panel::Filter {
                                    ""
                                } else {
                                    "/filter"
                                };
                                format!("/frameworks{target}{}", query.get())
                            }
                        >
                            "F"
                        </a>
                        <a class="btn-primary" href=move || format!("/frameworks/new{}", query.get())>
                            "ADD"
                        </a>
                    </div>
                </CardHeader>
                <CardBody slot:body>
                    <div class="flex-1 overflow-auto border-t border-solid border-slate-300 dark:border-slate-50">
                        <Transition fallback=|| view! { <p class="p-4">"Loading..."</p> }>
                            {move || Suspend::new(async move {
                                match list.await {
                                    Ok(frameworks) => view! {
                                        <For
                                            each=move || frameworks.clone()
                                            key=|framework| framework.clone()
                                            children=|framework| view! { <FrameworkListItem framework/> }
                                        />
                                    }
                                    .into_any(),
                                    Err(error) => view! { <p role="alert" class="p-4">{error.to_string()}</p> }
                                        .into_any(),
                                }
                            })}
                        </Transition>
                    </div>
                </CardBody>
                <CardFooter slot:footer>
                    <Transition>
                        {move || Suspend::new(async move {
                            list.await.ok().map(|frameworks| {
                                let count = frameworks.len();
                                let noun = if count == 1 { "framework" } else { "frameworks" };
                                view! { <span>{format!("{count} {noun} loaded")}</span> }
                            })
                        })}
                    </Transition>
                </CardFooter>
            </Card>
            <Outlet/>
        </div>
        <DeleteDialog/>
    }
}

#[component]
fn Breadcrumbs() -> impl IntoView {
    let Frameworks { query, open, .. } = expect_context();
    let location = use_location();
    let current = |label: &'static str| {
        view! { <li><span class="font-bold" aria-current="page">{label}</span></li> }
    };
    view! {
        <nav aria-label="Breadcrumbs" class="flex-none p-4 overflow-auto">
            <ol class="flex gap-4">
                <li class="flex gap-4">
                    <a class="hover:underline" href="/dashboard">"Home"</a>
                    <span aria-hidden="true">">"</span>
                </li>
                {move || {
                    let (panel, id) = location.pathname.with(|pathname| {
                        let (panel, id) = panel_of(pathname);
                        (panel, id.map(parse_id))
                    });
                    let last = move || match (panel, id) {
                        (Panel::List, _) => None,
                        (Panel::Filter, _) => Some(current("Filter").into_any()),
                        (Panel::New, _) => Some(current("New Framework").into_any()),
                        (_, Some(None)) => Some(current("Not found").into_any()),
                        _ => Some(view! {
                            <Transition>
                                {move || Suspend::new(async move {
                                    let found = matches!(open.await, Ok(Some(_)));
                                    match (found, panel) {
                                        (false, _) => current("Not found"),
                                        (true, Panel::Edit) => current("Edit Framework"),
                                        (true, _) => current("Framework"),
                                    }
                                })}
                            </Transition>
                        }.into_any()),
                    };
                    if panel == Panel::List {
                        current("Frameworks").into_any()
                    } else {
                        view! {
                            <li class="flex gap-4">
                                <a class="hover:underline" href=move || format!("/frameworks{}", query.get())>
                                    "Frameworks"
                                </a>
                                <span aria-hidden="true">">"</span>
                            </li>
                            {last()}
                        }
                        .into_any()
                    }
                }}
            </ol>
        </nav>
    }
}

#[component]
fn FrameworkListItem(framework: Framework) -> impl IntoView {
    let Frameworks {
        query,
        open_id,
        deleting,
        delete,
        ..
    } = expect_context();
    let Framework {
        id,
        name,
        description,
        is_poop,
    } = framework.clone();
    let is_open = move || open_id.get() == Some(id);
    let href = move || {
        if is_open() {
            format!("/frameworks{}", query.get())
        } else {
            format!("/frameworks/{id}{}", query.get())
        }
    };

    view! {
        <div data-framework-id=id class="flex items-center gap-2 pr-4 border-solid border-b border-slate-300 dark:border-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-gray-800 has-aria-[current=true]:bg-sky-100 dark:has-aria-[current=true]:bg-gray-700">
            <a
                href=href
                aria-current=move || is_open().then_some("true")
                class="flex flex-1 flex-col p-4"
            >
                <span class="flex gap-1">
                    <span class="font-bold">{name}</span>
                    {is_poop.then_some(view! { <span>"💩"</span> })}
                </span>
                <span class="pt-1 text-xs text-slate-600 dark:text-slate-300">{description}</span>
            </a>
            <a class="btn-primary btn-small" href=move || format!("/frameworks/{id}/edit{}", query.get())>
                "EDIT"
            </a>
            <button
                class="btn-warning btn-small"
                disabled=move || delete.pending().get()
                on:click=move |_| deleting.set(Some(framework.clone()))
            >
                "DELETE"
            </button>
        </div>
    }
}

#[component]
fn DeleteDialog() -> impl IntoView {
    let Frameworks {
        deleting, delete, ..
    } = expect_context();
    let dialog = NodeRef::<html::Dialog>::new();
    Effect::new(move || {
        if let (Some(dialog), true) = (dialog.get(), deleting.with(Option::is_some)) {
            if !dialog.open() {
                _ = dialog.show_modal();
            }
        }
    });
    let close = move || {
        if let Some(dialog) = dialog.get_untracked() {
            dialog.close();
        }
    };

    view! {
        <dialog
            node_ref=dialog
            aria-labelledby="delete-title"
            class="m-auto p-0 bg-transparent text-gray-900 backdrop:bg-black/60 dark:text-white"
            on:close=move |_| deleting.set(None)
            on:click=move |ev| {
                // A click on the backdrop lands on the dialog itself.
                if ev.target() == ev.current_target() {
                    close();
                }
            }
        >
            <div class="flex flex-col p-4 min-h-[250px] min-w-[500px] rounded-lg bg-white dark:bg-gray-900">
                <h2 id="delete-title" class="w-fit mb-2 pb-1 border-b-4 border-sky-500 text-2xl font-bold tracking-tight">
                    "Delete framework?"
                </h2>
                <p class="flex-1 py-4">
                    "Delete " <strong>{move || deleting.with(|f| f.as_ref().map(|f| f.name.clone()))}</strong> "?"
                </p>
                <div class="flex justify-end gap-4">
                    <button
                        class="btn-warning"
                        on:click=move |_| {
                            if let Some(framework) = deleting.get_untracked() {
                                delete.dispatch(DeleteFramework { id: framework.id });
                            }
                            close();
                        }
                    >
                        "Delete"
                    </button>
                    <button class="btn-primary" autofocus on:click=move |_| close()>"Cancel"</button>
                </div>
            </div>
        </dialog>
    }
}
