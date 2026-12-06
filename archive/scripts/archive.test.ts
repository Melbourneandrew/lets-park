import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile, readdir } from 'node:fs/promises';
import worker from '../worker.ts';
const call = (p: string, m: string, assets: Parameters<typeof worker.fetch>[1]['ASSETS']) =>
  worker.fetch(new Request('https://archive.example' + p, { method: m }), { ASSETS: assets });
await test('all write methods and API reads are fenced before asset dispatch', async () => {
  let reads = 0;
  const assets = {
    fetch() {
      reads++;
      return Response.json({});
    },
  };
  for (const p of ['/', '/locations/one/', '/api/new-booking', '/api/properties']) {
    for (const method of ['POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']) {
      const r = await call(p, method, assets);
      assert.equal(r.status, 405);
      assert.equal(r.headers.get('Allow'), 'GET, HEAD');
    }
  }
  for (const path of ['/api', '/api/properties', '/API/new-booking'])
    for (const m of ['GET', 'HEAD']) assert.equal((await call(path, m, assets)).status, 410);
  assert.equal(reads, 0);
  const html = await call('/', 'GET', {
    fetch: () => new Response('demo', { headers: { 'content-type': 'text/html; charset=UTF-8' } }),
  });
  assert.match(html.headers.get('Cache-Control') ?? '', /no-transform/);
  const response = await call('/', 'GET', assets);
  assert.equal(reads, 1);
  assert.match(response.headers.get('Content-Security-Policy') ?? '', /connect-src 'none'/);
});
await test('128 complete detail pages are linked and assets have no third-party dependencies', async () => {
  const base = new URL('../dist/', import.meta.url);
  const html = await readFile(new URL('index.html', base), 'utf8');
  const links = [...html.matchAll(/<div class="listing"><a href="(\/locations\/[^"]+)"/g)].map(
    (m) => m[1],
  );
  assert.equal((html.match(/class="image-cropper"/g) || []).length, 118);
  assert.equal((html.match(/class="image-filler"/g) || []).length, 10);
  assert.equal(links.length, 128);
  assert.equal(new Set(links).size, 128);
  for (const link of links) {
    const card = await readFile(new URL(link.slice(1) + 'index.html', base), 'utf8');
    assert.match(card, /Bookings closed/);
    assert.doesNotMatch(card, /<form/i);
  }
  assert.equal(
    (await readdir(new URL('assets/', base))).filter((p) => p.endsWith('.jpg')).length,
    6,
  );
  for (const f of ['index.html', 'assets/search.js', 'assets/style.css'])
    assert.doesNotMatch(
      await readFile(new URL(f, base), 'utf8'),
      /https?:\/\/|fetch\s*\(|XMLHttpRequest|sendBeacon|localStorage|document\.cookie/,
    );
});
