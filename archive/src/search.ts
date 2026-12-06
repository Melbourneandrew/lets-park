function element<T extends HTMLElement>(selector: string, constructor: { new (): T }): T {
  const value = document.querySelector(selector);
  if (!(value instanceof constructor)) throw new Error('Missing archive element: ' + selector);
  return value;
}
const rows = [...document.querySelectorAll<HTMLElement>('.listing')];
const query = element('#query', HTMLInputElement),
  more = element('#more', HTMLButtonElement),
  dialog = element('#details', HTMLDialogElement);
let limit = 10;
function show() {
  let n = 0;
  for (const row of rows) {
    const link = row.firstElementChild;
    if (!link) continue;
    const match = (link.querySelector('.property-name')?.textContent ?? '')
      .toLowerCase()
      .includes(query.value.trim().toLowerCase());
    row.hidden = !match || n >= limit;
    if (!match) continue;
    const right = n++ % 2 === 1;
    link.classList.toggle('left', !right);
    for (const el of [link, ...link.children]) el.classList.toggle('right', right);
  }
  more.hidden = n <= limit;
  element('#empty', HTMLElement).hidden = n !== 0;
}
query.addEventListener('input', () => {
  limit = 10;
  show();
});
more.addEventListener('click', () => {
  limit += 10;
  show();
});
element('.location-search', HTMLElement).addEventListener('click', (e) => {
  const link =
    e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a.property') : null;
  if (
    !link ||
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.altKey ||
    typeof dialog.showModal !== 'function'
  )
    return;
  e.preventDefault();
  element('#selected-name', HTMLElement).textContent =
    link.querySelector('.property-name')?.textContent ?? '';
  element('#permalink', HTMLAnchorElement).href = link.href;
  dialog.showModal();
});
element('#close', HTMLButtonElement).addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});
show();
