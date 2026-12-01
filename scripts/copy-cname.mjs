/*
 * Copies the repository CNAME file into dist/ after the static build so GitHub Pages
 * preserves the custom domain rollcall.dawidolko.pl.
 */
import { copyFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const source = resolve('CNAME');
const target = resolve('dist/CNAME');

if (!existsSync(source)) {
  throw new Error('CNAME file is missing at repository root.');
}

copyFileSync(source, target);
console.log('Copied CNAME to dist/CNAME');
