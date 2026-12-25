import { useState, useCallback } from 'react';
import { addTodo as add, toggleTodo as toggle, removeTodo as remove, type Todo } from '../todo';

export function useLocalTodos(initial: Todo[] | (() => Todo[]) = []) {
  const [todos, setTodos] = useState<Todo[]>(initial);
  const addTodo = useCallback((text: string) => setTodos((prev) => add(prev, text)), []);
  const toggleTodo = useCallback((id: number) => setTodos((prev) => toggle(prev, id)), []);
  const removeTodo = useCallback((id: number) => setTodos((prev) => remove(prev, id)), []);
  return { todos, addTodo, toggleTodo, removeTodo };
}

