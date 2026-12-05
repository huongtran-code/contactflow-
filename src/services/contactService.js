// src/services/contactService.js — JavaScript / Contact CRUD Service / Browser
import { apiRequest } from './api.js';
import { loadConfig } from '../utils/config.js';

function normalizeContactItem(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    id: raw.id ?? '',
    fullName: raw.fullName ?? '',
    email: raw.email ?? '',
    phone: raw.phone ?? '',
    message: raw.message ?? '',
  };
}

function extractContactList(payload) {
  if (Array.isArray(payload)) {
    return payload.map(normalizeContactItem).filter(Boolean);
  }
  if (payload && Array.isArray(payload.data)) {
    return payload.data.map(normalizeContactItem).filter(Boolean);
  }
  if (payload && Array.isArray(payload.contacts)) {
    return payload.contacts.map(normalizeContactItem).filter(Boolean);
  }
  return [];
}

function extractSingleContact(payload) {
  if (!payload || typeof payload !== 'object') return null;
  if (payload.data && typeof payload.data === 'object' && !Array.isArray(payload.data)) {
    return normalizeContactItem(payload.data);
  }
  return normalizeContactItem(payload);
}

export async function getContacts(configOverride = null) {
  const res = await apiRequest({
    method: 'GET',
    endpoint: '',
    configOverride,
  });

  return {
    contacts: extractContactList(res.data),
    statusCode: res.statusCode,
    durationMs: res.durationMs,
    mode: res.mode,
  };
}

export async function createContact(payload, configOverride = null) {
  const requestBody = {
    fullName: payload.fullName,
    email: payload.email,
    phone: payload.phone,
    message: payload.message ?? '',
  };

  const res = await apiRequest({
    method: 'POST',
    endpoint: '',
    data: requestBody,
    configOverride,
  });

  return {
    contact: extractSingleContact(res.data),
    statusCode: res.statusCode,
    durationMs: res.durationMs,
    mode: res.mode,
  };
}

export async function updateContact(id, payload, configOverride = null) {
  const config = configOverride ? { ...loadConfig(), ...configOverride } : loadConfig();
  const method = config.updateMethod === 'PATCH' ? 'PATCH' : 'PUT';

  const requestBody = {
    fullName: payload.fullName,
    email: payload.email,
    phone: payload.phone,
    message: payload.message ?? '',
  };

  const res = await apiRequest({
    method,
    endpoint: `/${encodeURIComponent(id)}`,
    data: requestBody,
    configOverride: config,
  });

  return {
    contact: extractSingleContact(res.data),
    statusCode: res.statusCode,
    durationMs: res.durationMs,
    mode: res.mode,
  };
}

export async function deleteContact(id, configOverride = null) {
  const res = await apiRequest({
    method: 'DELETE',
    endpoint: `/${encodeURIComponent(id)}`,
    configOverride,
  });

  return {
    result: res.data,
    statusCode: res.statusCode,
    durationMs: res.durationMs,
    mode: res.mode,
  };
}

export async function checkApiHealth(configOverride = null) {
  return getContacts(configOverride);
}

