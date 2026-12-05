// src/hooks/useApiLogs.js — JavaScript / API Monitor Logs Hook / Browser
import { useEffect, useState } from 'react';
import { clearApiLogs, getApiLogs, subscribeApiLogs } from '../services/apiLogStore';

export function useApiLogs() {
  const [logs, setLogs] = useState(() => getApiLogs());

  useEffect(() => {
    const unsubscribe = subscribeApiLogs(setLogs);
    return unsubscribe;
  }, []);

  return {
    logs,
    clearLogs: clearApiLogs,
  };
}

