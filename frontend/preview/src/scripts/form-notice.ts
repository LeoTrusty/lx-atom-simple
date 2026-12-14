const form = document.querySelector<HTMLFormElement>("form[data-no-save]");
const note = document.querySelector<HTMLElement>(".form-note");

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (note) note.hidden = false;
});
