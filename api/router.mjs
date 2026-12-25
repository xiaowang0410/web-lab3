import { parseTask, validDay } from './fields.mjs';
const json = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
export async function handleApi(req, db) {
  const url = new URL(req.url);
  const { pathname } = url;
  if (req.method === 'GET' && pathname === '/api/stats') {
    const data = await db.list('all');
    const completed = data.filter(todo => todo.completed).length;
    const result = { total: data.length, completed, active: data.length - completed };
    const day = url.searchParams.get('day');
    if (day !== null) {
      if (!validDay(day)) return json({ error: '日期无效' }, 400);
      result.today = data.filter(t => !t.completed && t.due === day).length;
      result.overdue = data.filter(t => !t.completed && t.due && t.due < day).length;
    }
    return json(result);
  }
  if (pathname === '/api/todos') {
    if (req.method === 'GET') {
      const filter = url.searchParams.get('filter') || 'all';
      if (!['all', 'active', 'completed'].includes(filter)) return json({ error: '筛选条件无效' }, 400);
      return json(await db.list(filter));
    }
    if (req.method === 'POST') {
      const body = await req.json().catch(() => null);
      const task = parseTask(body, true);
      if (!task) return json({ error: '任务内容、分类、日期或优先级无效' }, 400);
      return json(await db.create(task), 201);
    }
  }
  const match = /^\/api\/todos\/(\d+)$/.exec(pathname);
  if (match && req.method === 'PUT') {
    const body = await req.json().catch(() => null);
    const changes = parseTask(body, false);
    if (!changes) return json({ error: '修改内容无效' }, 400);
    const todo = await db.update(Number(match[1]), changes);
    return todo ? json(todo) : json({ error: '任务不存在' }, 404);
  }
  if (match && req.method === 'DELETE') {
    return await db.remove(Number(match[1])) ? new Response(null, { status: 204 }) : json({ error: '任务不存在' }, 404);
  }
  return json({ error: '接口不存在' }, 404);
}
