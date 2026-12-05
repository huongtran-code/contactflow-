// src/services/api.js — JavaScript / Axios HTTP Client & Request Monitor / Browser
import axios from 'axios';
import { loadConfig } from '../utils/config.js';
import { createInvalidJsonError, normalizeAxiosError } from '../utils/errorHandler.js';
import { createPendingLog, resolveApiLog } from './apiLogStore.js';
import { executeMockRequest } from './mockApi.js';

function parseResponseDataSafely(rawData, contentTypeHeader) {
  if (rawData === '' || rawData === null || rawData === undefined) {
    return null;
  }

  if (typeof rawData === 'object') {
    return rawData;
  }

  if (typeof rawData === 'string') {
    const trimmed = rawData.trim();
    if (!trimmed) return null;

    // Detect HTML or invalid JSON payloads cleanly
    const contentType = String(contentTypeHeader || '').toLowerCase();
    if (contentType.includes('text/html') || trimmed.startsWith('<')) {
      throw createInvalidJsonError(trimmed);
    }

    try {
      return JSON.parse(trimmed);
    } catch {
      throw createInvalidJsonError(trimmed);
    }
  }

  return rawData;
}

export async function apiRequest({ method = 'GET', endpoint = '', data = undefined, configOverride = null }) {
  const config = configOverride ? { ...loadConfig(), ...configOverride } : loadConfig();
  const normalizedMethod = method.toUpperCase();
  const normalizedEndpoint = endpoint ? (endpoint.startsWith('/') ? endpoint : `/${endpoint}`) : '';
  const displayBaseUrl = config.mode === 'demo' ? 'mock://demo.contactflow.local/api/contacts' : config.apiBaseUrl;
  const displayEndpoint = `/api/contacts${normalizedEndpoint}`;

  const logId = createPendingLog({
    baseUrl: displayBaseUrl,
    endpoint: displayEndpoint,
    method: normalizedMethod,
    requestBody: data,
    mode: config.mode,
  });

  const startedAt = performance.now();

  try {
    let statusCode;
    let parsedData;

    if (config.mode === 'demo') {
      const mockRes = await executeMockRequest({
        method: normalizedMethod,
        endpoint: normalizedEndpoint,
        body: data,
        config,
      });
      statusCode = mockRes.statusCode;
      parsedData = mockRes.data;
    } else {
      const targetUrl = `${config.apiBaseUrl}${normalizedEndpoint}`;
      const response = await axios.request({
        url: targetUrl,
        method: normalizedMethod,
        data,
        timeout: config.timeoutMs,
        headers: {
          Accept: 'application/json',
          ...(data !== undefined ? { 'Content-Type': 'application/json' } : {}),
        },
        // Keep raw text so we explicitly catch Invalid JSON / HTML gateway pages
        transformResponse: [(raw) => raw],
      });

      statusCode = response.status;
      parsedData = parseResponseDataSafely(response.data, response.headers?.['content-type']);
    }

    const durationMs = performance.now() - startedAt;

    resolveApiLog(logId, {
      state: 'success',
      statusCode,
      durationMs,
      responseBody: parsedData,
      errorMessage: null,
      errorCode: null,
    });

    return {
      data: parsedData,
      statusCode,
      durationMs: Math.round(durationMs),
      mode: config.mode,
    };
  } catch (err) {
    const durationMs = performance.now() - startedAt;
    const normalizedError = normalizeAxiosError(err);

    resolveApiLog(logId, {
      state: 'error',
      statusCode: normalizedError.statusCode,
      durationMs,
      responseBody: normalizedError.responsePreview,
      errorMessage: normalizedError.userMessage,
      errorCode: normalizedError.code,
    });

    throw normalizedError;
  }
}

