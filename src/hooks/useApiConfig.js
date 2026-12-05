// src/hooks/useApiConfig.js — JavaScript / Runtime API Config Hook / Browser
import { useCallback, useState } from 'react';
import { loadConfig, resetConfig, saveConfig } from '../utils/config';

export function useApiConfig() {
  const [config, setConfig] = useState(() => loadConfig());

  const updateConfig = useCallback((partial) => {
    setConfig((prev) => {
      const merged = saveConfig({ ...prev, ...partial });
      return merged;
    });
  }, []);

  const restoreDefaults = useCallback(() => {
    const defaults = resetConfig();
    setConfig(defaults);
    return defaults;
  }, []);

  return {
    config,
    updateConfig,
    restoreDefaults,
  };
}

