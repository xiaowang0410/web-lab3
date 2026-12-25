import { readFileSync, readdirSync, mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { resolve, relative, extname } from 'node:path';
const root = resolve('dist');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };
const assets = {};
for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const path = resolve(entry.parentPath, entry.name);
  if (!types[extname(path)]) continue;
  assets['/' + relative(root, path).replaceAll('\\', '/')] = { body: readFileSync(path, 'utf8'), type: types[extname(path)] };
}
mkdirSync('dist/server', { recursive: true });
mkdirSync('dist/.openai', { recursive: true });
copyFileSync('api/fields.mjs', 'dist/server/fields.mjs');
copyFileSync('api/router.mjs', 'dist/server/router.mjs');
copyFileSync('api/worker.mjs', 'dist/server/worker.mjs');
copyFileSync('.openai/hosting.json', 'dist/.openai/hosting.json');
writeFileSync('dist/server/index.js', 'import {worker} from "./worker.mjs";\nexport default worker(' + JSON.stringify(assets) + ');\n');
