import { Link } from 'react-router-dom';
import type { useStats } from '../hooks/useStats';
import Landscape from './Landscape';

export default function Overview({stats}: {stats: ReturnType<typeof useStats>}) {
  const {data, loading, error, retry} = stats;
  const percent = data?.total ? Math.round(data.completed / data.total * 100) : 0;
  return <section className="stats-row" aria-label="全部任务统计">
    <Landscape/>
    {error ? <div className="request-error" role="alert">统计加载失败，{error} <button onClick={retry}>重试统计</button></div>
    : !data && loading ? <span role="status">正在读取统计…</span>
    : data && <div className="metrics">
      <Link className="progress" to="/todos?filter=completed" title="查看已完成任务">
        <span className="ring">
          <svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="37"/>
          <circle cx="42" cy="42" r="37" strokeDasharray={percent+' 100'} pathLength="100"/></svg>
          <strong>{percent}<small>%</small></strong>
        </span>
        <div><b>整体进度</b><span>已完成 {data.completed} / {data.total} 项</span></div>
      </Link>
      <div className="divider"/>
      <Link className="metric" to="/todos?filter=active&due=today"><span>今日到期</span><strong>{data.today}</strong></Link>
      <Link className={'metric'+(data.overdue?' warn':'')} to="/todos?filter=active&due=overdue"><span>已逾期</span><strong>{data.overdue}</strong></Link>
    </div>}
  </section>;
}
