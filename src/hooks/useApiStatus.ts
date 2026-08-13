import { useState, useEffect } from 'react';
import { checkApiHealth, ApiStatus } from '../services/apiHealthMonitor';

export function useApiStatus(refreshInterval = 60000) {
  const [statuses, setStatuses] = useState<ApiStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const fetchStatus = async () => {
    try {
      const results = await checkApiHealth();
      setStatuses(results);
      setLastUpdate(new Date());
    } catch (err) {
      console.error('Status check failed:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const timer = setInterval(fetchStatus, refreshInterval);
    return () => clearInterval(timer);
  }, [refreshInterval]);

  const isAnyDown = statuses.some(s => s.status === 'offline');

  return { statuses, loading, lastUpdate, isAnyDown, refresh: fetchStatus };
}
