import { readFile, writeFile, rm, mkdir, cp } from 'node:fs/promises';
import { transform } from 'esbuild';
import { resolve } from './paths';
export async function buildAssets() {
  await rm(resolve('dist'), { recursive: true, force: true });
  await mkdir(resolve('dist'), { recursive: true });
  await cp(resolve('assets'), resolve('dist/assets'), { recursive: true });
  const search = await transform(await readFile(resolve('src/search.ts'), 'utf8'), {
    loader: 'ts',
    target: 'es2020',
    format: 'iife',
  });
  await writeFile(resolve('dist/assets/search.js'), search.code);
  const vue = async (component: string) =>
    readFile(resolve('../park-client/src', component + '.vue'), 'utf8');
  function capture(source: string, pattern: RegExp, group: number) {
    const value = source.match(pattern)?.[group];
    if (value === undefined) throw new Error('Missing expected element in archived Vue source');
    return value;
  }
  const sourceStyles = await Promise.all(
    ['App', 'views/LandingView', 'components/Property'].map(async (c) =>
      capture(await vue(c), /<style(?: scoped)?>([\s\S]*?)<\/style>/, 1).replace(
        /@import[^\n]+/g,
        '',
      ),
    ),
  );
  // Keep only original modal rules used by the read-only detail view, scoped as in Vue.
  const modalSource = (await vue('components/BookingModal'))
    .split('<style scoped>')[1]
    .split('</style>')[0];
  const modalSelectors = [
    '.modal',
    '.x-bar',
    '.x-icon',
    '.property-title',
    '.title-top',
    '.property-name',
    '.input-label',
    '.text-field',
    '.input',
    '.confirm-row',
    '.confirm',
    '.confirm-btn',
    '.subtotal',
    '.subtotal-title',
    '.subtotal-value',
  ];
  const modalCss = Array.from(modalSource.matchAll(/^([.][\w-]+) \{([^}]+)\}/gm))
    .filter(([, selector]) => modalSelectors.includes(selector))
    .map(
      ([, selector, declarations]) =>
        (selector === '.modal' ? 'dialog.modal[open]' : 'dialog ' + selector) +
        '{' +
        declarations +
        '}',
    )
    .join('\n');
  const xIcon = capture(await vue('components/icons/XIcon'), /<svg[\s\S]*?<\/svg>/, 0)
    .replace(':width="props.size"', 'width="20"')
    .replace(':height="props.size"', 'height="20"')
    .replace(':fill="props.color"', 'fill="#f93232"');
  await writeFile(resolve('dist/assets/close.svg'), xIcon);
  const css = await readFile(resolve('assets/style.css'), 'utf8');
  await writeFile(resolve('dist/assets/style.css'), [...sourceStyles, modalCss, css].join('\n'));
  const pin = capture(await vue('components/icons/LocationIcon'), /<svg[\s\S]*?<\/svg>/, 0)
    .replace(':width="props.size"', 'width="50"')
    .replace(':height="props.size"', 'height="50"')
    .replace(':fill="props.color"', 'fill="#f93232"');
  await writeFile(resolve('dist/assets/location.svg'), pin);
}
