# Let's Park Here archive

The canonical archive is https://lph.melbourneandrew.com. It contains 128 demo
property names from the December 2022 repository. Six sample images were saved
from URLs in the original seed script. File hashes and source URLs are recorded
in `archive/sample-images.json`. The original script assigned photos randomly and
gave properties the same example address and price. The archive preserves the original per-listing photo assignments, the ten original
location-pin placeholders, and the shared demo address. It reuses the Vue client
styles with locally hosted Montserrat. Prices and availability are omitted.
It includes no bookings, user records, credentials or exports of the old MongoDB.

The original frontend and backend remain in their original directories for
reference. The archive build reads the seed script as text. It never executes it.
Do not run the Mongo seed script to build this site; it deletes property records.
All production assets are local to the Worker. Search runs in the browser. Each
archived property has a permanent URL that works without JavaScript. The Worker
allows GET and HEAD, returns 410 on retired API reads and 405 on all writes.
A Content Security Policy prohibits browser connections and form submissions.

## Release

Use Node 22. Run `npm ci` and `npm run check` at the repository root. This verifies strict types, lint, Prettier, all 128 generated pages, and the read-only Worker contract. The Worker uses Effect for asset failures. The archive builder validates data with Effect Schema. The browser search remains a standalone script. To consult the matching upstream source, run `npm run effect:source`.
Run `wrangler deploy --env staging` to publish the separate workers.dev archive.
Verify local search, empty results, clearing, detail navigation, assets, response
headers and the retired API before merging. Deploy the clean verified main
revision with `wrangler deploy --env=""` and repeat checks on the canonical URL.
No database or secret is required. No legacy hostname is configured here.
Roll back via Cloudflare Worker version history. The earlier live backend has no
connection to this deployment.
