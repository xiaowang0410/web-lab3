export const categories = ['课程作业', '复习备考', '个人安排', '其他'];
export const priorities = ['高', '中', '低'];
export function validDay(day) {
  if (typeof day !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(day)) return false;
  const date = new Date(day + 'T00:00:00Z');
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === day;
}
export function validDetails(item) {
  return (item.due === undefined || item.due === '' || validDay(item.due))
    && (item.priority === undefined || priorities.includes(item.priority))
    && (item.category === undefined || categories.includes(item.category));
}
export function parseTask(input, creating) {
  if (!input || typeof input !== 'object' || Array.isArray(input) || !validDetails(input)) return null;
  const allowed = ['text', 'due', 'category', 'priority'];
  if (!creating) allowed.push('completed');
  if (!Object.keys(input).length || Object.keys(input).some(key => !allowed.includes(key))) return null;
  if (creating || 'text' in input) {
    if (typeof input.text !== 'string' || !input.text.trim() || input.text.trim().length > 120) return null;
    input.text = input.text.trim();
  }
  if ('completed' in input && typeof input.completed !== 'boolean') return null;
  return creating ? { category: '其他', priority: '中', due: '', ...input } : input;
}
