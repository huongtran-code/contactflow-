// src/components/ModeBanner.jsx — JavaScript / Clear Real API vs Demo Mode Banner / React
import { AlertTriangle, Database, RefreshCw, Settings } from 'lucide-react';

export default function ModeBanner({
  mode,
  apiBaseUrl,
  demoErrorSimulation,
  connectionStatus,
  error,
  onSwitchMode,
  onOpenSettings,
  onRetry,
}) {
  if (mode === 'demo') {
    return (
      <div className="mb-5 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <Database className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold text-amber-950">
              DEMO MODE — Isolated Mock API
              {demoErrorSimulation !== 'none' && (
                <span className="ml-2 rounded bg-[#DC2626]/10 px-2 py-0.5 text-xs font-semibold text-[#DC2626]">
                  Simulating: {demoErrorSimulation.toUpperCase()}
                </span>
              )}
            </p>
            <p className="text-xs text-amber-900/85 mt-0.5">
              You are viewing isolated local demo data because <code className="rounded bg-amber-100 px-1 py-0.5">{apiBaseUrl}</code> returned HTTP 502 during audit. Demo records are never mixed with Real API data.
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => onSwitchMode('real')}
            className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100/70 transition-colors"
          >
            Switch to REAL API
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1 rounded-lg border border-transparent px-2.5 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100/70 transition-colors"
          >
            <Settings className="h-3.5 w-3.5" />
            Config
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'real' && connectionStatus === 'error' && error) {
    return (
      <div className="mb-5 flex flex-col gap-3 rounded-xl border border-[#DC2626]/25 bg-[#DC2626]/5 px-4 py-3 text-sm text-[#0F172A] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
          <div>
            <p className="font-semibold text-[#DC2626]">REAL API Connection Error ({apiBaseUrl})</p>
            <p className="text-xs text-[#64748B] mt-0.5">{error.userMessage}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('demo')}
            className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1D4ED8]"
          >
            Use DEMO MODE
          </button>
        </div>
      </div>
    );
  }

  return null;
}

