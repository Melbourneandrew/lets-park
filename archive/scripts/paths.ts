import { fileURLToPath } from 'node:url';
import path from 'node:path';
const base = fileURLToPath(new URL('../', import.meta.url));
export const resolve = (...s: string[]) => path.join(base, ...s);
