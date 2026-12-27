use leptos::prelude::*;
use leptos_router::components::A;

#[component]
pub fn Dashboard() -> impl IntoView {
    view! {
        <div class="flex flex-1 items-center justify-center p-4">
            <ul class="list-disc list-inside">
                <li class="border-l-4 border-transparent hover:bg-slate-200 dark:hover:bg-gray-700">
                    <A attr:class="cursor-pointer ml-1" href="/frameworks">
                        "Frameworks"
                    </A>
                </li>
            </ul>
        </div>
    }
}
