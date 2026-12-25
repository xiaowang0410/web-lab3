import { type FormEvent } from 'react';
export interface TodoFormProps {
  onAdd: (text: string) => void | boolean | Promise<boolean>;
  text: string;
  onTextChange: (text: string) => void;
  submitting?: boolean;
}
export default function TodoForm({ onAdd, text, onTextChange, submitting = false }: TodoFormProps) {
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || !text.trim()) return;
    const accepted = await onAdd(text);
    if (accepted !== false) onTextChange('');
  }
  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <label htmlFor="todo-input">任务名称</label>
      <input id="todo-input" value={text} maxLength={120} autoComplete="off" placeholder="输入待办事项" disabled={submitting}
        onChange={event => onTextChange(event.target.value)} />
      <button className="primary" type="submit" disabled={submitting || !text.trim()}>{submitting ? '添加中…' : '添加任务'}</button>
    </form>
  );
}
