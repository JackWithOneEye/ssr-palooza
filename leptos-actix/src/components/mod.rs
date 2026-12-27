use leptos::prelude::*;

#[slot]
pub struct CardHeader {
    children: Children,
}

#[slot]
pub struct CardBody {
    children: Children,
}

#[slot]
pub struct CardFooter {
    children: Children,
}

#[component]
pub fn Card(
    label: &'static str,
    #[prop(optional)] header: Option<CardHeader>,
    body: CardBody,
    #[prop(optional)] footer: Option<CardFooter>,
) -> impl IntoView {
    let header_slot = header
        .map(|h| view! {  <header class="flex items-center gap-4 p-4">{(h.children)()}</header> });

    let footer_slot = footer.map(|f| view! {  <footer class="p-4">{(f.children)()}</footer> });

    view! {
        <section aria-label=label class="w-full bg-white border border-gray-200 rounded-lg shadow-sm dark:bg-gray-900 dark:border-gray-700 max-w-(--breakpoint-md) flex-1 flex flex-col">
            {header_slot}
            <div class="flex flex-col flex-auto overflow-auto">{(body.children)()}</div>
            {footer_slot}
        </section>
    }
}
