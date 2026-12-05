// src/components/Sidebar.jsx — JavaScript / Responsive SaaS Navigation Sidebar / React
import {
  Activity,
  BookOpen,
  LayoutDashboard,
  Settings,
  Users,
  X,
  Database,
  Globe,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'contacts', label: 'Contacts', icon: Users },
  { id: 'monitor', label: 'API Monitor', icon: Activity },
  { id: 'docs', label: 'Documentation', icon: BookOpen },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ activePage, onNavigate, mode, isOpen, onClose, logCount }) {
  const navContent = (
    <div className="flex h-full flex-col bg-[#FFFFFF] border-r border-[#E2E8F0]">
      <div className="flex h-16 items-center justify-between px-5 border-b border-[#E2E8F0]">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB] text-white font-semibold text-sm shadow-xs">
            CF
          </div>
          <div>
            <p className="text-sm font-semibold text-[#0F172A] leading-tight">ContactFlow</p>
            <p className="text-[11px] text-[#64748B] leading-tight">Support &amp; API Console</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="lg:hidden rounded-md p-1.5 text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id);
                onClose();
              }}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#2563EB]/10 text-[#2563EB]'
                  : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.id === 'monitor' && logCount > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    isActive
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-[#F1F5F9] text-[#64748B]'
                  }`}
                >
                  {logCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-[#E2E8F0] p-4">
        <div
          className={`rounded-lg border px-3 py-2.5 text-xs ${
            mode === 'demo'
              ? 'border-amber-200 bg-amber-50/70 text-amber-900'
              : 'border-blue-200 bg-blue-50/70 text-blue-900'
          }`}
        >
          <div className="flex items-center gap-2 font-semibold">
            {mode === 'demo' ? (
              <Database className="h-3.5 w-3.5 shrink-0 text-amber-600" />
            ) : (
              <Globe className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
            )}
            <span>{mode === 'demo' ? 'DEMO MODE Active' : 'REAL API Active'}</span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed opacity-85">
            {mode === 'demo'
              ? 'Using isolated in-app Mock API. No real data mixed.'
              : 'Direct Axios calls to configured REST endpoint.'}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 w-64 shadow-xl">{navContent}</div>
        </div>
      )}
    </>
  );
}

