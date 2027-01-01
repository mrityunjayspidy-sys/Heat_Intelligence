import { useCallback, useEffect, useState } from 'react';
import { fetchSetupStatus, reloadSetup } from '../services/predictionService';
import { SetupStatus } from '../types';

export function useSetupStatus() {
  const [status, setStatus] = useState<SetupStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (forceReload = false) => {
    setLoading(true);
    setError(null);
    try {
      const data = forceReload ? await reloadSetup() : await fetchSetupStatus();
      setStatus(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach backend API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh(false);
  }, [refresh]);

  return { status, loading, error, refresh };
}
