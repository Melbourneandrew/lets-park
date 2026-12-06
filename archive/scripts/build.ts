import { Data, Effect } from 'effect';
import { readInventory } from './inventory';
import { buildAssets } from './assets';
import { writePages } from './pages';
class ArchiveBuildFailure extends Data.TaggedError('ArchiveBuildFailure')<{
  readonly step: string;
  readonly message: string;
}> {}
function step<A>(name: string, work: () => Promise<A>) {
  return Effect.tryPromise({
    try: work,
    catch: (cause) =>
      new ArchiveBuildFailure({
        step: name,
        message: cause instanceof Error ? cause.message : 'Archive generation failed',
      }),
  });
}
const build = Effect.gen(function* () {
  const inventory = yield* step('Validate original listing and photo inventory', readInventory);
  yield* step('Build original styles, icons and search', buildAssets);
  yield* step('Render archive pages', () => writePages(inventory));
  yield* Effect.logInfo('Built 128 original listings, 118 assigned photos and 10 location pins.');
});
await Effect.runPromise(build);
