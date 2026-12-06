import {readFile,writeFile,rm,mkdir,cp} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const base=fileURLToPath(new URL('../',import.meta.url));
const resolve=(...s)=>path.join(base,...s);
const seed=await readFile(resolve('../backend/admin/InsertProperties.js'),'utf8');
const match=seed.match(/function setProperties\(\)\s*\{\s*return (\[[\s\S]*?\]);/);
if(!match) throw Error('Cannot read source listing names');
const names=JSON.parse(match[1].replace(/,\s*\]/,']'));
if(names.length!==128||new Set(names).size!==128) throw Error('Source listing inventory changed; review before publishing');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const places=names.map((name,i)=>({name,i,url:'/locations/'+name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'/'}));
if(new Set(places.map(p=>p.url)).size!==names.length)throw Error('Slug collision');
const photos=JSON.parse(await readFile(resolve('sample-images.json'),'utf8'));
await rm(resolve('dist'),{recursive:true,force:true});await mkdir(resolve('dist'),{recursive:true});
await cp(resolve('assets'),resolve('dist/assets'),{recursive:true});
for(const {file,sha256} of photos)if(createHash('sha256').update(await readFile(resolve('assets',file))).digest('hex')!==sha256)throw Error('Image checksum differs');
const assignments=JSON.parse(await readFile(resolve('listing-images.json'),'utf8'));
if(Object.keys(assignments).length!==128||places.some(p=>!Number.isInteger(assignments[p.name])||assignments[p.name]<0||assignments[p.name]>6)||Object.values(assignments).filter(x=>x===0).length!==10)throw Error('Invalid listing photograph inventory');
const vue=async component=>readFile(resolve('../park-client/src',component+'.vue'),'utf8');
const sourceStyles=await Promise.all(['App','views/LandingView','components/Property'].map(async c=>(await vue(c)).match(/<style(?: scoped)?>([\s\S]*?)<\/style>/)[1].replace(/@import[^\n]+/g,'')));
// Keep only original modal rules used by the read-only detail view, scoped as in Vue.
const modalSource=(await vue('components/BookingModal')).split('<style scoped>')[1].split('</style>')[0];
const modalSelectors=['.modal','.x-bar','.x-icon','.property-title','.title-top','.property-name','.input-label','.text-field','.input','.confirm-row','.confirm','.confirm-btn','.subtotal','.subtotal-title','.subtotal-value'];
const modalCss=Array.from(modalSource.matchAll(/^([.][\w-]+) \{([^}]+)\}/gm)).filter(([,selector])=>modalSelectors.includes(selector)).map(([,selector,declarations])=>(selector==='.modal'?'dialog.modal[open]':'dialog '+selector)+'{'+declarations+'}').join('\n');
const xIcon=(await vue('components/icons/XIcon')).match(/<svg[\s\S]*?<\/svg>/)[0].replace(':width="props.size"','width="20"').replace(':height="props.size"','height="20"').replace(':fill="props.color"','fill="#f93232"');
await writeFile(resolve('dist/assets/close.svg'),xIcon);
const css=await readFile(resolve('assets/style.css'),'utf8');
await writeFile(resolve('dist/assets/style.css'),[...sourceStyles,modalCss,css].join('\n'));
const pin=(await vue('components/icons/LocationIcon')).match(/<svg[\s\S]*?<\/svg>/)[0].replace(':width="props.size"','width="50"').replace(':height="props.size"','height="50"').replace(':fill="props.color"','fill="#f93232"');
await writeFile(resolve('dist/assets/location.svg'),pin);
const address='21 Park Lane Cir Toronto, ON 75080';
const photo=p=>assignments[p.name]?`<div class="image-cropper"><img class="horizontal center" src="/assets/${photos[assignments[p.name]-1].file}" alt=""></div>`:'<div class="image-filler"><img width="50" height="50" src="/assets/location.svg" alt=""></div>';
function card(p){
 const right=p.i%2!==0;
 return `<div class="listing"><a href="${p.url}" class="property ${right?'right':'left'}"><div class="cover-photo${right?' right':''}">${photo(p)}</div><div class="property-body${right?' right':''}"><p class="property-name">${esc(p.name)}</p><p class="property-address">${address}</p></div></a></div>`;
}
const page=(title,body,script=false)=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, follow"><title>${esc(title)}</title><link rel="stylesheet" href="/assets/style.css">${script?'<script defer src="/assets/search.js"></script>':''}</head><body><main class="r-view">${body}</main></body></html>`;
const header=`<header class="header-row"><h1 class="title">Let's Park Here</h1><div class="time-widget"><div class="time-widget-title">Time Remaining</div><div class="time-widget-time">00:00:00</div></div></header>`;
const details=name=>`<p class="closed">Read-only demo · Bookings closed</p><h2 class="detail-name">${esc(name)}</h2><p>Demo address<br>${address}</p><p>This archived demo cannot take reservations or show current availability.</p>`;
await writeFile(resolve('dist/index.html'),page("Let's Park Here",`<div class="landing">${header}<div class="location-search"><input class="searchbar" id="query" aria-label="Search Locations" placeholder="Search Locations" autocomplete="off"><noscript>All archived locations are listed below. Bookings are closed.</noscript>${places.map(card).join('')}<p id="empty" hidden>No matching properties.</p><button class="load-more-btn" id="more" type="button" hidden>Load more properties</button><footer>Read-only archive · Bookings closed</footer></div></div><dialog class="modal" id="details" aria-labelledby="selected-name"><div class="x-bar"><button class="x-icon" id="close" type="button" aria-label="Close listing"><img src="/assets/close.svg" alt=""></button></div><div class="property-title"><div class="title-top">Archived parking for</div><h2 class="property-name" id="selected-name"></h2></div><div class="text-field"><div class="input-label">Demo address</div><div class="input readonly-value">${address}</div></div><div class="text-field"><div class="input-label">Availability</div><div class="input readonly-value">Archived demo</div></div><p class="archive-notice">This listing is preserved from the original demo. Reservations and checkout are closed.</p><div class="confirm-row"><div class="subtotal"><div class="subtotal-title">Bookings</div><div class="subtotal-value">Closed</div></div><div class="confirm"><a class="confirm-btn" id="permalink" href="/">View listing</a></div></div></dialog>`,true));
for(const p of places){
 const dest=resolve('dist',p.url.slice(1));await mkdir(dest,{recursive:true});
 await writeFile(path.join(dest,'index.html'),page(p.name+" · Let's Park Here",`<article class="detail-page"><h1>Let's Park Here</h1>${photo(p)}${details(p.name)}<a href="/">← All properties</a></article>`));
}
await writeFile(resolve('dist/404.html'),page('Page not found','<article class="detail-page"><h1>Page not found</h1><a href="/">All properties</a></article>'));
console.log('Built 128 original listings, 118 assigned photos and 10 location pins.');
