// src/pages/DocumentationPage.jsx — JavaScript / Application Support & API Troubleshooting Docs / React
import { AlertTriangle, BookOpen, CheckCircle2, Terminal } from 'lucide-react';

const ERROR_MATRIX = [
  {
    code: '400 Bad Request',
    cause: 'Payload JSON missing required fields (fullName, email, phone) or invalid data format.',
    action: 'Inspect Request Body in API Monitor, verify field names match contract, fix validation errors.',
  },
  {
    code: '401 Unauthorized',
    cause: 'Missing, invalid, or expired authentication credentials.',
    action: 'Confirm whether endpoint requires auth header/token and check credential validity.',
  },
  {
    code: '403 Forbidden',
    cause: 'Authenticated caller lacks permission for the requested action.',
    action: 'Verify user role/scopes or IP/origin allow-list on the API gateway.',
  },
  {
    code: '404 Not Found',
    cause: 'Contact ID does not exist or endpoint path is incorrect.',
    action: 'Refresh Contacts list to confirm the ID exists; verify API Base URL in Settings.',
  },
  {
    code: '500 Internal Server Error',
    cause: 'Unhandled backend exception or database failure.',
    action: 'Capture timestamp, endpoint, and payload from API Monitor and escalate to backend team.',
  },
  {
    code: '502 Bad Gateway',
    cause: 'Reverse proxy (nginx) cannot reach upstream backend process (observed on lamir.vn during audit).',
    action: 'Check upstream service health/process logs on server; verify proxy_pass port.',
  },
  {
    code: 'Network Error / CORS / No Response',
    cause: 'Browser blocked cross-origin response (often triggered when 502 error pages lack CORS headers) or server is unreachable.',
    action: 'Test endpoint via curl from terminal to separate CORS from server downtime.',
  },
  {
    code: 'Request Timeout',
    cause: 'API did not reply within configured VITE_API_TIMEOUT_MS.',
    action: 'Check server latency, increase timeout in Settings if appropriate, or investigate slow upstream queries.',
  },
  {
    code: 'Invalid JSON',
    cause: 'Server returned HTML or malformed text (e.g., nginx error page) instead of application/json.',
    action: 'Inspect Content-Type and response preview in API Monitor.',
  },
];

export default function DocumentationPage({ config }) {
  return (
    <div className="space-y-6">
      {/* Live API Audit Note */}
      <section className="rounded-xl border border-amber-200 bg-amber-50/70 p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div className="space-y-1.5 text-sm">
            <h2 className="font-semibold text-amber-950">
              Live API Audit Status (
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
                https://lamir.vn/api/contacts
              </code>
              )
            </h2>
            <p className="text-xs leading-relaxed text-amber-900">
              During the environment audit (2026-12-05), DNS (
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">14.224.210.249</code>)
              and TLSv1.3 were healthy and{' '}
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">https://lamir.vn/</code>{' '}
              returned{' '}
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">200 OK</code>, while all{' '}
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">/api/*</code> endpoints
              returned <strong>HTTP 502 Bad Gateway</strong> (
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[11px]">text/html</code>,
              nginx/1.24.0, no CORS headers). Therefore, ContactFlow defaults to <strong>DEMO MODE</strong> so
              you can safely test CRUD workflows without mixing demo records with live data.
            </p>
          </div>
        </div>
      </section>

      {/* API Contract */}
      <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
          <BookOpen className="h-4 w-4 text-[#2563EB]" />
          <h2 className="text-sm font-semibold text-[#0F172A]">Contact JSON Contract &amp; Endpoints</h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">Endpoints</p>
            <div className="mt-2 overflow-hidden rounded-lg border border-[#E2E8F0] text-xs">
              <table className="w-full text-left">
                <thead className="bg-[#F8FAFC] text-[#64748B]">
                  <tr>
                    <th className="px-3 py-2 font-semibold">Method</th>
                    <th className="px-3 py-2 font-semibold">Path</th>
                    <th className="px-3 py-2 font-semibold">Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] font-mono">
                  <tr>
                    <td className="px-3 py-2 text-[#2563EB] font-semibold">GET</td>
                    <td className="px-3 py-2">/api/contacts</td>
                    <td className="px-3 py-2 font-sans text-[#64748B]">List all contacts</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 text-[#16A34A] font-semibold">POST</td>
                    <td className="px-3 py-2">/api/contacts</td>
                    <td className="px-3 py-2 font-sans text-[#64748B]">Create a new contact</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 text-amber-700 font-semibold">{config.updateMethod}</td>
                    <td className="px-3 py-2">/api/contacts/{'{id}'}</td>
                    <td className="px-3 py-2 font-sans text-[#64748B]">Update contact by ID</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 text-[#DC2626] font-semibold">DELETE</td>
                    <td className="px-3 py-2">/api/contacts/{'{id}'}</td>
                    <td className="px-3 py-2 font-sans text-[#64748B]">Delete contact by ID</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">JSON Schema (Unmodified Field Names)</p>
            <pre className="mt-2 rounded-lg border border-[#E2E8F0] bg-[#0F172A] p-3.5 font-mono text-xs text-slate-100 overflow-x-auto">
{`{
  "id": 101,
  "fullName": "Nguyen Minh Anh",
  "email": "minhanh.nguyen@acme-support.vn",
  "phone": "+84 901 234 567",
  "message": "Optional inquiry message"
}`}
            </pre>
          </div>
        </div>
      </section>

      {/* Demo Mode vs Real API Boundaries */}
      <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
          <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
          <h2 className="text-sm font-semibold text-[#0F172A]">REAL API vs DEMO MODE Feature Scope</h2>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead className="bg-[#F8FAFC] text-[#64748B] border-b border-[#E2E8F0]">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Feature</th>
                <th className="px-4 py-2.5 font-semibold">REAL API Mode</th>
                <th className="px-4 py-2.5 font-semibold">DEMO MODE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0F172A]">Data Storage</td>
                <td className="px-4 py-2.5 text-[#64748B]">Remote REST API ({config.apiBaseUrl})</td>
                <td className="px-4 py-2.5 text-[#64748B]">
                  Isolated browser Mock API (
                  <code className="rounded bg-[#F1F5F9] px-1 py-0.5 font-mono text-[11px] text-[#0F172A]">
                    localStorage
                  </code>
                  )
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0F172A]">CRUD Operations</td>
                <td className="px-4 py-2.5 text-[#64748B]">Live Axios HTTP requests (depends on backend availability)</td>
                <td className="px-4 py-2.5 text-[#64748B]">Full GET / POST / PUT-PATCH / DELETE simulated locally</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0F172A]">Error Simulation &amp; Latency Control</td>
                <td className="px-4 py-2.5 text-[#64748B]">Disabled (real server errors only)</td>
                <td className="px-4 py-2.5 font-medium text-amber-800">Demo Mode Only — test 400/401/403/404/500/timeout/invalid JSON</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-[#0F172A]">Reset Sample Contacts</td>
                <td className="px-4 py-2.5 text-[#64748B]">Not available</td>
                <td className="px-4 py-2.5 font-medium text-amber-800">Demo Mode Only — restores initial 4 sample contacts</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Troubleshooting Table */}
      <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
          <Terminal className="h-4 w-4 text-[#2563EB]" />
          <h2 className="text-sm font-semibold text-[#0F172A]">HTTP Error Troubleshooting Runbook</h2>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="bg-[#F8FAFC] text-[#64748B] border-b border-[#E2E8F0]">
              <tr>
                <th className="px-4 py-2.5 font-semibold w-48">Error Type</th>
                <th className="px-4 py-2.5 font-semibold">Typical Root Cause</th>
                <th className="px-4 py-2.5 font-semibold">Application Support Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {ERROR_MATRIX.map((row) => (
                <tr key={row.code}>
                  <td className="px-4 py-3 font-mono font-semibold text-[#0F172A]">{row.code}</td>
                  <td className="px-4 py-3 text-[#64748B]">{row.cause}</td>
                  <td className="px-4 py-3 text-[#0F172A]">{row.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
          <p className="text-xs font-semibold text-[#0F172A]">Quick CLI Diagnostic Command</p>
          <pre className="mt-1.5 overflow-x-auto font-mono text-xs text-[#64748B]">
            {`curl -i -H "Accept: application/json" ${config.apiBaseUrl}`}
          </pre>
        </div>
      </section>
    </div>
  );
}

