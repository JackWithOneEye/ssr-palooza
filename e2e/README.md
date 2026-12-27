# Shared behaviour

All seven frontends implement this contract, and `tests/` checks it against each of them with the same code.

```sh
docker compose up --build -d --wait   # from the repository root
cd e2e && npm ci && npx playwright install chromium
npm test                              # every app
npm test -- --project=nuxt            # one app
```

The tests reset the `frameworks` table. To test one app outside Compose, set `BASE_URL` and `DATABASE_URL` and pick its project.

`.github/workflows/e2e.yml` runs the whole suite on every push.

## Runtime

- The app reads `DATABASE_URL` (default `postgres://admin:admin@127.0.0.1:5432/palooza`) and stores everything in the `frameworks` table that `init_db.sh` creates.
- The container listens on `0.0.0.0:3000`.
- Forms work when the app is opened directly over HTTP and behind an HTTPS proxy that sends `X-Forwarded-Proto` and `X-Forwarded-Host`.

## Styling

- SvelteKit is the baseline. Every page, panel, dialog and menu has the same layout, sizes, spacing, fonts, borders and corners in all apps. `tests/layout.spec.ts` compares them.
- Colours belong to each app's theme and may differ.

## Pages

| Path | Content |
|---|---|
| `/` | Redirects to `/dashboard` |
| `/dashboard` | Link "Frameworks" |
| `/frameworks` | List panel |
| `/frameworks/filter` | List panel and filter panel |
| `/frameworks/new` | List panel and create panel |
| `/frameworks/:id` | List panel and detail panel |
| `/frameworks/:id/edit` | List panel and edit panel |
| anything else | Status 404, the text "Not found" and the link "Dashboard" |

- Every page has the title "LISTS!" and the meta description "just lists", and follows the system's light or dark setting.
- Every page is complete in the server's HTML, can be opened by URL, and works with browser Back and Forward.
- Without JavaScript the list, filter, detail, create and edit still work. The menu and delete need JavaScript.

## Frame

- The button "MENU" opens an element with `role="dialog"` and the name "Menu". It holds the links "Dashboard" and "Frameworks" and the plain text "Movies" and "People". The link of the current section has `aria-current="page"`.
- The menu closes on navigation, on Escape, on a click outside it, and with its "Close menu" button.
- On `/frameworks` pages, `<nav aria-label="Breadcrumbs">` shows Home > Frameworks > the open panel. The last entry is plain text with `aria-current="page"`; the others are links.

## Panels

- Each panel is a `<section>` whose `aria-label` is "Frameworks", "Framework", "Edit Framework", "New Framework", "Filter" or "Not found". Each has a heading. Only the last panel's heading has a coloured bottom border; the others keep a transparent one.

### List

- Sorted by name, ignoring case. The footer says "6 frameworks loaded" ("1 framework loaded").
- Each row has `data-framework-id` and contains a link with the name, 💩 and the description, a link "EDIT" and a button "DELETE".
- The row link opens the detail panel. On the open item (detail or edit) the row link has `aria-current="true"`, a different background, and leads back to `/frameworks`.
- The header has the link "Filter" (shown as "F", and leading back to `/frameworks` while the filter panel is open) and the link "ADD".
- The list is up to date after every create, edit and delete, without a reload.

### Filter

- Fields "Order by" (ID, Name), "Name", "Description" and "💩?" (-, yes, no), with the buttons "SUBMIT" and "RESET".
- SUBMIT stays on the filter panel and puts `orderBy`, `name`, `description` and `isPoop` (`true` or `false`) in the query string. RESET clears it.
- Name and description match any part of the text, ignoring case. `%` and `_` have no special meaning. Empty or unknown values are ignored.
- Links, saves and deletes inside `/frameworks` keep the query string. The menu and the Home breadcrumb drop it.

### Detail

- Shows name, description and a read-only checkbox, with the links "EDIT" and "BACK".

### Create and edit

- Fields "Name", "Description" and "💩?", each tied to its label, with the link "CANCEL" and the button "SAVE". Edit also has "DELETE".
- Both text fields are `required`. The server trims them and rejects blank values; the panel then shows an element with `role="alert"`: "Name and description are required."
- SAVE and DELETE are disabled while a request is running.
- Saving opens the detail panel. CANCEL leads to the detail panel (edit) or the list (create).

### Delete

- DELETE, in a row or in the edit panel, opens a modal `role="dialog"` named "Delete framework?" that shows the item's name and the buttons "Cancel" and "Delete". Escape cancels.
- Deleting the open item leads to `/frameworks`. Deleting another item leaves the open panel as it is.

### Not found

- A missing or malformed ID on the detail or edit path opens the panel "Not found" next to the list, with the text "Framework not found" and the link "BACK". The status is 404 on a direct request.
- An ID is valid when it is a positive whole number that fits a Postgres `integer`, written with digits only.
- Saving an item that was deleted in the meantime opens the same panel.
