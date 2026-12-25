export interface Todo {
  id: number;
  text: string;
  completed: boolean;
  category?: string;
  priority?: string;
  due?: string;
}
export type Details = Required<Pick<Todo, 'text' | 'category' | 'priority' | 'due'>>;

export function addTodo(todos: Todo[], text: unknown): Todo[] {
  if (typeof text !== 'string') return todos;
  const trimmed = text.trim();
  if (trimmed.length === 0 || trimmed.length > 120) return todos;
  const nextId = todos.reduce((max, todo) => Math.max(max, todo.id), 0) + 1;
  return [...todos, { id: nextId, text: trimmed, completed: false }];
}

export function toggleTodo(todos: Todo[], id: number): Todo[] {
  if (!Number.isSafeInteger(id)) return todos;
  return todos.map((todo) => (todo.id === id ? { ...todo, completed: !todo.completed } : todo));
}

export function removeTodo(todos: Todo[], id: number): Todo[] {
  if (!Number.isSafeInteger(id)) return todos;
  return todos.filter((todo) => todo.id !== id);
}
