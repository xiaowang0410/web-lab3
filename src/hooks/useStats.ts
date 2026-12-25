import { useEffect, useState } from 'react';
import { fetchStats, type Stats } from '../api/todos';

export function useStats(revision: number, day: string) {
  const [data, setData] = useState<Stats | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    fetchStats(controller.signal, day)
      .then(stats => { if (!controller.signal.aborted) setData(stats); })
      .catch((err: unknown) => { if (!controller.signal.aborted) setError(err instanceof Error ? err.message : '统计失败'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision, attempt, day]);
  return { data, error, loading, retry: () => setAttempt(n => n + 1) };
}
