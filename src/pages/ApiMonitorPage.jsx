// src/pages/ApiMonitorPage.jsx — JavaScript / Real-Time HTTP Request/Response Monitor / React
import { useState } from 'react';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { safeJsonPreview } from '../utils/sanitize';

const METHOD_BADGE = {
  GET: 'bg-blue-50 text-[#2563EB] border-blue-200',
  POST: 'bg-emerald-50 text-[#16A34A] border-emerald-200',
  PUT: 'bg-amber-50 text-amber-700 border-amber-200',
  PATCH: 'bg-violet-50 text-violet-700 border-violet-200',
  DELETE: 'bg-red-50 text-[#DC2626] border-red-200',
};

export default function ApiMonitorPage({ config, logs, onClearLogs, onTestConnection, isTesting }) {
  const [selectedId, setSelectedId] = useState(null);

  const activeLog = logs.find((item) => item.id === selectedId) || logs[0] || null;
  const activeBaseUrl =
    config.mode === 'demo'
      ? 'mock://demo.contactflow.local/api/contacts'
      : config.apiBaseUrl;

  return (
    <div className="space-y-5">
      {/* Header Telemetry Bar */}
      <div className="flex flex-col gap-4 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
              Active API Base URL
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                config.mode === 'demo'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-blue-100 text-[#2563EB]'
              }`}
            >
              {config.mode === 'demo' ? 'DEMO MODE' : 'REAL API'}
            </span>
          </div>
          <p className="truncate font-mono text-sm font-medium text-[#0F172A]">{activeBaseUrl}</p>
          <p className="flex items-center gap-1.5 text-xs text-[#64748B]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#16A34A]" />
            Only actual HTTP requests triggered by this app are recorded. Sensitive headers/fields are automatically redacted.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onTestConnection}
            disabled={isTesting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isTesting ? 'animate-spin' : ''}`} />
            Send Test GET
          </button>
          <button
            type="button"
            onClick={() => {
              onClearLogs();
              setSelectedId(null);
            }}
            disabled={logs.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Logs
          </button>
        </div>
      </div>

      {/* Main Split View: Request Stream + Inspector */}
      {logs.length === 0 ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-6 py-16 text-center shadow-2xs">
          <Activity className="mx-auto h-8 w-8 text-[#64748B]/60" />
          <h3 className="mt-3 text-base font-semibold text-[#0F172A]">No API Activity Recorded</h3>
          <p className="mt-1 text-sm text-[#64748B]">
            Click <span className="font-medium text-[#0F172A]">Send Test GET</span> or perform any action in Contacts to inspect live request/response telemetry.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Request List */}
          <div className="xl:col-span-5 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-2xs">
            <div className="border-b border-[#E2E8F0] px-4 py-3 text-xs font-semibold uppercase tracking-wide text-[#64748B]">
              Request History ({logs.length})
            </div>
            <ul className="max-h-[560px] divide-y divide-[#E2E8F0] overflow-y-auto">
              {logs.map((entry) => {
                const isSelected = activeLog?.id === entry.id;
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(entry.id)}
                      className={`flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition-colors ${
                        isSelected ? 'bg-[#2563EB]/5' : 'hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                              METHOD_BADGE[entry.method] || 'bg-[#F1F5F9] text-[#0F172A] border-[#E2E8F0]'
                            }`}
                          >
                            {entry.method}
                          </span>
                          <span className="truncate font-mono text-xs font-medium text-[#0F172A]">
                            {entry.endpoint}
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-2 text-[11px] text-[#64748B]">
                          <span>{entry.mode === 'demo' ? 'DEMO' : 'REAL'}</span>
                          <span>•</span>
                          <span>{new Date(entry.timestamp).toLocaleTimeString()}</span>
                          {entry.durationMs !== null && (
                            <>
                              <span>•</span>
                              <span className="font-mono">{entry.durationMs} ms</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            entry.state === 'success'
                              ? 'bg-[#16A34A]/10 text-[#16A34A]'
                              : entry.state === 'error'
                              ? 'bg-[#DC2626]/10 text-[#DC2626]'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {entry.statusCode ?? (entry.state === 'pending' ? 'PENDING' : 'NO HTTP')}
                        </span>
                        <span className="text-[10px] uppercase tracking-wide text-[#64748B]">
                          {entry.state}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Selected Request Detail */}
          <div className="xl:col-span-7 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-2xs">
            {activeLog && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded border px-2 py-0.5 font-mono text-xs font-semibold ${
                          METHOD_BADGE[activeLog.method] || 'bg-[#F1F5F9] text-[#0F172A] border-[#E2E8F0]'
                        }`}
                      >
                        {activeLog.method}
                      </span>
                      <span className="font-mono text-sm font-semibold text-[#0F172A] break-all">
                        {activeLog.endpoint}
                      </span>
                    </div>
                    <p className="mt-1.5 font-mono text-xs text-[#64748B] break-all">
                      Base URL: {activeLog.baseUrl}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {activeLog.state === 'success' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#16A34A]/10 px-2.5 py-1 text-xs font-semibold text-[#16A34A]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Success ({activeLog.statusCode})
                      </span>
                    ) : activeLog.state === 'error' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#DC2626]/10 px-2.5 py-1 text-xs font-semibold text-[#DC2626]">
                        <AlertCircle className="h-3.5 w-3.5" />
                        Error ({activeLog.statusCode ?? activeLog.errorCode ?? 'Network'})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">
                        <Clock className="h-3.5 w-3.5" />
                        Pending
                      </span>
                    )}
                  </div>
                </div>

                {/* Metadata Grid */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                    <p className="text-[11px] text-[#64748B]">Request Status</p>
                    <p className="mt-1 text-xs font-semibold uppercase text-[#0F172A]">{activeLog.state}</p>
                  </div>
                  <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                    <p className="text-[11px] text-[#64748B]">HTTP Status</p>
                    <p className="mt-1 font-mono text-xs font-semibold text-[#0F172A]">
                      {activeLog.statusCode ?? 'N/A'}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                    <p className="text-[11px] text-[#64748B]">Response Time</p>
                    <p className="mt-1 font-mono text-xs font-semibold text-[#0F172A]">
                      {activeLog.durationMs !== null ? `${activeLog.durationMs} ms` : 'Pending'}
                    </p>
                  </div>
                  <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                    <p className="text-[11px] text-[#64748B]">Source Mode</p>
                    <p className="mt-1 text-xs font-semibold uppercase text-[#0F172A]">
                      {activeLog.mode === 'demo' ? 'Demo Mode' : 'Real API'}
                    </p>
                  </div>
                </div>

                {/* Error Message */}
                {activeLog.errorMessage && (
                  <div className="rounded-lg border border-[#DC2626]/25 bg-[#DC2626]/5 p-3.5">
                    <p className="text-xs font-semibold text-[#DC2626]">Error Message</p>
                    <p className="mt-1 text-xs text-[#0F172A]">{activeLog.errorMessage}</p>
                  </div>
                )}

                {/* Request Body */}
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                    Request Body
                  </p>
                  <pre className="max-h-48 overflow-auto rounded-lg border border-[#E2E8F0] bg-[#0F172A] p-3.5 font-mono text-xs text-slate-100">
                    {safeJsonPreview(activeLog.requestBody) || '// No request body for this HTTP method'}
                  </pre>
                </div>

                {/* Response Body */}
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                    Response Body
                  </p>
                  <pre className="max-h-64 overflow-auto rounded-lg border border-[#E2E8F0] bg-[#0F172A] p-3.5 font-mono text-xs text-slate-100">
                    {safeJsonPreview(activeLog.responseBody) || '// No JSON response body received'}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

