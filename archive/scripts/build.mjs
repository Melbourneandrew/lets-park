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
const badge='<span class="badge">Read-only archive</span>';
function page(title,main,js=false){
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><meta name="description" content="Explore the archived 2022 Let's Park Here demo directory. Reservations are closed."><meta name="robots" content="noindex, follow"><link rel="icon" href="/assets/mark.svg"><link rel="stylesheet" href="/assets/style.css">${js?'<script defer src="/assets/search.js"></script>':''}</head><body><a class="skip" href="#main">Skip to content</a><header><a class="wordmark" href="/"><img width="37" height="37" src="/assets/mark.svg" alt="">Let's Park Here</a>${badge}</header><main id="main">${main}</main><footer><strong>Let's Park Here</strong><span>2022 demo archive · Reservations closed</span></footer></body></html>`;
}
const card=p=>`<li class="place"><a href="${p.url}"><span class="pin" aria-hidden="true"></span><span>${esc(p.name)}</span><span aria-hidden="true" class="arrow">↗</span></a></li>`;
const hero=`<section class="hero"><div><p class="eyebrow">DECEMBER 2022 <span>/</span> PROJECT ARCHIVE</p><h1>Let's Park Here</h1><p class="intro">Explore the property directory from the original parking demo. Reservations are closed.</p><a class="action" href="#directory">Browse the directory <span aria-hidden="true">↓</span></a></div><div class="cover"><img src="/assets/sample-1.jpg" alt="Sample photograph from the original parking demo"><span>Original demo photography</span></div></section>`;
const directory=`<section id="directory"><div class="section-head"><div><p class="eyebrow">THE COLLECTION</p><h2>Property directory</h2></div><span class="count" id="count" aria-live="polite">128 listings</span></div><div id="search-tools" hidden><label for="query">Search by property name</label><div class="search"><span aria-hidden="true">⌕</span><input id="query" type="search" placeholder="Try Arlington or Park" autocomplete="off"><button id="clear" type="button">Clear</button></div></div><p id="empty" hidden>No matching listings. Try another property name.</p><ul id="places">${places.map(card).join('')}</ul></section>`;
const gallery=`<section class="gallery"><p class="eyebrow">FROM THE ORIGINAL DEMO</p><h2>Sample photographs</h2><p>The demo assigned these photographs randomly. They do not identify individual properties.</p><div>${photos.map(({file},i)=>`<img loading="lazy" src="/assets/${file}" alt="Original demo sample ${i+1} of ${photos.length}">`).join('')}</div></section>`;
await writeFile(resolve('dist/index.html'),page("Let's Park Here · Demo archive",hero+directory+gallery,true));
for(const p of places){
 const dest=resolve('dist',p.url.slice(1));await mkdir(dest,{recursive:true});
 const body=`<article class="detail"><a class="back" href="/#directory">← Property directory</a><p class="eyebrow">ARCHIVED DEMO LISTING <span>/</span> ${String(p.i+1).padStart(3,'0')}</p><h1>${esc(p.name)}</h1><p class="intro">This property name appeared in the December 2022 demo.</p><dl><div><dt>Collection</dt><dd>Let's Park Here demo</dd></div><div><dt>Booking status</dt><dd>Closed</dd></div></dl><p>The original demo used the same example address and price across properties. This archive does not show current addresses, prices, or availability.</p></article>`;
 await writeFile(path.join(dest,'index.html'),page(p.name+" · Let's Park Here archive",body));
}
await writeFile(resolve('dist/404.html'),page('Page not found · Let\'s Park Here','<section class="detail"><h1>Page not found</h1><a href="/">Return to the directory</a></section>'));
console.log(`Built ${places.length} listings and verified ${photos.length} original demo images.`);
