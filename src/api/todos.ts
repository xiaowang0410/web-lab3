import { validDetails } from '../../api/fields.mjs';
import type { Todo, Details } from '../todo';
import { demoRequest } from '../../api/pages.mjs';
const API = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(public kind: '网络' | 'HTTP' | '业务' | '数据', message: string) {
    super(`${kind}错误：${message}`);
    this.name = 'ApiError';
  }
}
export function isTodo(value: unknown): value is Todo {
  if (typeof value !== 'object' || value === null) return false;
  const todo = value as Record<string, unknown>;
  return Number.isSafeInteger(todo.id) && Number(todo.id) > 0 &&
    typeof todo.text === 'string' && todo.text.trim().length > 0 &&
    todo.text.length <= 120 && typeof todo.completed === 'boolean' && validDetails(todo);
}
async function request(path: string, init: RequestInit = {}): Promise<unknown> {
  const timer = !init.method || init.method === 'GET' ? AbortSignal.timeout(8000) : undefined;
  const signal = timer && init.signal ? AbortSignal.any([init.signal, timer]) : timer ?? init.signal;
  let response: Response;
  try {
    const send = import.meta.env.MODE === 'pages' ? demoRequest : fetch;
    response = await send(`${API}${path}`, { ...init, signal });
  } catch (err) {
    if (init.signal?.aborted) throw err;
    if (timer?.aborted) throw new ApiError('网络', '读取超时，请重试');
    throw new ApiError('网络', '无法连接服务器，请检查网络后重试');
  }
  if (!response.ok) throw new ApiError('HTTP', `${response.status} ${response.statusText}`);
  if (response.status === 204) return null;
  let data: unknown;
  try {
    data = await response.json();
  } catch (err) {
    if (init.signal?.aborted) throw err;
    if (timer?.aborted) throw new ApiError('网络', '读取超时，请重试');
    throw new ApiError('数据', '返回内容不是有效 JSON');
  }
  if (typeof data === 'object' && data !== null && 'error' in data) {
    throw new ApiError('业务', String(data.error));
  }
  return data;
}

export type Filter = 'all' | 'active' | 'completed';
export async function fetchTodos(filter: Filter, signal: AbortSignal): Promise<Todo[]> {
  const data = await request(`/todos?filter=${filter}`, { signal });
  if (!Array.isArray(data) || !data.every(isTodo)) {
    throw new ApiError('数据', '任务列表结构不正确');
  }
  return data;
}
async function writeTodo(path: string, method: 'POST' | 'PUT', body: object): Promise<Todo> {
  const data = await request(path, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!isTodo(data)) throw new ApiError('数据', '任务返回结构不正确');
  return data;
}
export const createTodo = (details: Details) => writeTodo('/todos', 'POST', details);
export const updateTodo = (id: number, fields: Details | { completed: boolean }) => writeTodo(`/todos/${id}`, 'PUT', fields);
export async function deleteTodo(id: number) { await request(`/todos/${id}`, { method: 'DELETE' }); }

export interface Stats { total: number; active: number; completed: number; today: number; overdue: number }
export async function fetchStats(signal: AbortSignal, day: string): Promise<Stats> {
  const data = await request(`/stats?day=${day}`, { signal });
  if (typeof data === 'object' && data !== null && 'total' in data && 'active' in data && 'completed' in data &&
    typeof data.total === 'number' && typeof data.active === 'number' && typeof data.completed === 'number' &&
    'today' in data && 'overdue' in data && typeof data.today === 'number' && typeof data.overdue === 'number' &&
    data.today + data.overdue <= data.active && [data.total, data.active, data.completed, data.today, data.overdue].every(n => Number.isSafeInteger(n) && n >= 0) && data.total === data.active + data.completed) {
    return { total: data.total, active: data.active, completed: data.completed, today: data.today, overdue: data.overdue };
  }
  throw new ApiError('数据', '统计数据结构不正确');
}
