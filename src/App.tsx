import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { BookOpen, CalendarDays, ListChecks, Menu, X, Tags, Check } from 'lucide-react';
import { categories } from './planner';
import ArchivePage from './pages/ArchivePage';
import HomePage from './pages/HomePage';
import TodoPage from './pages/TodoPage';
import NotFoundPage from './pages/NotFoundPage';
import ThemeToggle from './components/ThemeToggle';
function Brand() {
  return <Link to="/" className="brand"><span><Check size={23} strokeWidth={3.2}/></span>待办事项</Link>;
}
function Sidebar() {
  const { pathname: path, search } = useLocation();
  const pathname = path.replace(/\/$/, '') || '/';
  const category = new URLSearchParams(search).get('category') || '';
  const current = (url: string, tag = '') =>
    pathname === url && (url !== '/todos' || (categories.includes(category) ? category : '') === tag) ? 'page' : undefined;
  return <div className="side-content">
    <Brand/>
    <nav aria-label="主导航">
      <Link to="/" aria-current={current('/')}><CalendarDays/>学习概览</Link>
      <Link to="/todos" aria-current={current('/todos')}><ListChecks/>我的任务</Link>
      <Link to="/archive" aria-current={current('/archive')}><BookOpen/>独立练习</Link>
    </nav>
    <h2><Tags size={15}/>任务分类</h2>
    <nav aria-label="任务分类">{categories.map((tag, i) =>
      <Link key={tag} to={'/todos?category='+encodeURIComponent(tag)} aria-current={current('/todos', tag)}>
        <i className={'dot c'+i}/>{tag}</Link>)}</nav>
    <div className="side-end"><ThemeToggle/></div>
  </div>;
}
function Layout() {
  const drawer = useRef<HTMLDialogElement>(null);
  const loc = useLocation();
  useEffect(() => { drawer.current?.close(); }, [loc]);
  return <div className="layout">
    <aside><Sidebar/></aside>
    <div className="mobile-bar"><button className="icon" aria-label="打开菜单" onClick={()=>drawer.current?.showModal()}><Menu/></button>
      <Brand/><ThemeToggle/></div>
    <dialog ref={drawer} className="drawer" onClick={e => { if (e.target === e.currentTarget) drawer.current?.close(); }}>
      <button className="icon close" onClick={()=>drawer.current?.close()} aria-label="关闭菜单"><X/></button><Sidebar/>
    </dialog>
    <div className="workspace"><Routes>
      <Route path="/" element={<HomePage/>}/>
      <Route path="/todos" element={<TodoPage/>}/>
      <Route path="/archive" element={<ArchivePage/>}/>
      <Route path="*" element={<NotFoundPage/>}/>
    </Routes>
      {import.meta.env.MODE === 'pages' && loc.pathname.replace(/\/$/, '') !== '/archive' &&
        <p className="sub" style={{ marginTop: 18, justifyContent: 'center' }}>演示数据仅保存在当前浏览器</p>}
    </div>
  </div>;
}
export default function App() {
  return <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}><Layout/></BrowserRouter>;
}
