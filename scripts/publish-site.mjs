// Copies the production build (dist/) to the repository root so GitHub Pages
// ("Deploy from a branch: main /(root)") serves the built app instead of the source.
import { cpSync, existsSync, readdirSync, rmSync } from 'node:fs';

if (!existsSync('dist/index.html')) throw new Error('Run `npm run build` first.');
// Remove previously published hashed bundles so stale files do not accumulate.
if (existsSync('assets')) {
  for (const f of readdirSync('assets')) if (/^index-.*\.(js|css)$/.test(f)) rmSync(`assets/${f}`);
}
cpSync('dist', '.', { recursive: true, force: true });
cpSync('dist/index.html', 'index.html');
console.log('Published dist/ to repository root.');
