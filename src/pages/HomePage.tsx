import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Plus, Flag, CalendarDays, Check, CalendarCheck } from 'lucide-react';
import { useTodos } from '../hooks/useTodos';
import { useStats } from '../hooks/useStats';
import { categories, priorities, shift, useToday } from '../planner';
import Overview from '../components/Overview';

export default function HomePage() {
  const today = useToday();
  const [date, setDate] = useState('');
  const selected = date || today;
  const first = shift(selected, -((new Date(selected+'T12:00:00').getDay()+6)%7));
  const week = ['一','二','三','四','五','六','日'].map((label,i)=>({label,key:shift(first,i)}));
  const [revision, setRevision] = useState(0);
  const tasks = useTodos('all', ()=>setRevision(n=>n+1));
  const stats = useStats(revision,today);
  const daily = tasks.todos.filter(t=>t.due===selected).sort((a,b)=>Number(a.completed)-Number(b.completed));
  return <main className="app-shell">
    <header className="app-header">
      <div><h1>学习概览</h1><p className="sub"><CalendarDays size={16}/>本周安排与任务进度</p></div>
      <Link className="primary" to={'/todos?new=1&due='+selected}><Plus size={20}/>新建任务</Link>
    </header>
    <Overview stats={stats}/>
    <section className="calendar">
      <header><h2>{selected.slice(0,4)}年{Number(selected.slice(5,7))}月</h2>
        <div><button className="icon" aria-label="上一周" onClick={()=>setDate(shift(selected,-7))}><ChevronLeft/></button>
          <button className="today" onClick={()=>setDate('')}>今天</button>
          <button className="icon" aria-label="下一周" onClick={()=>setDate(shift(selected,7))}><ChevronRight/></button></div>
      </header>
      <div className="days">{week.map(({key,label})=>{
        const count = tasks.todos.filter(t=>t.due===key && !t.completed).length;
        return <button key={key} aria-label={key+'，'+count+'项未完成'} aria-pressed={key===selected} onClick={()=>setDate(key)}>
          <span>{key===today?'今天':'周'+label}</span>
          <b>{Number(key.slice(8))}</b><small>{count? count+' 项':'—'}</small></button>;
      })}</div>
    </section>
    <header className="day-heading"><h2>{selected===today?'今天':Number(selected.slice(5,7))+'月'+Number(selected.slice(8))+'日'}的安排</h2>
      <Link className="text-link" to={'/todos?due='+selected}>查看清单<ArrowRight size={16}/></Link></header>
    {tasks.mutationError && <p className="request-error" role="alert">{tasks.mutationError}</p>}
    {tasks.loading?<p role="status" className="request-status">正在加载任务…</p>:tasks.error?
      <div className="request-error" role="alert">{tasks.error}<button onClick={tasks.retry}>重试任务</button></div>:
      daily.length ? <ul className="sheet day-list">{daily.map(t=><li className={t.completed?'completed':''} key={t.id}>
        <button className="checkbox" disabled={tasks.pendingIds.includes(t.id)} aria-label={(t.completed?'恢复':'完成')+t.text}
          aria-pressed={t.completed} onClick={()=>tasks.toggleTodo(t.id)}>{t.completed && <Check size={14} strokeWidth={3}/>}</button>
        <Link className="todo-text" to={'/todos?due='+selected}>{t.text}</Link>
        <span className={'category c'+categories.indexOf(t.category || '其他')}>{t.category || '其他'}</span>
        <span className={'priority p'+priorities.indexOf(t.priority || '中')}><Flag size={15} fill="currentColor"/>{t.priority || '中'}</span>
      </li>)}</ul>:<div className="todo-empty"><CalendarCheck/>这天还没有安排
        <Link className="text-link" to={'/todos?new=1&due='+selected}>添加任务</Link></div>}
  </main>;
}
