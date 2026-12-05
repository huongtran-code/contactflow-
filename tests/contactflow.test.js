// tests/contactflow.test.js — JavaScript / Node Built-in Test Runner / ContactFlow Service & Util Tests
import { beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';

// Minimal localStorage shim for isolated browser-module execution in Node CI
const memoryStorage = new Map();
globalThis.window = {
  localStorage: {
    getItem: (key) => (memoryStorage.has(key) ? memoryStorage.get(key) : null),
    setItem: (key, value) => memoryStorage.set(key, String(value)),
    removeItem: (key) => memoryStorage.delete(key),
    clear: () => memoryStorage.clear(),
  },
};

const { validateContactForm } = await import('../src/utils/validation.js');
const { maskSensitiveData } = await import('../src/utils/sanitize.js');
const { normalizeAxiosError } = await import('../src/utils/errorHandler.js');
const {
  getContacts,
  createContact,
  updateContact,
  deleteContact,
} = await import('../src/services/contactService.js');
const { resetDemoContacts } = await import('../src/services/mockApi.js');
const { clearApiLogs, getApiLogs } = await import('../src/services/apiLogStore.js');

const BASE_DEMO_CONFIG = {
  mode: 'demo',
  apiBaseUrl: 'https://lamir.vn/api/contacts',
  timeoutMs: 8000,
  updateMethod: 'PUT',
  demoLatencyMs: 0,
  demoErrorSimulation: 'none',
};

describe('ContactFlow — Form Validation', () => {
  it('rejects missing fullName, invalid email, and short phone while allowing optional message', () => {
    const result = validateContactForm({
      fullName: '   ',
      email: 'not-an-email',
      phone: '12345',
      message: '',
    });

    assert.equal(result.isValid, false);
    assert.ok(result.errors.fullName);
    assert.ok(result.errors.email);
    assert.ok(result.errors.phone);
    assert.equal(result.errors.message, undefined);
  });

  it('accepts valid contact input and trims whitespace cleanly', () => {
    const result = validateContactForm({
      fullName: '  Do Thanh Tung  ',
      email: ' tung.do@qa-support.vn ',
      phone: '+84 909 111 222',
      message: '',
    });

    assert.equal(result.isValid, true);
    assert.deepEqual(result.sanitizedPayload, {
      fullName: 'Do Thanh Tung',
      email: 'tung.do@qa-support.vn',
      phone: '+84 909 111 222',
      message: '',
    });
  });
});

describe('ContactFlow — Sensitive Field Redaction', () => {
  it('masks tokens, authorization headers, api keys, passwords, and stack traces', () => {
    const redacted = maskSensitiveData({
      authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.secret',
      token: 'tok_live_123456',
      fullName: 'Nguyen Minh Anh',
      nested: {
        apiKey: 'key_987654321',
        password: 'super-secret-password',
        stack: 'Error: boom\n    at handler.js:12:4',
      },
    });

    assert.equal(redacted.authorization, '[REDACTED]');
    assert.equal(redacted.token, '[REDACTED]');
    assert.equal(redacted.fullName, 'Nguyen Minh Anh');
    assert.equal(redacted.nested.apiKey, '[REDACTED]');
    assert.equal(redacted.nested.password, '[REDACTED]');
    assert.equal(redacted.nested.stack, '[REDACTED]');
  });
});

describe('ContactFlow — Demo Mode CRUD & API Monitor Telemetry', () => {
  beforeEach(() => {
    memoryStorage.clear();
    resetDemoContacts();
    clearApiLogs();
  });

  it('executes full GET -> POST -> PUT -> PATCH -> DELETE -> GET lifecycle and records exact logs', async () => {
    const initial = await getContacts(BASE_DEMO_CONFIG);
    assert.equal(initial.statusCode, 200);
    assert.equal(initial.contacts.length, 4);

    const created = await createContact(
      {
        fullName: 'Do Thanh Tung',
        email: 'tung.do@qa-support.vn',
        phone: '+84 909 111 222',
        message: 'Initial CI note',
      },
      BASE_DEMO_CONFIG
    );
    assert.equal(created.statusCode, 201);
    assert.equal(created.contact.id, 105);

    const updatedPut = await updateContact(
      105,
      {
        fullName: 'Do Thanh Tung',
        email: 'tung.do@qa-support.vn',
        phone: '+84 909 111 222',
        message: 'Updated via PUT',
      },
      BASE_DEMO_CONFIG
    );
    assert.equal(updatedPut.statusCode, 200);
    assert.equal(updatedPut.contact.message, 'Updated via PUT');

    const updatedPatch = await updateContact(
      105,
      {
        fullName: 'Do Thanh Tung',
        email: 'tung.do@qa-support.vn',
        phone: '+84 909 111 222',
        message: 'Updated via PATCH',
      },
      { ...BASE_DEMO_CONFIG, updateMethod: 'PATCH' }
    );
    assert.equal(updatedPatch.statusCode, 200);
    assert.equal(updatedPatch.contact.message, 'Updated via PATCH');

    const deleted = await deleteContact(105, BASE_DEMO_CONFIG);
    assert.equal(deleted.statusCode, 200);
    assert.equal(deleted.result.deleted, true);

    const afterDelete = await getContacts(BASE_DEMO_CONFIG);
    assert.equal(afterDelete.contacts.length, 4);

    const logs = getApiLogs();
    assert.equal(logs.length, 6);
    assert.deepEqual(
      logs.map((l) => l.method),
      ['GET', 'DELETE', 'PATCH', 'PUT', 'POST', 'GET']
    );
  });
});

describe('ContactFlow — Error Handling & HTML 502 Normalization', () => {
  beforeEach(() => {
    memoryStorage.clear();
    resetDemoContacts();
    clearApiLogs();
  });

  const scenarios = [
    { sim: '400', expectedStatus: 400 },
    { sim: '401', expectedStatus: 401 },
    { sim: '403', expectedStatus: 403 },
    { sim: '404', expectedStatus: 404 },
    { sim: '500', expectedStatus: 500 },
    { sim: 'network', expectedStatus: null },
    { sim: 'timeout', expectedStatus: null },
    { sim: 'invalid_json', expectedStatus: 200 },
    { sim: 'no_response', expectedStatus: null },
  ];

  for (const { sim, expectedStatus } of scenarios) {
    it(`normalizes simulated error scenario "${sim}" without leaking stack traces`, async () => {
      let caught = null;
      try {
        await getContacts({
          ...BASE_DEMO_CONFIG,
          demoErrorSimulation: sim,
          timeoutMs: 50,
        });
      } catch (err) {
        caught = err;
      }

      assert.ok(caught, `Expected error for scenario ${sim}`);
      assert.equal(caught.statusCode, expectedStatus);
      assert.ok(typeof caught.userMessage === 'string' && caught.userMessage.length > 0);
      assert.equal(/\n\s*at\s/.test(caught.userMessage), false);
    });
  }

  it('normalizes an Axios nginx HTML 502 Bad Gateway response safely without JSON.parse crash', () => {
    const axiosLike502 = {
      response: {
        status: 502,
        headers: { 'content-type': 'text/html' },
        data: '<html><head><title>502 Bad Gateway</title></head><body>nginx/1.24.0</body></html>',
      },
    };

    const normalized = normalizeAxiosError(axiosLike502);
    assert.equal(normalized.statusCode, 502);
    assert.equal(normalized.code, 'BAD_GATEWAY');
    assert.match(normalized.userMessage, /502 Bad Gateway/i);
  });
});

