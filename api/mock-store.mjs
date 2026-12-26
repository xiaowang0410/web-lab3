function relativeDay(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return [d.getFullYear(), d.getMonth()+1, d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
}
export function sampleTasks() {
  return { nextId: 7, todos: [
    { id: 1, text: '完成 Web 编程实验三', completed: false, category: '课程作业', due: relativeDay(0), priority: '高' },
    { id: 2, text: '整理接口测试记录', completed: false, category: '课程作业', due: relativeDay(-1), priority: '中' },
    { id: 3, text: '复习 React Hook 和组件通信', completed: false, category: '复习备考', due: relativeDay(1), priority: '高' },
    { id: 4, text: '去图书馆还书', completed: false, category: '个人安排', due: relativeDay(3), priority: '低' },
    { id: 5, text: '整理操作系统期末复习提纲', completed: true, category: '复习备考', due: relativeDay(-1), priority: '中' },
    { id: 6, text: '预约羽毛球场', completed: true, category: '个人安排', due: relativeDay(0), priority: '低' },
  ] };
}

export function mockStore(state, save) {
  return {
    list: filter => state.todos.filter(todo => filter === 'all' || todo.completed === (filter === 'completed')),
    create(fields) {
      const todo = { id: state.nextId++, ...fields, completed: false };
      state.todos.push(todo); save(); return todo;
    },
    update(id, changes) {
      const todo = state.todos.find(todo => todo.id === id);
      if (todo) { Object.assign(todo, changes); save(); }
      return todo;
    },
    remove(id) {
      const index = state.todos.findIndex(todo => todo.id === id);
      if (index < 0) return false;
      state.todos.splice(index, 1); save(); return true;
    },
  };
}
