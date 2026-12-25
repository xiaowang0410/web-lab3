import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { worker } from '../api/worker.mjs';

const db = new DatabaseSync(':memory:');
db.exec(readFileSync('drizzle/0000_todos.sql','utf8'));
db.exec("INSERT INTO todos (text,completed) VALUES ('旧记录',1)");
db.exec(readFileSync('drizzle/0001_planner.sql','utf8'));
function prepare(sql, params = []) {
  const stmt = db.prepare(sql);
  return {
    bind: (...values) => prepare(sql, values),
    all: () => ({results:stmt.all(...params)}),
    first: () => stmt.get(...params),
    run: () => ({meta:stmt.run(...params)})
  };
}
const app = worker({});
async function call(method,path,body,status=200) {
  const res = await app.fetch(new Request('https://example.invalid/api/'+path,{method,body:JSON.stringify(body)}),{DB:{prepare}});
  assert.equal(res.status,status);
  if (status !== 204) return res.json();
}
const old = await call('GET','todos?filter=completed');
assert.deepEqual(old,[{id:1,text:'旧记录',priority:'中',category:'其他',due:'',completed:true}]);
await call('PUT','todos/1',{completed:false});
const details = {text:'预习',due:'2026-10-01',priority:'高',category:'课程作业'};
const task = await call('POST','todos',details,201);
assert.deepEqual(task,{...details,id:2,completed:false});
const renamed = await call('PUT','todos/2',{text:'预习 React'});
assert.equal(renamed.due,details.due);
assert.equal(renamed.priority,details.priority);
assert.equal((await call('GET','stats?day=2026-10-02')).overdue,1);
assert.equal((await call('PUT','todos/2',{due:''})).due,'');
await call('PUT','todos/2',{priority:'X'},400);
await call('DELETE','todos/2',undefined,204);
await call('PUT','todos/2',{completed:true},404);
assert.equal((await call('GET','todos?filter=active')).length,1);
db.close();
console.log('SQLite 本地模拟通过，含迁移、旧记录、增删改查、统计与非法字段。');
