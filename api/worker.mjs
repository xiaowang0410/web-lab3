import { handleApi } from './router.mjs';
const fromRow = row => row && ({ id: row.id, text: row.text, completed: !!row.completed, due: row.due, category: row.category, priority: row.priority });
const repository = db => ({
  async list(filter) {
    const query = filter === 'all' ? db.prepare('SELECT * FROM todos ORDER BY id') :
      db.prepare('SELECT * FROM todos WHERE completed = ? ORDER BY id').bind(filter === 'completed' ? 1 : 0);
    return (await query.all()).results.map(fromRow);
  },
  async create({ text, due, category, priority }) {
    const sql = 'INSERT INTO todos (text, due, category, priority) VALUES (?, ?, ?, ?) RETURNING *';
    return fromRow(await db.prepare(sql).bind(text, due, category, priority).first());
  },
  async update(id, changes) {
    const sql = 'UPDATE todos SET text = COALESCE(?, text), due = COALESCE(?, due), ' +
      'category = COALESCE(?, category), priority = COALESCE(?, priority), ' +
      'completed = COALESCE(?, completed) WHERE id = ? RETURNING *';
    const { text, due, category, priority, completed } = changes;
    return fromRow(await db.prepare(sql).bind(text ?? null, due ?? null, category ?? null,
      priority ?? null, completed === undefined ? null : Number(completed), id).first());
  },
  async remove(id) { return (await db.prepare('DELETE FROM todos WHERE id = ?').bind(id).run()).meta.changes > 0; },
});
export function worker(assets) {
  return { async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (path.startsWith('/api/')) {
      try { return await handleApi(req, repository(env.DB)); }
      catch { return Response.json({ error: '服务异常' }, { status: 500 }); }
    }
    const entry = assets[path] || (!path.startsWith('/assets/') && assets['/index.html']);
    return entry ? new Response(entry.body, { headers: { 'Content-Type': entry.type } }) : new Response('Not found', { status: 404 });
  } };
}
