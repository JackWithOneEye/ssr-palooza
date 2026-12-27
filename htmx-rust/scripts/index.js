import htmx from "htmx.org";

// The server renders every page in full, so Back and Forward fetch it again instead of
// restoring a stale copy, and pages for "not found" and invalid input are swapped like others.
htmx.config.historyCacheSize = 0;
htmx.config.responseHandling = [
  { code: "204", swap: false },
  { code: "[23]..", swap: true },
  { code: "404|422", swap: true },
  { code: "[45]..", swap: false, error: true },
];

document.addEventListener("click", (event) => {
  const opener = event.target.closest("[data-show-modal]");
  if (opener) {
    document.getElementById(opener.dataset.showModal).showModal();
  } else if (event.target instanceof HTMLDialogElement) {
    // A click on the backdrop.
    event.target.close();
  }
});

document.addEventListener("htmx:confirm", (event) => {
  const { elt, issueRequest } = event.detail;
  const name = elt.dataset.confirmName;
  if (name === undefined) {
    return;
  }
  event.preventDefault();
  const dialog = document.getElementById("confirm-delete");
  dialog.querySelector("[data-confirm-name]").textContent = name;
  dialog.returnValue = "";
  dialog.addEventListener(
    "close",
    () => {
      if (dialog.returnValue === "delete") {
        issueRequest(true);
      }
    },
    { once: true },
  );
  dialog.showModal();
});
