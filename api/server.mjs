import { createServer } from 'node:http';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { handleApi } from './router.mjs';
import { mockStore, sampleTasks } from './mock-store.mjs';

const stateFile = resolve(process.env.TODO_DATA_FILE || '.mock-data.json');
if (!existsSync(stateFile)) writeFileSync(stateFile, JSON.stringify(sampleTasks()), { flag: 'wx' });
const state = JSON.parse(readFileSync(stateFile, 'utf8'));
const save = () => writeFileSync(stateFile, JSON.stringify(state));
const db = mockStore(state, save);
const dist = resolve('dist');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname.startsWith('/api/')) {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const request = new Request(url, { method: req.method, headers: req.headers,
        ...(['GET', 'HEAD'].includes(req.method) ? {} : { body: Buffer.concat(chunks) }) });
      const result = await handleApi(request, db);
      res.writeHead(result.status, Object.fromEntries(result.headers));
      res.end(Buffer.from(await result.arrayBuffer()));
      console.log(req.method, url.pathname + url.search, result.status);
      return;
    }
    const path = resolve(dist, '.' + decodeURIComponent(url.pathname));
    const file = path.startsWith(dist + sep) && existsSync(path) && extname(path) ? path : resolve(dist, 'index.html');
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
    res.end(readFileSync(file));
  } catch (err) {
    console.error(err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: '服务异常' }));
  }
});
server.listen(Number(process.env.PORT || 4175), '127.0.0.1', () => console.log('Mock API + SPA: http://127.0.0.1:' + server.address().port));


export {server};
