// src/hooks/useContacts.js — JavaScript / Contact State & CRUD Hook / Browser
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createContact,
  deleteContact,
  getContacts,
  updateContact,
} from '../services/contactService';
import { resetDemoContacts } from '../services/mockApi';

export function useContacts(config) {
  const [contacts, setContacts] = useState([]);
  const [dataSourceMode, setDataSourceMode] = useState(config.mode);
  const [isLoading, setIsLoading] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('checking'); // checking | connected | error
  const [lastUpdatedAt, setLastUpdatedAt] = useState(null);
  const [lastLatencyMs, setLastLatencyMs] = useState(null);
  const requestCounterRef = useRef(0);

  const fetchContacts = useCallback(
    async (overrideCfg = null) => {
      const effectiveCfg = overrideCfg || config;
      const reqSeq = ++requestCounterRef.current;

      setIsLoading(true);
      setError(null);
      setConnectionStatus('checking');

      // Strictly prevent mixing contacts across REAL API and DEMO MODE
      setContacts((prev) => (effectiveCfg.mode !== dataSourceMode ? [] : prev));

      try {
        const result = await getContacts(effectiveCfg);
        if (reqSeq !== requestCounterRef.current) return null;

        setContacts(result.contacts);
        setDataSourceMode(effectiveCfg.mode);
        setConnectionStatus('connected');
        setLastUpdatedAt(new Date().toISOString());
        setLastLatencyMs(result.durationMs);
        return result;
      } catch (err) {
        if (reqSeq !== requestCounterRef.current) return null;

        // Clear stale rows if mode changed or real API is down so fake data never poses as live data
        setContacts([]);
        setDataSourceMode(effectiveCfg.mode);
        setError(err);
        setConnectionStatus('error');
        return null;
      } finally {
        if (reqSeq === requestCounterRef.current) {
          setIsLoading(false);
        }
      }
    },
    [config, dataSourceMode]
  );

  // Re-fetch cleanly whenever mode, base URL, or error simulation config changes
  useEffect(() => {
    setContacts([]);
    setLastUpdatedAt(null);
    setLastLatencyMs(null);
    fetchContacts(config);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.mode, config.apiBaseUrl, config.demoErrorSimulation]);

  const addContact = useCallback(
    async (payload) => {
      setIsMutating(true);
      try {
        const res = await createContact(payload, config);
        if (res.contact && res.contact.id !== '') {
          setContacts((prev) => [res.contact, ...prev]);
        } else {
          await fetchContacts(config);
        }
        setConnectionStatus('connected');
        setLastUpdatedAt(new Date().toISOString());
        setLastLatencyMs(res.durationMs);
        return res;
      } finally {
        setIsMutating(false);
      }
    },
    [config, fetchContacts]
  );

  const editContact = useCallback(
    async (id, payload) => {
      setIsMutating(true);
      try {
        const res = await updateContact(id, payload, config);
        if (res.contact && res.contact.id !== '') {
          setContacts((prev) =>
            prev.map((item) => (String(item.id) === String(id) ? res.contact : item))
          );
        } else {
          await fetchContacts(config);
        }
        setConnectionStatus('connected');
        setLastUpdatedAt(new Date().toISOString());
        setLastLatencyMs(res.durationMs);
        return res;
      } finally {
        setIsMutating(false);
      }
    },
    [config, fetchContacts]
  );

  const removeContact = useCallback(
    async (id) => {
      setIsMutating(true);
      try {
        const res = await deleteContact(id, config);
        setContacts((prev) => prev.filter((item) => String(item.id) !== String(id)));
        setConnectionStatus('connected');
        setLastUpdatedAt(new Date().toISOString());
        setLastLatencyMs(res.durationMs);
        return res;
      } finally {
        setIsMutating(false);
      }
    },
    [config]
  );

  const restoreDemoSeed = useCallback(async () => {
    if (config.mode !== 'demo') return;
    resetDemoContacts();
    await fetchContacts(config);
  }, [config, fetchContacts]);

  return {
    contacts,
    dataSourceMode,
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
  };
}

