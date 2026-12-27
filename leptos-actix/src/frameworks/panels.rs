use super::{api::FrameworkError, Frameworks};
use crate::{
    components::{Card, CardBody, CardFooter, CardHeader},
    database::{Filter, Framework},
};
use leptos::{html, prelude::*};
use leptos_router::{components::Form, hooks::use_location};

const FIELD: &str = "p-1 outline-hidden border-solid border rounded-md border-black dark:border-white bg-white dark:bg-slate-800 dark:hover:bg-slate-700 dark:focus:bg-slate-700";

#[component]
pub fn FilterPanel() -> impl IntoView {
    let location = use_location();
    let filter = Memo::new(move |_| Filter::parse(&location.search.get()));
    let fields = NodeRef::<html::Div>::new();
    // After a navigation the fields' default values follow the URL; reset() shows them.
    Effect::watch(
        move || filter.track(),
        move |_, _, _| {
            use leptos::wasm_bindgen::JsCast;
            let form = fields
                .get_untracked()
                .and_then(|fields| fields.query_selector("form").ok().flatten())
                .and_then(|form| form.dyn_into::<leptos::web_sys::HtmlFormElement>().ok());
            if let Some(form) = form {
                form.reset();
            }
        },
        false,
    );

    view! {
        <Card label="Filter">
            <CardHeader slot:header>
                <h5 class="panel-header">"Filter"</h5>
            </CardHeader>
            <CardBody slot:body>
                <div node_ref=fields class="contents">
                {move || {
                    let filter = filter.get();
                    view! {
                        <Form action="/frameworks/filter" attr:class="flex flex-col h-full">
                            <div class="flex flex-col flex-1 gap-6 px-4 overflow-auto">
                                <div class="flex flex-col gap-2">
                                    <label for="filter-order-by" class="font-semibold">"Order by"</label>
                                    <select id="filter-order-by" name="orderBy" class=FIELD>
                                        <option value="id" selected=filter.order_by_id>"ID"</option>
                                        <option value="name" selected=!filter.order_by_id>"Name"</option>
                                    </select>
                                </div>
                                <div class="flex flex-col gap-2">
                                    <label for="filter-name" class="font-semibold">"Name"</label>
                                    <input id="filter-name" name="name" type="text" autocomplete="off" class=FIELD value=filter.name/>
                                </div>
                                <div class="flex flex-col gap-2">
                                    <label for="filter-description" class="font-semibold">"Description"</label>
                                    <input id="filter-description" name="description" type="text" autocomplete="off" class=FIELD value=filter.description/>
                                </div>
                                <div class="flex flex-col gap-2">
                                    <label for="filter-is-poop" class="font-semibold">"💩?"</label>
                                    <select id="filter-is-poop" name="isPoop" class=FIELD>
                                        <option value="" selected=filter.is_poop.is_none()>"-"</option>
                                        <option value="true" selected=filter.is_poop == Some(true)>"yes"</option>
                                        <option value="false" selected=filter.is_poop == Some(false)>"no"</option>
                                    </select>
                                </div>
                            </div>
                            <div class="flex justify-end gap-4 p-4">
                                <button type="submit" form="filter-reset" class="btn-secondary">"RESET"</button>
                                <button type="submit" class="btn-primary">"SUBMIT"</button>
                            </div>
                        </Form>
                    }
                }}
                </div>
                <Form action="/frameworks/filter" attr:id="filter-reset" attr:hidden=true>
                    ""
                </Form>
            </CardBody>
        </Card>
    }
}

#[component]
pub fn NewPanel() -> impl IntoView {
    let Frameworks { create, query, .. } = expect_context();
    let pending = create.pending();
    view! {
        <Card label="New Framework">
            <CardHeader slot:header>
                <h5 class="panel-header">"New Framework"</h5>
            </CardHeader>
            <CardBody slot:body>
                <ActionForm action=create attr:class="flex flex-col h-full">
                    <FrameworkFields framework=None error=create.value()/>
                    <div class="flex justify-end gap-4 p-4">
                        <a class="btn-secondary" href=move || format!("/frameworks{}", query.get())>"CANCEL"</a>
                        <button type="submit" class="btn-primary" disabled=move || pending.get()>"SAVE"</button>
                    </div>
                </ActionForm>
            </CardBody>
        </Card>
    }
}

/// Reads the open item and shows `found` with it, or the not-found panel.
fn with_open<V: IntoView + 'static>(
    found: impl Fn(Framework) -> V + Send + Sync + Copy + 'static,
) -> impl IntoView {
    let Frameworks { open, .. } = expect_context();
    view! {
        <Transition>
            {move || Suspend::new(async move {
                match open.await {
                    Ok(Some(framework)) => found(framework).into_any(),
                    Ok(None) => NotFoundPanel().into_any(),
                    Err(error) => view! {
                        <Card label="Error">
                            <CardBody slot:body>
                                <p role="alert" class="p-4">{error.to_string()}</p>
                            </CardBody>
                        </Card>
                    }
                    .into_any(),
                }
            })}
        </Transition>
    }
}

#[component]
pub fn DetailPanel() -> impl IntoView {
    let Frameworks { query, .. } = expect_context();
    with_open(move |framework| {
        let Framework {
            id,
            name,
            description,
            is_poop,
        } = framework;
        let heading = name.clone();
        view! {
            <Card label="Framework">
                <CardHeader slot:header>
                    <h5 class="panel-header">{heading}</h5>
                    <div class="flex-1 flex justify-end">
                        <a class="btn-primary" href=move || format!("/frameworks/{id}/edit{}", query.get())>"EDIT"</a>
                    </div>
                </CardHeader>
                <CardBody slot:body>
                    <div class="flex flex-col flex-1 gap-6 px-4 overflow-auto">
                        <div class="flex flex-col gap-2">
                            <div class="font-semibold">"Name"</div>
                            <div class="p-1 border-solid border rounded-md border-black dark:border-white">{name}</div>
                        </div>
                        <div class="flex flex-col gap-2">
                            <div class="font-semibold">"Description"</div>
                            <div class="p-1 h-26 overflow-auto whitespace-pre-line border-solid border rounded-md border-black dark:border-white">
                                {description}
                            </div>
                        </div>
                        <div class="flex flex-row items-center gap-4 text-xl">
                            <input id="detail-is-poop" class="w-8 h-8" type="checkbox" checked=is_poop disabled/>
                            <label for="detail-is-poop" class="font-semibold">"💩?"</label>
                        </div>
                    </div>
                </CardBody>
                <CardFooter slot:footer>
                    <div class="flex justify-end">
                        <a class="btn-secondary" href=move || format!("/frameworks{}", query.get())>"BACK"</a>
                    </div>
                </CardFooter>
            </Card>
        }
    })
}

#[component]
pub fn EditPanel() -> impl IntoView {
    let Frameworks {
        update,
        delete,
        query,
        deleting,
        ..
    } = expect_context();
    let busy = move || update.pending().get() || delete.pending().get();
    with_open(move |framework| {
        let id = framework.id;
        let name = framework.name.clone();
        view! {
            <Card label="Edit Framework">
                <CardHeader slot:header>
                    <h5 class="panel-header">{name}</h5>
                </CardHeader>
                <CardBody slot:body>
                    <ActionForm action=update attr:class="flex flex-col h-full">
                        <input type="hidden" name="id" value=id/>
                        <FrameworkFields framework=Some(framework.clone()) error=update.value()/>
                        <div class="flex justify-end gap-4 p-4">
                            <button
                                type="button"
                                class="btn-warning mr-auto"
                                disabled=busy
                                on:click=move |_| deleting.set(Some(framework.clone()))
                            >
                                "DELETE"
                            </button>
                            <a class="btn-secondary" href=move || format!("/frameworks/{id}{}", query.get())>"CANCEL"</a>
                            <button type="submit" class="btn-primary" disabled=busy>"SAVE"</button>
                        </div>
                    </ActionForm>
                </CardBody>
            </Card>
        }
    })
}

#[component]
fn FrameworkFields(
    framework: Option<Framework>,
    #[prop(into)] error: Signal<Option<Result<i32, FrameworkError>>>,
) -> impl IntoView {
    let location = use_location();
    let (name, description, is_poop) = framework
        .map(|f| (f.name, f.description, f.is_poop))
        .unwrap_or_default();
    view! {
        <input type="hidden" name="search" value=move || location.search.get()/>
        <div class="flex flex-col flex-1 gap-6 px-4 overflow-auto">
            <div class="flex flex-col gap-2">
                <label for="framework-name" class="font-semibold">"Name"</label>
                <input id="framework-name" class=FIELD name="name" type="text" autocomplete="off" required value=name/>
            </div>
            <div class="flex flex-col gap-2">
                <label for="framework-description" class="font-semibold">"Description"</label>
                <textarea id="framework-description" name="description" class=format!("resize-none {FIELD}") required rows="4">
                    {description}
                </textarea>
            </div>
            <div class="flex flex-row items-center gap-4 text-xl">
                <input id="framework-is-poop" name="is_poop" class="w-8 h-8 cursor-pointer" type="checkbox" checked=is_poop/>
                <label for="framework-is-poop" class="font-semibold">"💩?"</label>
            </div>
            {move || error.with(|value| match value {
                Some(Err(error)) => Some(view! {
                    <p role="alert" class="text-red-700 dark:text-red-400">
                        {error.to_string()}
                    </p>
                }),
                _ => None,
            })}
        </div>
    }
}

#[component]
pub fn NotFoundPanel() -> impl IntoView {
    let Frameworks { query, .. } = expect_context();
    #[cfg(feature = "ssr")]
    expect_context::<leptos_actix::ResponseOptions>()
        .set_status(actix_web::http::StatusCode::NOT_FOUND);
    view! {
        <Card label="Not found">
            <CardHeader slot:header>
                <h5 class="panel-header">"Not found"</h5>
            </CardHeader>
            <CardBody slot:body>
                <p class="px-4">"Framework not found"</p>
            </CardBody>
            <CardFooter slot:footer>
                <div class="flex justify-end">
                    <a class="btn-secondary" href=move || format!("/frameworks{}", query.get())>"BACK"</a>
                </div>
            </CardFooter>
        </Card>
    }
}
