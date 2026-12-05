// src/pages/DashboardPage.jsx — JavaScript / Overview Dashboard Page / React
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  Users,
  Wifi,
  WifiOff,
  AlertCircle,
} from 'lucide-react';

function formatTimestamp(isoString) {
  if (!isoString) return 'Not synced yet';
  try {
    return new Date(isoString).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return isoString;
  }
}

export default function DashboardPage({
  contacts,
  mode,
  connectionStatus,
  lastUpdatedAt,
  lastLatencyMs,
  isLoading,
  error,
  logs,
  onNavigate,
  onRefresh,
}) {
  const isConnected = connectionStatus === 'connected';

  // Derive Active Contacts strictly from actual loaded records (records with reachable email + phone).
  // Never fabricate numbers when the API is unreachable.
  const totalContactsValue = isConnected ? contacts.length : '—';
  const activeContactsCount = isConnected
    ? contacts.filter((c) => Boolean((c.email || '').trim()) && Boolean((c.phone || '').trim())).length
    : '—';

  const sourceLabel = mode === 'demo' ? 'Demo Mode dataset' : 'Live API response';

  const statCards = [
    {
      label: 'Total Contacts',
      value: isLoading && !isConnected ? '...' : totalContactsValue,
      helper: isConnected
        ? `Counted from ${sourceLabel}`
        : 'Unavailable until API responds',
      icon: Users,
      iconBg: 'bg-[#2563EB]/10 text-[#2563EB]',
    },
    {
      label: 'Active Contacts',
      value: isLoading && !isConnected ? '...' : activeContactsCount,
      helper: isConnected
        ? 'Records with valid email & phone'
        : 'No verified data available',
      icon: CheckCircle2,
      iconBg: 'bg-[#16A34A]/10 text-[#16A34A]',
    },
    {
      label: 'API Connection Status',
      value:
        connectionStatus === 'connected'
          ? 'Connected'
          : connectionStatus === 'checking'
          ? 'Checking...'
          : 'Disconnected',
      helper:
        connectionStatus === 'connected'
          ? `${mode === 'demo' ? 'Demo Mock API' : 'Real API'}${lastLatencyMs !== null ? ` • ${lastLatencyMs} ms` : ''}`
          : error?.code || 'API request failed',
      icon: connectionStatus === 'error' ? WifiOff : Wifi,
      iconBg:
        connectionStatus === 'connected'
          ? 'bg-[#16A34A]/10 text-[#16A34A]'
          : connectionStatus === 'error'
          ? 'bg-[#DC2626]/10 text-[#DC2626]'
          : 'bg-amber-100 text-amber-700',
      valueClass:
        connectionStatus === 'connected'
          ? 'text-[#16A34A]'
          : connectionStatus === 'error'
          ? 'text-[#DC2626]'
          : 'text-amber-700',
    },
    {
      label: 'Latest Updated',
      value: formatTimestamp(lastUpdatedAt),
      helper: lastUpdatedAt
        ? new Date(lastUpdatedAt).toLocaleDateString()
        : 'Awaiting successful sync',
      icon: Clock,
      iconBg: 'bg-[#F1F5F9] text-[#64748B]',
    },
  ];

  const recentLogs = logs.slice(0, 5);
  const recentContacts = contacts.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#64748B]">{card.label}</p>
                  <p className={`mt-2 text-2xl font-bold tracking-tight ${card.valueClass || 'text-[#0F172A]'}`}>
                    {card.value}
                  </p>
                </div>
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${card.iconBg}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-xs text-[#64748B] truncate">{card.helper}</p>
            </div>
          );
        })}
      </section>

      {/* Two-Column Operational Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Contacts */}
        <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-2xs">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-[#0F172A]">Recent Contacts</h2>
              <p className="text-xs text-[#64748B]">
                {mode === 'demo' ? 'Source: Demo Mode Mock API' : 'Source: Real API'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('contacts')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline"
            >
              Manage all
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="p-5">
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-12 animate-pulse rounded-lg bg-[#F1F5F9]" />
                ))}
              </div>
            ) : error ? (
              <div className="rounded-lg border border-[#DC2626]/20 bg-[#DC2626]/5 p-4 text-xs text-[#DC2626]">
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <p className="font-semibold">Unable to load contacts</p>
                    <p className="mt-1 text-[#64748B]">{error.userMessage}</p>
                    <button
                      type="button"
                      onClick={onRefresh}
                      className="mt-2 font-medium text-[#2563EB] hover:underline"
                    >
                      Retry request
                    </button>
                  </div>
                </div>
              </div>
            ) : recentContacts.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm font-medium text-[#0F172A]">No contacts available</p>
                <p className="mt-1 text-xs text-[#64748B]">
                  Add a contact on the Contacts page to inspect live API updates.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#E2E8F0]">
                {recentContacts.map((contact) => (
                  <li key={contact.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#0F172A]">{contact.fullName}</p>
                      <p className="truncate text-xs text-[#64748B]">
                        {contact.email} • {contact.phone}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] px-2 py-0.5 font-mono text-[11px] text-[#64748B]">
                      #{contact.id}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Recent API Monitor Feed */}
        <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-2xs">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-[#0F172A]">Recent API Requests</h2>
              <p className="text-xs text-[#64748B]">Observed traffic from this session only</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('monitor')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline"
            >
              Open API Monitor
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="p-5">
            {recentLogs.length === 0 ? (
              <div className="py-8 text-center">
                <Activity className="mx-auto h-6 w-6 text-[#64748B]/60" />
                <p className="mt-2 text-sm font-medium text-[#0F172A]">No requests recorded yet</p>
                <p className="mt-1 text-xs text-[#64748B]">
                  API calls executed by the application will appear here automatically.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#E2E8F0]">
                {recentLogs.map((entry) => (
                  <li key={entry.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="rounded bg-[#F1F5F9] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#0F172A]">
                        {entry.method}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-mono text-xs text-[#0F172A]">{entry.endpoint}</p>
                        <p className="text-[11px] text-[#64748B]">
                          {entry.mode === 'demo' ? 'DEMO' : 'REAL'} • {formatTimestamp(entry.timestamp)}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          entry.state === 'success'
                            ? 'bg-[#16A34A]/10 text-[#16A34A]'
                            : entry.state === 'error'
                            ? 'bg-[#DC2626]/10 text-[#DC2626]'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {entry.statusCode ?? (entry.state === 'pending' ? 'PENDING' : 'ERR')}
                      </span>
                      {entry.durationMs !== null && (
                        <span className="w-12 text-right font-mono text-[11px] text-[#64748B]">
                          {entry.durationMs}ms
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

