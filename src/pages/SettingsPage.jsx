// src/pages/SettingsPage.jsx — JavaScript / API Mode, Endpoint & Error Simulation Settings / React
import { useEffect, useState } from 'react';
import { Database, Globe, RotateCcw, Save, Sliders } from 'lucide-react';

const ERROR_SIMULATION_OPTIONS = [
  { value: 'none', label: 'None (Normal Demo Responses)' },
  { value: '400', label: '400 — Bad Request' },
  { value: '401', label: '401 — Unauthorized' },
  { value: '403', label: '403 — Forbidden' },
  { value: '404', label: '404 — Not Found' },
  { value: '500', label: '500 — Internal Server Error' },
  { value: 'network', label: 'Network Error / CORS Blocked' },
  { value: 'timeout', label: 'Request Timeout' },
  { value: 'invalid_json', label: 'Invalid JSON (HTML Response)' },
  { value: 'no_response', label: 'API Not Responding' },
];

export default function SettingsPage({
  config,
  onSaveConfig,
  onRestoreDefaults,
  onResetDemoData,
  onNotify,
}) {
  const [draft, setDraft] = useState(config);

  useEffect(() => {
    setDraft(config);
  }, [config]);

  function handleSave(e) {
    e.preventDefault();
    onSaveConfig(draft);
    onNotify({
      type: 'success',
      title: 'Settings Saved',
      message: `Switched to ${draft.mode === 'demo' ? 'DEMO MODE' : 'REAL API'} (${draft.updateMethod}, ${draft.timeoutMs}ms timeout).`,
    });
  }

  function handleResetDefaults() {
    const defaults = onRestoreDefaults();
    setDraft(defaults);
    onNotify({
      type: 'success',
      title: 'Defaults Restored',
      message: 'Runtime settings reset to environment defaults.',
    });
  }

  async function handleResetDemoDataset() {
    await onResetDemoData();
    onNotify({
      type: 'success',
      title: 'Demo Dataset Reset',
      message: 'Sample contacts restored in Demo Mode.',
    });
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
      {/* Mode Selection */}
      <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-2xs">
        <h2 className="text-sm font-semibold text-[#0F172A]">Data Source Mode</h2>
        <p className="mt-1 text-xs text-[#64748B]">
          REAL API and DEMO MODE are strictly separated. Switching modes clears the current in-memory table and queries the selected source fresh.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setDraft((prev) => ({ ...prev, mode: 'demo' }))}
            className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
              draft.mode === 'demo'
                ? 'border-[#2563EB] bg-[#2563EB]/5 ring-1 ring-[#2563EB]'
                : 'border-[#E2E8F0] hover:bg-[#F8FAFC]'
            }`}
          >
            <Database className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="text-sm font-semibold text-[#0F172A]">DEMO MODE</p>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Isolated in-app Mock API with full CRUD and error simulation for testing when Live API is down.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setDraft((prev) => ({ ...prev, mode: 'real' }))}
            className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
              draft.mode === 'real'
                ? 'border-[#2563EB] bg-[#2563EB]/5 ring-1 ring-[#2563EB]'
                : 'border-[#E2E8F0] hover:bg-[#F8FAFC]'
            }`}
          >
            <Globe className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" />
            <div>
              <p className="text-sm font-semibold text-[#0F172A]">REAL API</p>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Live Axios HTTP requests to the configured API Base URL. Never injects mock rows on failure.
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Connection Parameters */}
      <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
          <Sliders className="h-4 w-4 text-[#2563EB]" />
          <h2 className="text-sm font-semibold text-[#0F172A]">API Connection Configuration</h2>
        </div>

        <div>
          <label htmlFor="settings-base-url" className="block text-xs font-medium text-[#0F172A]">
            API Base URL <span className="font-mono text-[#64748B]">(VITE_API_BASE_URL)</span>
          </label>
          <input
            id="settings-base-url"
            type="url"
            value={draft.apiBaseUrl}
            onChange={(e) => setDraft((prev) => ({ ...prev, apiBaseUrl: e.target.value }))}
            placeholder="https://lamir.vn/api/contacts"
            className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 font-mono text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="settings-timeout" className="block text-xs font-medium text-[#0F172A]">
              Request Timeout (ms)
            </label>
            <input
              id="settings-timeout"
              type="number"
              min={1000}
              max={60000}
              step={500}
              value={draft.timeoutMs}
              onChange={(e) => setDraft((prev) => ({ ...prev, timeoutMs: Number(e.target.value) }))}
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </div>

          <div>
            <label htmlFor="settings-update-method" className="block text-xs font-medium text-[#0F172A]">
              Update HTTP Method
            </label>
            <select
              id="settings-update-method"
              value={draft.updateMethod}
              onChange={(e) => setDraft((prev) => ({ ...prev, updateMethod: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            >
              <option value="PUT">PUT /api/contacts/{'{id}'}</option>
              <option value="PATCH">PATCH /api/contacts/{'{id}'}</option>
            </select>
          </div>
        </div>
      </section>

      {/* Demo Mode Only Controls */}
      <section className="rounded-xl border border-amber-200 bg-amber-50/40 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-3">
          <div>
            <h2 className="text-sm font-semibold text-amber-950">Demo Mode Testing Controls</h2>
            <p className="text-xs text-amber-900/80">
              These controls apply strictly in <strong>DEMO MODE</strong> and have zero effect in REAL API mode.
            </p>
          </div>
          <span className="rounded-full bg-amber-200/70 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
            DEMO ONLY
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="settings-error-sim" className="block text-xs font-medium text-[#0F172A]">
              Error Simulation Scenario
            </label>
            <select
              id="settings-error-sim"
              value={draft.demoErrorSimulation}
              disabled={draft.mode !== 'demo'}
              onChange={(e) => setDraft((prev) => ({ ...prev, demoErrorSimulation: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 disabled:opacity-50"
            >
              {ERROR_SIMULATION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="settings-demo-latency" className="block text-xs font-medium text-[#0F172A]">
              Simulated Latency (ms)
            </label>
            <input
              id="settings-demo-latency"
              type="number"
              min={0}
              max={5000}
              step={10}
              disabled={draft.mode !== 'demo'}
              value={draft.demoLatencyMs}
              onChange={(e) => setDraft((prev) => ({ ...prev, demoLatencyMs: Number(e.target.value) }))}
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 disabled:opacity-50"
            />
          </div>
        </div>

        <div className="pt-1">
          <button
            type="button"
            disabled={config.mode !== 'demo'}
            onClick={handleResetDemoDataset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-amber-900 hover:bg-amber-100/60 disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Contacts to Seed Data
          </button>
        </div>
      </section>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={handleResetDefaults}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC]"
        >
          <RotateCcw className="h-4 w-4" />
          Restore Defaults
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-5 py-2 text-sm font-medium text-white hover:bg-[#1D4ED8] shadow-2xs"
        >
          <Save className="h-4 w-4" />
          Save &amp; Apply Settings
        </button>
      </div>
    </form>
  );
}
