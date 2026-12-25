import {afterEach, describe, expect, it, vi} from 'vitest';
import {deleteTodo, fetchTodos} from './todos';

const read = () => fetchTodos('all', new AbortController().signal);
afterEach(() => vi.unstubAllGlobals());
describe('Todo API', () => {
  it.each([
    [500, '{"error":"Mock 500"}', 'HTTP'],
    [200, '{"error":"筛选条件无效"}', '业务'],
    [200, '{broken', '数据'],
    [200, '[{"id":1,"text":"缺少字段"}]', '数据'],
    [200, '[{"id":0,"text":"无效","completed":true}]', '数据'],
  ] as const)('rejects %i %s as %s', async (status, body, kind) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(body,{status})));
    await expect(read()).rejects.toMatchObject({kind});
  });
  it('separates offline failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')));
    await expect(read()).rejects.toMatchObject({kind:'网络'});
  });
  it('keeps cancellation separate', async () => {
    const abort = new AbortController();
    abort.abort();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(abort.signal.reason));
    await expect(fetchTodos('active', abort.signal)).rejects.toMatchObject({name:'AbortError'});
  });
  it('handles empty DELETE response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, {status:204})));
    await expect(deleteTodo(7)).resolves.toBeUndefined();
  });
});
