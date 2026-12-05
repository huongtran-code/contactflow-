// src/utils/sanitize.js — JavaScript / Sensitive Data Redaction / Browser
const SENSITIVE_KEYS = [
  'authorization',
  'token',
  'access_token',
  'refresh_token',
  'password',
  'passwd',
  'secret',
  'apikey',
  'api_key',
  'cookie',
  'set-cookie',
  'x-api-key',
  'privatekey',
  'stack',
  'stacktrace',
];

function isSensitiveKey(key) {
  const normalized = String(key).toLowerCase().replace(/[\s-]/g, '');
  return SENSITIVE_KEYS.some((k) => normalized.includes(k.replace(/[-_]/g, '')));
}

export function maskSensitiveData(value, depth = 0) {
  if (depth > 6) return '[Truncated]';
  if (value === null || value === undefined) return value;

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (/^bearer\s+/i.test(trimmed)) return 'Bearer [REDACTED]';
    if (trimmed.length > 2000) return `${trimmed.slice(0, 2000)}... [truncated]`;
    return value;
  }

  if (Array.isArray(value)) {
    return value.slice(0, 100).map((item) => maskSensitiveData(item, depth + 1));
  }

  if (typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (isSensitiveKey(k)) {
        out[k] = '[REDACTED]';
      } else {
        out[k] = maskSensitiveData(v, depth + 1);
      }
    }
    return out;
  }

  return value;
}

export function safeJsonPreview(value) {
  if (value === undefined || value === null || value === '') return null;
  try {
    return JSON.stringify(maskSensitiveData(value), null, 2);
  } catch {
    return String(value);
  }
}

