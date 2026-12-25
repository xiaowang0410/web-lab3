import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CalendarDays, Flag, X } from 'lucide-react';
import { categories, priorities, shift } from '../planner';
import type { Todo, Details } from '../todo';

export type Action = { kind: 'new' } | { kind: 'edit' | 'delete'; task: Todo };
interface Props {
  action: Action;
  defaults: Details;
  today: string;
  busy: boolean;
  error: string;
  close: (saved?: boolean) => void;
  save: (details: Details) => Promise<boolean>;
}
export default function TaskDialog({action, defaults, today, busy, error, close, save}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const deleting = action.kind === 'delete';
  const isNew = action.kind === 'new';
  const [text, setText] = useState(isNew ? '' : action.task.text);
  const [category, setCategory] = useState(isNew ? defaults.category : action.task.category || '其他');
  const [priority, setPriority] = useState(isNew ? defaults.priority : action.task.priority || '中');
  const [due, setDue] = useState(isNew ? defaults.due : action.task.due || '');
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    dialog.querySelector('input')?.focus();
    return () => dialog.close();
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!busy && text.trim() && await save({text: text.trim(), priority, category, due})) close(true);
  }
  return <dialog ref={ref} aria-labelledby="dialog-heading" className="modal"
    onCancel={e=>{ e.preventDefault(); if (!busy) close(); }}>
    <form onSubmit={submit}>
      <header><h2 id="dialog-heading">{deleting ? '删除这条任务？' : isNew ? '新建任务' : '编辑任务'}</h2>
        <button type="button" className="icon" onClick={()=>close()} disabled={busy} aria-label="关闭"><X/></button></header>
      {deleting ? <p className="confirm-text">“{text}” 删除后无法恢复。</p> : <fieldset disabled={busy}>
        <label htmlFor="todo-input">任务名称</label>
        <input id="todo-input" value={text} onChange={e=>setText(e.target.value)} maxLength={120} autoComplete="off" placeholder="例如，整理 Web 实验截图" required/>
        <label htmlFor="category">分类</label>
        <select id="category" value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select>
        <label htmlFor="due"><CalendarDays size={16}/>截止日期</label>
        <input id="due" type="date" value={due} min="1000-01-01" max="9999-12-31" onChange={e=>setDue(e.target.value)}/>
        <div className="quick">{[['今天',today],['明天',shift(today,1)],['一周后',shift(today,7)],['不设日期','']].map(([label,key])=>
          <button type="button" key={label} aria-pressed={due===key} onClick={()=>setDue(key)}>{label}</button>)}</div>
        <label>优先级</label>
        <div className="priorities">{priorities.map((v,i)=><button key={v} type="button" className={'priority p'+i} aria-pressed={v===priority}
          onClick={()=>setPriority(v)}><Flag size={15} fill="currentColor"/>{v}</button>)}</div>
      </fieldset>}
      {!!error && <p role="alert" className="request-error">{error}</p>}
      <footer><button type="button" disabled={busy} onClick={()=>close()}>取消</button>
        <button className={deleting?'remove':'primary'} type="submit" disabled={busy || !text.trim()}>
          {busy?'处理中…':deleting?'确认删除':isNew?'添加任务':'保存修改'}</button></footer>
    </form>
  </dialog>;
}
