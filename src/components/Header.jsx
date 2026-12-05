// src/components/Header.jsx — JavaScript / Top Header with Breadcrumb & API Status / React
import { ChevronRight, Menu, RefreshCw } from 'lucide-react';

const PAGE_LABELS = {
  dashboard: 'Dashboard',
  contacts: 'Contacts',
  monitor: 'API Monitor',
  docs: 'Documentation',
  settings: 'Settings',
};

export default function Header({
  activePage,
  mode,
  connectionStatus,
  lastLatencyMs,
  onOpenMenu,
  onNavigate,
  onRefresh,
  isRefreshing,
}) {
  const pageTitle = PAGE_LABELS[activePage] || 'Dashboard';

  const statusConfig = {
    connected: {
      dot: 'bg-[#16A34A]',
      pill: 'border-[#16A34A]/25 bg-[#16A34A]/10 text-[#16A34A]',
      label: mode === 'demo' ? 'Demo API Connected' : 'Real API Connected',
    },
    error: {
      dot: 'bg-[#DC2626]',
      pill: 'border-[#DC2626]/25 bg-[#DC2626]/10 text-[#DC2626]',
      label: mode === 'demo' ? 'Demo API Error' : 'Real API Disconnected',
    },
    checking: {
      dot: 'bg-amber-500 animate-pulse',
      pill: 'border-amber-300 bg-amber-50 text-amber-700',
      label: 'Checking API...',
    },
  };

  const statusInfo = statusConfig[connectionStatus] || statusConfig.checking;

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#E2E8F0] bg-[#FFFFFF]/95 px-4 sm:px-6 backdrop-blur-xs">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMenu}
          className="lg:hidden rounded-lg border border-[#E2E8F0] p-2 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="hover:text-[#2563EB] transition-colors"
            >
              ContactFlow
            </button>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate font-medium text-[#0F172A]">{pageTitle}</span>
          </div>
          <h1 className="text-base sm:text-lg font-semibold text-[#0F172A] leading-tight truncate">
            {pageTitle}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          title="Test / Refresh API Connection"
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition-opacity hover:opacity-90 disabled:opacity-60 ${statusInfo.pill}`}
        >
          <span className={`h-2 w-2 rounded-full ${statusInfo.dot}`} />
          <span className="hidden sm:inline">{statusInfo.label}</span>
          <span className="sm:hidden">{connectionStatus === 'connected' ? 'Online' : connectionStatus === 'error' ? 'Offline' : '...'}</span>
          {connectionStatus === 'connected' && lastLatencyMs !== null && (
            <span className="hidden md:inline text-[11px] opacity-80">({lastLatencyMs} ms)</span>
          )}
          <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
        </button>

        <div className="h-6 w-px bg-[#E2E8F0] hidden sm:block" />

        <div className="flex items-center gap-2.5" title="Demo Support Engineer Profile">
          <div className="hidden md:block text-right">
            <p className="text-xs font-semibold text-[#0F172A] leading-tight">Support Engineer</p>
            <p className="text-[11px] text-[#64748B] leading-tight">Demo Profile</p>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2563EB] text-xs font-semibold text-white ring-2 ring-[#2563EB]/15">
            SE
          </div>
        </div>
      </div>
    </header>
  );
}

