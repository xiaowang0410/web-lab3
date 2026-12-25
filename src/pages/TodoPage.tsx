import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowDownWideNarrow, CalendarDays, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { useTodos } from '../hooks/useTodos';
import { useStats } from '../hooks/useStats';
import type { Filter } from '../api/todos';
import { validDay } from '../../api/fields.mjs';
import { categories, priorities, selectTasks, useToday } from '../planner';
import TaskDialog, { type Action } from '../components/TaskDialog';
import TodoList from '../components/TodoList';
import Overview from '../components/Overview';

const tabs = [['all','全部'],['active','未完成'],['completed','已完成']];
export default function TodoPage() {
  const today = useToday();
  const [params, setParams] = useSearchParams();
  const raw = params.get('filter');
  const filter: Filter = raw === 'active' || raw === 'completed' ? raw : 'all';
  const tag = params.get('category') || '';
  const category = categories.includes(tag) ? tag : '';
  const priority = params.get('priority') || '';
  const due = params.get('due') || '';
  const q = params.get('q') || '';
  const [revision, setRevision] = useState(0);
  const tasks = useTodos(filter, () => setRevision(n => n + 1));
  const stats = useStats(revision, today);
  const [action, setAction] = useState<Action | null>(()=>params.get('new')==='1'?{kind:'new'}:null);
  const [showFilters, setFilters] = useState(false);
  const filtered = selectTasks(tasks.todos, params, today);
  const limited = !!(category || q || priority || due || filter !== 'all');
  function update(values: Record<string,string>, replace = false) {
    const next = new URLSearchParams(params);
    next.delete('new');
    for (const [key, value] of Object.entries(values)) {
      if (!value || value === 'all') next.delete(key);
      else next.set(key, value);
    }
    setParams(next, {replace});
  }
  function open(next: Action) { tasks.clearError(); setAction(next); }
  function close(saved = false) { setAction(null); tasks.clearError(); if (!saved && params.has('new')) update({},true); }
  const changeStatus = (value: string) => update({ filter: value, ...(value === 'completed' && ['today','overdue'].includes(due) ? { due:'' } : {}) });
  return <main className="app-shell">
    <header className="app-header"><div><h1>{category || '我的任务'}</h1>
      <p className="sub"><CalendarDays size={16}/>{new Date(today+'T12:00:00').toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric',weekday:'long'})}</p>
    </div><button className="primary" onClick={()=>open({kind:'new'})}><Plus size={20}/>新建任务</button></header>
    <Overview stats={stats}/>
    <div className="toolbar">
      <div className="tabs" role="group" aria-label="完成状态">{tabs.map(([key,label])=>
        <button key={key} aria-pressed={filter===key} onClick={()=>changeStatus(key)}>{label}</button>)}</div>
      <div className="tools">
        <label className="search"><Search size={17}/><input aria-label="搜索任务" value={q} type="search" placeholder="搜索任务" onChange={e=>update({q:e.target.value},true)}/></label>
        <button className="tool" aria-expanded={showFilters || !!due || !!priority} onClick={()=>{
          if (showFilters || due || priority) { setFilters(false); update({due:'',priority:''}); }
          else setFilters(true);
        }}><SlidersHorizontal size={16}/>筛选</button>
        <label className="tool sort"><ArrowDownWideNarrow size={17}/><select aria-label="排序" value={params.get('sort') || ''} onChange={e=>update({sort:e.target.value})}>
          <option value="">默认排序</option><option value="date">截止日期</option><option value="priority">优先级</option><option value="new">最新添加</option>
        </select></label>
      </div>
    </div>
    {(showFilters || due || priority) && <div className="filters">
      <select aria-label="按截止日期筛选" value={due} onChange={e=>update({due:e.target.value, ...(['today','overdue'].includes(e.target.value)?{filter:'active'}:{})})}>
        <option value="">全部日期</option><option value="today">今日到期</option><option value="overdue">已逾期</option>
        <option value="week">近七天（含今天）</option><option value="none">无截止日期</option>
        {validDay(due) && <option value={due}>{due}</option>}
      </select>
      <select aria-label="按优先级筛选" value={priority} onChange={e=>update({priority:e.target.value})}>
        <option value="">全部优先级</option>{priorities.map(v=><option key={v} value={v}>{v}优先级</option>)}
      </select>
      <button className="text-link" onClick={()=>{setParams({});setFilters(false);}}>清除筛选<X size={15}/></button>
    </div>}
    {!action && tasks.mutationError && <p className="request-error" role="alert">{tasks.mutationError}</p>}
    {tasks.loading ? <p className="request-status" role="status">正在加载任务…</p> : tasks.error
      ? <div className="request-error" role="alert">任务加载失败，{tasks.error} <button onClick={tasks.retry}>重试任务</button></div>
      : <><TodoList todos={filtered} today={today} onToggle={tasks.toggleTodo} pendingIds={tasks.pendingIds}
          onEdit={task=>open({kind:'edit',task})} onRemove={id=>open({kind:'delete',task:tasks.todos.find(t=>t.id===id)!})}
          empty={limited?'没有符合条件的任务':'清单还是空的，点击「新建任务」开始安排'}/>
        <footer className="result-count"><span>共 {filtered.length} 项任务</span>
          {limited && <button className="text-link" onClick={()=>{setParams({});setFilters(false);}}>查看全部任务</button>}</footer></>}
    {action && <TaskDialog action={action} today={today} close={close} error={tasks.mutationError}
      defaults={{text:'', category:category || categories[0], priority:priorities.includes(priority)?priority:'中', due:validDay(due)? due : due==='today'?today:''}}
      busy={action.kind==='new'?tasks.submitting:tasks.pendingIds.includes(action.task.id)}
      save={async details=>{
        if (action.kind==='delete') return tasks.removeTodo(action.task.id);
        const saved = await (action.kind==='new'?tasks.addTodo(details):tasks.editTodo(action.task.id,details));
        if (saved && (limited || action.kind==='new')) {
          const target = new URLSearchParams();
          if (category === details.category) target.set('category', category);
          if (validDay(due) && due === details.due) target.set('due', due);
          if (action.kind==='new') target.set('sort','new');
          setParams(target,{replace:true});
        }
        return saved;
      }}/>}
  </main>;
}
