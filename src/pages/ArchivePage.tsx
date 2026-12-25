import { useState } from 'react';
import { useLocalTodos } from '../hooks/useLocalTodos';
import TodoForm from '../components/TodoForm';
import TodoList from '../components/TodoList';

export default function ArchivePage() {
  const { todos, addTodo, toggleTodo, removeTodo } = useLocalTodos([]);
  const [draft, setDraft] = useState('');
  return <main className="app-shell archive">
    <h1>独立任务练习</h1><p className="sub">在这里试试添加、勾选或删除。离开页面后，这份临时清单会清空，不影响我的任务。</p>
    <TodoForm onAdd={addTodo} text={draft} onTextChange={setDraft}/>
    <TodoList todos={todos} onToggle={toggleTodo} onRemove={removeTodo} empty="输入上方的任务名称，开始练习"/>
  </main>;
}
