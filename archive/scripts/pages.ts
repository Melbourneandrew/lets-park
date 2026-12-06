import { writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { resolve } from './paths';
import type { Place, Inventory } from './inventory';
const esc = (s: string) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
export async function writePages({ places, photos, assignments }: Inventory) {
  const address = '21 Park Lane Cir Toronto, ON 75080';
  const photo = (p: Place) =>
    assignments[p.name]
      ? `<div class="image-cropper"><img class="horizontal center" src="/assets/${photos[assignments[p.name] - 1].file}" alt=""></div>`
      : '<div class="image-filler"><img width="50" height="50" src="/assets/location.svg" alt=""></div>';
  function card(p: Place) {
    const right = p.i % 2 !== 0;
    return `<div class="listing"><a href="${p.url}" class="property ${right ? 'right' : 'left'}"><div class="cover-photo${right ? ' right' : ''}">${photo(p)}</div><div class="property-body${right ? ' right' : ''}"><p class="property-name">${esc(p.name)}</p><p class="property-address">${address}</p></div></a></div>`;
  }
  const page = (title: string, body: string, script = false) =>
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, follow"><title>${esc(title)}</title><link rel="stylesheet" href="/assets/style.css">${script ? '<script defer src="/assets/search.js"></script>' : ''}</head><body><main class="r-view">${body}</main></body></html>`;
  const header = `<header class="header-row"><h1 class="title">Let's Park Here</h1><div class="time-widget"><div class="time-widget-title">Time Remaining</div><div class="time-widget-time">00:00:00</div></div></header>`;
  const details = (name: string) =>
    `<p class="closed">Read-only demo · Bookings closed</p><h2 class="detail-name">${esc(name)}</h2><p>Demo address<br>${address}</p><p>This archived demo cannot take reservations or show current availability.</p>`;
  await writeFile(
    resolve('dist/index.html'),
    page(
      "Let's Park Here",
      `<div class="landing">${header}<div class="location-search"><input class="searchbar" id="query" aria-label="Search Locations" placeholder="Search Locations" autocomplete="off"><noscript>All archived locations are listed below. Bookings are closed.</noscript>${places.map(card).join('')}<p id="empty" hidden>No matching properties.</p><button class="load-more-btn" id="more" type="button" hidden>Load more properties</button><footer>Read-only archive · Bookings closed</footer></div></div><dialog class="modal" id="details" aria-labelledby="selected-name"><div class="x-bar"><button class="x-icon" id="close" type="button" aria-label="Close listing"><img src="/assets/close.svg" alt=""></button></div><div class="property-title"><div class="title-top">Archived parking for</div><h2 class="property-name" id="selected-name"></h2></div><div class="text-field"><div class="input-label">Demo address</div><div class="input readonly-value">${address}</div></div><div class="text-field"><div class="input-label">Availability</div><div class="input readonly-value">Archived demo</div></div><p class="archive-notice">This listing is preserved from the original demo. Reservations and checkout are closed.</p><div class="confirm-row"><div class="subtotal"><div class="subtotal-title">Bookings</div><div class="subtotal-value">Closed</div></div><div class="confirm"><a class="confirm-btn" id="permalink" href="/">View listing</a></div></div></dialog>`,
      true,
    ),
  );
  for (const p of places) {
    const dest = resolve('dist', p.url.slice(1));
    await mkdir(dest, { recursive: true });
    await writeFile(
      path.join(dest, 'index.html'),
      page(
        p.name + " · Let's Park Here",
        `<article class="detail-page"><h1>Let's Park Here</h1>${photo(p)}${details(p.name)}<a href="/">← All properties</a></article>`,
      ),
    );
  }
  await writeFile(
    resolve('dist/404.html'),
    page(
      'Page not found',
      '<article class="detail-page"><h1>Page not found</h1><a href="/">All properties</a></article>',
    ),
  );
}
