import { createServer } from 'node:http';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { handleApi } from './router.mjs';

const stateFile = resolve(process.env.TODO_DATA_FILE || '.mock-data.json');
function relativeDay(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return [d.getFullYear(), d.getMonth()+1, d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
}
const initial = { nextId: 7, todos: [
  { id: 1, text: '完成 Web 编程实验三', completed: false, category: '课程作业', due: relativeDay(0), priority: '高' },
  { id: 2, text: '整理接口测试记录', completed: false, category: '课程作业', due: relativeDay(-1), priority: '中' },
  { id: 3, text: '复习 React Hook 和组件通信', completed: false, category: '复习备考', due: relativeDay(1), priority: '高' },
  { id: 4, text: '去图书馆还书', completed: false, category: '个人安排', due: relativeDay(3), priority: '低' },
  { id: 5, text: '整理操作系统期末复习提纲', completed: true, category: '复习备考', due: relativeDay(-1), priority: '中' },
  { id: 6, text: '预约羽毛球场', completed: true, category: '个人安排', due: relativeDay(0), priority: '低' },
] };
if (!existsSync(stateFile)) writeFileSync(stateFile, JSON.stringify(initial), { flag: 'wx' });
const state = JSON.parse(readFileSync(stateFile, 'utf8'));
const save = () => writeFileSync(stateFile, JSON.stringify(state));
const db = {
  list: filter => state.todos.filter(todo => filter === 'all' || todo.completed === (filter === 'completed')),
  create(fields) {
    const todo = { id: state.nextId++, ...fields, completed: false };
    state.todos.push(todo); save(); return todo;
  },
  update(id, changes) {
    const todo = state.todos.find(todo => todo.id === id);
    if (todo) { Object.assign(todo, changes); save(); }
    return todo;
  },
  remove(id) {
    const index = state.todos.findIndex(todo => todo.id === id);
    if (index < 0) return false;
    state.todos.splice(index, 1); save(); return true;
  },
};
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
