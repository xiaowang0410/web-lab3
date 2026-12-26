import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';

// Give direct visits and reloads the same entry point as in-app navigation.
const root = 'dist/pages';
for (const route of ['todos', 'archive']) {
  mkdirSync(root + '/' + route, { recursive: true });
  copyFileSync(root + '/index.html', root + '/' + route + '/index.html');
}
copyFileSync(root + '/index.html', root + '/404.html');
writeFileSync(root + '/.nojekyll', '');
