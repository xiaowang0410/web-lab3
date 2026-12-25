import { Link } from 'react-router-dom';
export default function NotFoundPage() {
  return <main className="app-shell"><h1>页面未找到</h1><p className="sub">这个地址没有对应的任务页面。</p>
    <Link className="primary" to="/todos">返回我的任务</Link></main>;
}
