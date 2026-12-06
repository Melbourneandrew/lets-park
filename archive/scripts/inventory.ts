import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { Schema } from 'effect';
import { resolve } from './paths';
const photoSchema = Schema.Array(Schema.Struct({ file: Schema.String, sha256: Schema.String }));
const decodePhotos = Schema.decodeUnknownSync(Schema.fromJsonString(photoSchema));
const decodeAssignments = Schema.decodeUnknownSync(
  Schema.fromJsonString(Schema.Record(Schema.String, Schema.Int)),
);
const decodeNames = Schema.decodeUnknownSync(Schema.fromJsonString(Schema.Array(Schema.String)));
export type Place = { name: string; i: number; url: string };
export async function readInventory() {
  const seed = await readFile(resolve('../backend/admin/InsertProperties.js'), 'utf8');
  const match = seed.match(/function setProperties\(\)\s*\{\s*return (\[[\s\S]*?\]);/);
  if (!match) throw Error('Cannot read source listing names');
  const names = decodeNames(match[1].replace(/,\s*\]/, ']'));
  if (names.length !== 128 || new Set(names).size !== 128)
    throw Error('Source listing inventory changed; review before publishing');
  const places = names.map((name, i) => ({
    name,
    i,
    url:
      '/locations/' +
      name
        .normalize('NFKD')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') +
      '/',
  }));
  if (new Set(places.map((p) => p.url)).size !== names.length) throw Error('Slug collision');
  const photos = decodePhotos(await readFile(resolve('sample-images.json'), 'utf8'));
  for (const { file, sha256 } of photos)
    if (
      createHash('sha256')
        .update(await readFile(resolve('assets', file)))
        .digest('hex') !== sha256
    )
      throw Error('Image checksum differs');
  const assignments = decodeAssignments(await readFile(resolve('listing-images.json'), 'utf8'));
  if (
    Object.keys(assignments).length !== 128 ||
    places.some(
      (p) =>
        !Number.isInteger(assignments[p.name]) ||
        assignments[p.name] < 0 ||
        assignments[p.name] > 6,
    ) ||
    Object.values(assignments).filter((x) => x === 0).length !== 10
  )
    throw Error('Invalid listing photograph inventory');
  return { places, photos, assignments };
}
export type Inventory = Awaited<ReturnType<typeof readInventory>>;
