import { useEffect, useRef, useState } from 'react';
import { createTodo, deleteTodo, fetchTodos, updateTodo, type Filter } from '../api/todos';
import type { Todo, Details } from '../todo';

export function useTodos(filter: Filter, onChanged: () => void) {
  const [result, setResult] = useState<{ filter: Filter; data: Todo[]; error: string; loading: boolean }>({
    filter, data: [], error: '', loading: true,
  });
  const [revision, setRevision] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [pendingIds, setPendingIds] = useState<number[]>([]);
  const [mutationError, setMutationError] = useState('');
  const submitLock = useRef(false);
  const itemLocks = useRef(new Set<number>());
  const currentRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    currentRequest.current = controller;
    setResult({ filter, data: [], error: '', loading: true });
    fetchTodos(filter, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) setResult({ filter, data, error: '', loading: true });
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) {
          const error = err instanceof Error ? err.message : '请求失败';
          setResult({ filter, data: [], error, loading: true });
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setResult(prev => ({ ...prev, loading: false }));
      });
    return () => controller.abort();
  }, [filter, revision]);

  function retry() {
    currentRequest.current?.abort();
    setResult(prev => ({ ...prev, loading: true, error: '' }));
    setRevision(n => n + 1);
  }
  function refresh() { retry(); onChanged(); }

  async function addTodo(details: Details) {
    const { text } = details;
    if (!text.trim() || text.trim().length > 120 || submitLock.current) return false;
    submitLock.current = true;
    setSubmitting(true);
    setMutationError('');
    try {
      await createTodo({ ...details, text: text.trim() });
      refresh();
      return true;
    } catch (err: unknown) {
      setMutationError(err instanceof Error ? err.message : '添加失败');
      return false;
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  }

  async function changeItem(id: number, change: () => Promise<unknown>) {
    if (itemLocks.current.has(id)) return false;
    itemLocks.current.add(id);
    setPendingIds([...itemLocks.current]);
    setMutationError('');
    try { await change(); refresh(); return true; }
    catch (err: unknown) { setMutationError(err instanceof Error ? err.message : '操作失败'); return false; }
    finally { itemLocks.current.delete(id); setPendingIds([...itemLocks.current]); }
  }

  const toggleTodo = (id: number) => {
    const todo = result.data.find(item => item.id === id);
    if (todo) void changeItem(id, () => updateTodo(id, { completed: !todo.completed }));
  };
  const editTodo = (id: number, fields: Details) => changeItem(id, () => updateTodo(id, fields));
  const removeTodo = (id: number) => changeItem(id, () => deleteTodo(id));
  const current = result.filter === filter;
  return { todos: current ? result.data : [], loading: !current || result.loading,
    error: current ? result.error : '', submitting, mutationError, pendingIds, addTodo, editTodo, clearError: () => setMutationError(''), toggleTodo, removeTodo, retry };
}
