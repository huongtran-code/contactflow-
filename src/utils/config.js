// src/utils/config.js — JavaScript / Runtime API Configuration / Vite Browser
const CONFIG_STORAGE_KEY = 'contactflow_runtime_config_v1';

const ENV = import.meta.env || {};

export const DEFAULT_CONFIG = {
  apiBaseUrl: (ENV.VITE_API_BASE_URL || 'https://lamir.vn/api/contacts').replace(/\/+$/, ''),
  mode: ENV.VITE_API_MODE === 'real' ? 'real' : 'demo',
  timeoutMs: Number(ENV.VITE_API_TIMEOUT_MS) || 8000,
  updateMethod: ENV.VITE_UPDATE_METHOD === 'PATCH' ? 'PATCH' : 'PUT',
  demoLatencyMs: 250,
  demoErrorSimulation: 'none', // none | 400 | 401 | 403 | 404 | 500 | network | timeout | invalid_json | no_response
};

export function loadConfig() {
  try {
    const raw = window.localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_CONFIG };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_CONFIG,
      apiBaseUrl: typeof parsed.apiBaseUrl === 'string' && parsed.apiBaseUrl.trim()
        ? parsed.apiBaseUrl.trim().replace(/\/+$/, '')
        : DEFAULT_CONFIG.apiBaseUrl,
      mode: parsed.mode === 'real' ? 'real' : 'demo',
      timeoutMs: Number.isFinite(Number(parsed.timeoutMs)) && Number(parsed.timeoutMs) >= 1000
        ? Math.min(Number(parsed.timeoutMs), 60000)
        : DEFAULT_CONFIG.timeoutMs,
      updateMethod: parsed.updateMethod === 'PATCH' ? 'PATCH' : 'PUT',
      demoLatencyMs: Number.isFinite(Number(parsed.demoLatencyMs)) && Number(parsed.demoLatencyMs) >= 0
        ? Math.min(Number(parsed.demoLatencyMs), 5000)
        : DEFAULT_CONFIG.demoLatencyMs,
      demoErrorSimulation: typeof parsed.demoErrorSimulation === 'string'
        ? parsed.demoErrorSimulation
        : 'none',
    };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

export function saveConfig(nextConfig) {
  const sanitized = {
    ...DEFAULT_CONFIG,
    ...nextConfig,
    apiBaseUrl: (nextConfig.apiBaseUrl || DEFAULT_CONFIG.apiBaseUrl).trim().replace(/\/+$/, ''),
    mode: nextConfig.mode === 'real' ? 'real' : 'demo',
    timeoutMs: Math.max(1000, Math.min(Number(nextConfig.timeoutMs) || DEFAULT_CONFIG.timeoutMs, 60000)),
    updateMethod: nextConfig.updateMethod === 'PATCH' ? 'PATCH' : 'PUT',
    demoLatencyMs: Math.max(0, Math.min(Number(nextConfig.demoLatencyMs) || 0, 5000)),
    demoErrorSimulation: nextConfig.demoErrorSimulation || 'none',
  };
  try {
    window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(sanitized));
  } catch {
    // Ignore storage quota errors in restricted browser contexts
  }
  return sanitized;
}

export function resetConfig() {
  try {
    window.localStorage.removeItem(CONFIG_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return { ...DEFAULT_CONFIG };
}

