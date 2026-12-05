// src/services/apiLogStore.js — JavaScript / Real-Time API Monitor Event Store / Browser
import { maskSensitiveData } from '../utils/sanitize.js';

const MAX_LOGS = 80;
let logs = [];
const listeners = new Set();

function notify() {
  const snapshot = [...logs];
  listeners.forEach((listener) => listener(snapshot));
}

export function subscribeApiLogs(listener) {
  listeners.add(listener);
  listener([...logs]);
  return () => {
    listeners.delete(listener);
  };
}

export function getApiLogs() {
  return [...logs];
}

export function clearApiLogs() {
  logs = [];
  notify();
}

export function createPendingLog({ baseUrl, endpoint, method, requestBody, mode }) {
  const id = `req_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const entry = {
    id,
    timestamp: new Date().toISOString(),
    mode,
    baseUrl,
    endpoint,
    method: method.toUpperCase(),
    state: 'pending', // pending | success | error
    statusCode: null,
    durationMs: null,
    requestBody: requestBody !== undefined ? maskSensitiveData(requestBody) : null,
    responseBody: null,
    errorMessage: null,
    errorCode: null,
  };
  logs = [entry, ...logs].slice(0, MAX_LOGS);
  notify();
  return id;
}

export function resolveApiLog(id, { state, statusCode, durationMs, responseBody, errorMessage, errorCode }) {
  logs = logs.map((item) => {
    if (item.id !== id) return item;
    return {
      ...item,
      state,
      statusCode: statusCode ?? null,
      durationMs: Math.round(durationMs),
      responseBody: responseBody !== undefined && responseBody !== null ? maskSensitiveData(responseBody) : null,
      errorMessage: errorMessage || null,
      errorCode: errorCode || null,
    };
  });
  notify();
}

