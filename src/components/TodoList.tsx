import { ListChecks } from 'lucide-react';
import type { Todo } from '../todo';
import TodoItem, { type TodoItemProps } from './TodoItem';
interface TodoListProps extends Omit<TodoItemProps,'todo'|'pending'> {
  todos: Todo[];
  pendingIds?: number[];
  empty?: string;
}
export default function TodoList({todos, pendingIds = [], empty, ...props}: TodoListProps) {
  if (todos.length === 0) return <div className="todo-empty"><ListChecks/>{empty || '暂无任务'}</div>;
  return <div className={'sheet'+(!props.today?' simple':'')}>
    {props.today && <div className="table-head"><span>任务名称</span><span>分类</span><span>截止日期</span><span>优先级</span><span>操作</span></div>}
    <ul className="todo-list">{todos.map(todo =>
      <TodoItem key={todo.id} todo={todo} {...props} pending={pendingIds.includes(todo.id)}/>)}</ul>
  </div>;
}
