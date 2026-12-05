// src/App.jsx — JavaScript / ContactFlow Main Application Shell / React
import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header';
import ModeBanner from './components/ModeBanner';
import Sidebar from './components/Sidebar';
import Toast from './components/Toast';
import { useApiConfig } from './hooks/useApiConfig';
import { useApiLogs } from './hooks/useApiLogs';
import { useContacts } from './hooks/useContacts';
import ApiMonitorPage from './pages/ApiMonitorPage';
import ContactsPage from './pages/ContactsPage';
import DashboardPage from './pages/DashboardPage';
import DocumentationPage from './pages/DocumentationPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const { config, updateConfig, restoreDefaults } = useApiConfig();
  const { logs, clearLogs } = useApiLogs();
  const {
    contacts,
    isLoading,
    isMutating,
    error,
    connectionStatus,
    lastUpdatedAt,
    lastLatencyMs,
    fetchContacts,
    addContact,
    editContact,
    removeContact,
    restoreDemoSeed,
  } = useContacts(config);

  const showToast = useCallback((nextToast) => {
    setToast(nextToast);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleQuickSwitchMode = useCallback(
    (nextMode) => {
      updateConfig({
        mode: nextMode,
        demoErrorSimulation: 'none',
      });
      showToast({
        type: 'success',
        title: nextMode === 'demo' ? 'Switched to DEMO MODE' : 'Switched to REAL API',
        message:
          nextMode === 'demo'
            ? 'Using isolated Demo Mock API.'
            : `Connecting directly to ${config.apiBaseUrl}`,
      });
    },
    [config.apiBaseUrl, showToast, updateConfig]
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        mode={config.mode}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        logCount={logs.length}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Header
          activePage={activePage}
          mode={config.mode}
          connectionStatus={connectionStatus}
          lastLatencyMs={lastLatencyMs}
          onOpenMenu={() => setMobileMenuOpen(true)}
          onNavigate={setActivePage}
          onRefresh={() => fetchContacts(config)}
          isRefreshing={isLoading}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
          <ModeBanner
            mode={config.mode}
            apiBaseUrl={config.apiBaseUrl}
            demoErrorSimulation={config.demoErrorSimulation}
            connectionStatus={connectionStatus}
            error={error}
            onSwitchMode={handleQuickSwitchMode}
            onOpenSettings={() => setActivePage('settings')}
            onRetry={() => fetchContacts(config)}
          />

          {activePage === 'dashboard' && (
            <DashboardPage
              contacts={contacts}
              mode={config.mode}
              connectionStatus={connectionStatus}
              lastUpdatedAt={lastUpdatedAt}
              lastLatencyMs={lastLatencyMs}
              isLoading={isLoading}
              error={error}
              logs={logs}
              onNavigate={setActivePage}
              onRefresh={() => fetchContacts(config)}
            />
          )}

          {activePage === 'contacts' && (
            <ContactsPage
              contacts={contacts}
              mode={config.mode}
              isLoading={isLoading}
              isMutating={isMutating}
              error={error}
              onRefresh={() => fetchContacts(config)}
              onCreate={addContact}
              onUpdate={editContact}
              onDelete={removeContact}
              onResetDemo={restoreDemoSeed}
              onNotify={showToast}
            />
          )}

          {activePage === 'monitor' && (
            <ApiMonitorPage
              config={config}
              logs={logs}
              onClearLogs={clearLogs}
              onTestConnection={() => fetchContacts(config)}
              isTesting={isLoading}
            />
          )}

          {activePage === 'docs' && <DocumentationPage config={config} />}

          {activePage === 'settings' && (
            <SettingsPage
              config={config}
              onSaveConfig={updateConfig}
              onRestoreDefaults={restoreDefaults}
              onResetDemoData={restoreDemoSeed}
              onNotify={showToast}
            />
          )}
        </main>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

