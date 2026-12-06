import { Data, Effect } from 'effect';
import { archiveHeaders } from './src/headers';
type Assets = { fetch(request: Request): Promise<Response> | Response };
class AssetFailure extends Data.TaggedError('AssetFailure') {}
const serve = Effect.fn('Archive.serve')(function* (request: Request, assets: Assets) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Read-only archive', { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  if (/^\/api(?:\/|$)/i.test(new URL(request.url).pathname)) {
    return new Response(
      request.method === 'HEAD' ? null : 'The live parking API has been retired.',
      { status: 410 },
    );
  }
  return yield* Effect.tryPromise({
    try: async () => assets.fetch(request),
    catch: () => new AssetFailure(),
  });
});
function withHeaders(response: Response) {
  const out = new Response(response.body, response);
  if (out.headers.get('content-type')?.startsWith('text/html'))
    out.headers.set('Cache-Control', 'public, max-age=0, must-revalidate, no-transform');
  for (const [key, value] of Object.entries(archiveHeaders)) out.headers.set(key, value);
  return out;
}
export default {
  fetch(request: Request, env: { ASSETS: Assets }) {
    return Effect.runPromise(
      serve(request, env.ASSETS).pipe(
        Effect.catchTag('AssetFailure', () =>
          Effect.succeed(new Response('Archive unavailable', { status: 503 })),
        ),
        Effect.map(withHeaders),
      ),
    );
  },
};
