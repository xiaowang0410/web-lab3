import { memo } from 'react';
import { CalendarDays, Check, Flag, Pencil, Trash2 } from 'lucide-react';
import type { Todo } from '../todo';
import { categories, priorities, dateLabel } from '../planner';
import { useTheme } from '../ThemeContext';

export interface TodoItemProps {
  todo: Todo;
  onToggle: (id: number) => void;
  onRemove: (id: number) => void;
  onEdit?: (task: Todo) => void;
  pending?: boolean;
  today?: string;
}

function TodoItem({ todo, onToggle, onRemove, pending, onEdit, today }: TodoItemProps) {
  const { theme } = useTheme();
  const tag = todo.category || '其他';
  const priority = todo.priority || '中';
  const due = todo.due || '';
  const overdue = !todo.completed && due && today && due < today;
  const label = todo.completed ? '恢复' : '完成';
  if (import.meta.env.VITE_RENDER_LOG === '1') console.log('[render] TodoItem', todo.id);
  return <li className={'todo-item'+(todo.completed ? ' completed' : '')} data-theme-consumer="item" data-theme={theme} data-testid={'todo-'+todo.id}>
    <button type="button" className="checkbox" disabled={pending} aria-label={label+'「'+todo.text+'」'} aria-pressed={todo.completed}
      title={label} onClick={() => onToggle(todo.id)}>{todo.completed && <Check size={14} strokeWidth={3.2}/>}</button>
    {onEdit ? <button disabled={pending} className="todo-text" onClick={()=>onEdit(todo)}>{todo.text}</button>
      : <span className="todo-text">{todo.text}</span>}
    {today && <>
      <span className={'category c'+categories.indexOf(tag)}>{tag}</span>
      <span className={'deadline'+(overdue?' late':due===today && !todo.completed?' now':'')}>
        {due && <CalendarDays size={15}/>}{overdue && '逾期 · '}{dateLabel(due, today)}</span>
      <span className={'priority p'+priorities.indexOf(priority)}><Flag size={15} fill="currentColor"/>{priority}</span>
    </>}
    <span className="actions">
      {onEdit && <button type="button" aria-label="编辑" title="编辑" className="icon" disabled={pending} onClick={()=>onEdit(todo)}><Pencil/></button>}
      <button type="button" aria-label="删除" title="删除" className="icon danger" disabled={pending} onClick={()=>onRemove(todo.id)}><Trash2/></button>
    </span>
  </li>;
}
export default memo(TodoItem);
