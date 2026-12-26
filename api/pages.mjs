import { handleApi } from './router.mjs';
import { mockStore, sampleTasks } from './mock-store.mjs';
import { validDetails } from './fields.mjs';

const key = 'web-lab3:tasks:v1';
let memory;
let temporary = false;

function validState(value) {
  return Number.isSafeInteger(value?.nextId) && value.nextId > 0 &&
    Array.isArray(value.todos) && value.todos.every(t =>
      Number.isSafeInteger(t?.id) && t.id > 0 && t.id < value.nextId &&
      typeof t.text === 'string' && t.text.trim() && t.text.length <= 120 &&
      typeof t.completed === 'boolean' && validDetails(t));
}

function save(state) {
  memory = state;
  if (!temporary) {
    try { localStorage.setItem(key, JSON.stringify(state)); }
    catch { temporary = true; }
  }
}

function load() {
  if (temporary) return memory;
  let raw;
  try { raw = localStorage.getItem(key); }
  catch { temporary = true; }
  if (raw) {
    const parsed = JSON.parse(raw);
    if (!validState(parsed)) throw new Error('Invalid stored data');
    return parsed;
  }
  const state = sampleTasks();
  save(state);
  return state;
}

// The Pages build runs the same routes locally. It never writes to the shared server.
export async function demoRequest(path, init) {
  const req = new Request(new URL(path, location.origin), init);
  const run = async () => {
    if (req.signal.aborted) throw req.signal.reason;
    try {
      const state = load();
      return await handleApi(req, mockStore(state, () => save(state)));
    } catch (err) {
      if (req.signal.aborted) throw err;
      return Response.json({ error: '无法读取此浏览器保存的任务，请在新窗口重试' });
    }
  };
  return navigator.locks ? navigator.locks.request(key, { signal: req.signal }, run) : run();
}
