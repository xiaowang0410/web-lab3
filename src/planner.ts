import { useEffect, useState } from 'react';
import { categories, priorities, validDay } from '../api/fields.mjs';
import type { Todo } from './todo';

export { priorities, categories };
export function dayKey(date = new Date()) {
  return [date.getFullYear(), date.getMonth()+1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');
}
export function shift(day: string, count: number) {
  const d = new Date(day + 'T12:00:00');
  d.setDate(d.getDate() + count);
  return dayKey(d);
}
export function useToday() {
  const [day, setDay] = useState(() => dayKey());
  useEffect(() => {
    const update = () => setDay(dayKey());
    const id = setInterval(update, 30000);
    window.addEventListener('focus', update);
    return () => { clearInterval(id); window.removeEventListener('focus', update); };
  }, []);
  return day;
}
export function dateLabel(day: string, today: string) {
  if (!day) return '无截止日期';
  if (day === today) return '今天';
  if (day === shift(today, 1)) return '明天';
  if (day === shift(today, -1)) return '昨天';
  const [y, m, d] = day.split('-');
  return (y === today.slice(0, 4) ? '' : y+'年') + Number(m) + '月' + Number(d) + '日';
}

export function selectTasks(todos: Todo[], params: URLSearchParams, today: string) {
  const q = params.get('q')?.trim().toLowerCase();
  const category = params.get('category') || '';
  const priority = params.get('priority') || '';
  const due = params.get('due') || '';
  const sort = params.get('sort');
  const priorityRank = (task: Todo) => priorities.indexOf(task.priority || '中');
  return todos.filter(task => {
    if (q && !task.text.toLowerCase().includes(q)) return false;
    if (categories.includes(category) && (task.category || '其他') !== category) return false;
    if (priorities.includes(priority) && (task.priority || '中') !== priority) return false;
    if (due === 'overdue') return !task.completed && !!task.due && task.due < today;
    if (due === 'today') return !task.completed && task.due === today;
    if (due === 'week') return !!task.due && task.due >= today && task.due <= shift(today, 6);
    if (due === 'none') return !task.due;
    return !validDay(due) || task.due === due;
  }).sort((a,b) => {
    if (a.completed !== b.completed) return Number(a.completed)-Number(b.completed);
    if (sort === 'priority') return priorityRank(a) - priorityRank(b);
    if (sort === 'date') return (a.due || '~') < (b.due || '~') ? -1 : (a.due || '~') === (b.due || '~') ? 0 : 1;
    if (sort === 'new') return b.id - a.id;
    return 0;
  });
}
