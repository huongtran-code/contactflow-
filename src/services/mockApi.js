// src/services/mockApi.js — JavaScript / Isolated Demo Mode Mock API / Browser
import { ApiClientError, createInvalidJsonError, normalizeHttpStatusError } from '../utils/errorHandler.js';

const DEMO_STORAGE_KEY = 'contactflow_demo_contacts_v1';

const SEED_CONTACTS = [
  {
    id: 101,
    fullName: 'Nguyen Minh Anh',
    email: 'minhanh.nguyen@acme-support.vn',
    phone: '+84 901 234 567',
    message: 'Requesting SLA escalation matrix for tier-2 ticket routing.',
  },
  {
    id: 102,
    fullName: 'Tran Quoc Bao',
    email: 'quocbao.tran@cloudops.io',
    phone: '+84 912 876 543',
    message: 'Webhook endpoint returning intermittent 502 errors during peak traffic.',
  },
  {
    id: 103,
    fullName: 'Le Thu Ha',
    email: 'thuha.le@fintechdemo.vn',
    phone: '+84 983 456 120',
    message: 'Need onboarding documentation and sandbox API credentials.',
  },
  {
    id: 104,
    fullName: 'Pham Gia Huy',
    email: 'giahuy.pham@retailhub.vn',
    phone: '+84 938 221 908',
    message: 'Follow-up on SSL certificate renewal schedule for production API.',
  },
];

function readDemoStore() {
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(SEED_CONTACTS));
      return [...SEED_CONTACTS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...SEED_CONTACTS];
  } catch {
    return [...SEED_CONTACTS];
  }
}

function writeDemoStore(items) {
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota issues
  }
}

export function resetDemoContacts() {
  writeDemoStore(SEED_CONTACTS);
  return [...SEED_CONTACTS];
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function applyDemoErrorSimulation(simulation, timeoutMs) {
  switch (simulation) {
    case '400':
      throw normalizeHttpStatusError(400, {
        error: 'Bad Request',
        message: 'Simulated 400 validation failure from Demo Mock API.',
      });
    case '401':
      throw normalizeHttpStatusError(401, {
        error: 'Unauthorized',
        message: 'Simulated 401 missing or expired authorization token.',
      });
    case '403':
      throw normalizeHttpStatusError(403, {
        error: 'Forbidden',
        message: 'Simulated 403 insufficient permissions for this resource.',
      });
    case '404':
      throw normalizeHttpStatusError(404, {
        error: 'Not Found',
        message: 'Simulated 404 contact resource not found.',
      });
    case '500':
      throw normalizeHttpStatusError(500, {
        error: 'Internal Server Error',
        message: 'Simulated 500 internal server error.',
      });
    case 'network':
      throw new ApiClientError({
        statusCode: null,
        code: 'NETWORK_ERROR',
        category: 'NETWORK_ERROR',
        userMessage: 'Network Error: Simulated network outage or CORS block in Demo Mode.',
        responsePreview: null,
      });
    case 'no_response':
      throw new ApiClientError({
        statusCode: null,
        code: 'API_NO_RESPONSE',
        category: 'NETWORK_ERROR',
        userMessage: 'API Not Responding: Simulated upstream service drop with no response received.',
        responsePreview: null,
      });
    case 'timeout':
      await wait(Math.min(timeoutMs, 1200));
      throw new ApiClientError({
        statusCode: null,
        code: 'REQUEST_TIMEOUT',
        category: 'TIMEOUT',
        userMessage: `Request Timeout: Simulated timeout after ${timeoutMs}ms threshold in Demo Mode.`,
        responsePreview: null,
      });
    case 'invalid_json':
      throw createInvalidJsonError('<html><head><title>502 Bad Gateway</title></head><body>nginx</body></html>');
    default:
      return;
  }
}

export async function executeMockRequest({ method, endpoint, body, config }) {
  const delay = Math.max(0, Number(config.demoLatencyMs) || 0);
  if (delay > 0) {
    await wait(delay);
  }

  if (config.demoErrorSimulation && config.demoErrorSimulation !== 'none') {
    await applyDemoErrorSimulation(config.demoErrorSimulation, config.timeoutMs);
  }

  const normalizedMethod = method.toUpperCase();
  const cleanEndpoint = endpoint.replace(/^\/+/, '');
  const contacts = readDemoStore();

  // Collection endpoints: "" or "/"
  if (!cleanEndpoint) {
    if (normalizedMethod === 'GET') {
      return {
        statusCode: 200,
        data: contacts,
      };
    }

    if (normalizedMethod === 'POST') {
      if (!body || !String(body.fullName || '').trim() || !String(body.email || '').trim()) {
        throw normalizeHttpStatusError(400, {
          error: 'Bad Request',
          message: 'fullName and email are required fields.',
        });
      }

      const maxId = contacts.reduce((max, item) => {
        const numeric = Number(item.id);
        return Number.isFinite(numeric) ? Math.max(max, numeric) : max;
      }, 100);

      const created = {
        id: maxId + 1,
        fullName: String(body.fullName).trim(),
        email: String(body.email).trim(),
        phone: String(body.phone || '').trim(),
        message: String(body.message || '').trim(),
      };

      const nextList = [created, ...contacts];
      writeDemoStore(nextList);

      return {
        statusCode: 201,
        data: created,
      };
    }
  }

  // Item endpoints: "/{id}"
  const idParam = decodeURIComponent(cleanEndpoint);
  const index = contacts.findIndex((item) => String(item.id) === idParam);

  if (index === -1) {
    throw normalizeHttpStatusError(404, {
      error: 'Not Found',
      message: `Contact with id "${idParam}" does not exist in Demo Mode storage.`,
    });
  }

  if (normalizedMethod === 'GET') {
    return {
      statusCode: 200,
      data: contacts[index],
    };
  }

  if (normalizedMethod === 'PUT' || normalizedMethod === 'PATCH') {
    if (!body || !String(body.fullName || '').trim() || !String(body.email || '').trim()) {
      throw normalizeHttpStatusError(400, {
        error: 'Bad Request',
        message: 'fullName and email are required to update a contact.',
      });
    }

    const updated = {
      id: contacts[index].id,
      fullName: String(body.fullName).trim(),
      email: String(body.email).trim(),
      phone: String(body.phone || '').trim(),
      message: String(body.message || '').trim(),
    };

    const nextList = [...contacts];
    nextList[index] = updated;
    writeDemoStore(nextList);

    return {
      statusCode: 200,
      data: updated,
    };
  }

  if (normalizedMethod === 'DELETE') {
    const removed = contacts[index];
    const nextList = contacts.filter((_, i) => i !== index);
    writeDemoStore(nextList);

    return {
      statusCode: 200,
      data: {
        deleted: true,
        id: removed.id,
      },
    };
  }

  throw normalizeHttpStatusError(400, {
    error: 'Bad Request',
    message: `Unsupported method ${normalizedMethod} for endpoint /${cleanEndpoint}.`,
  });
}

