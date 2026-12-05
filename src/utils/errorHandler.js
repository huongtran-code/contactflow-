// src/utils/errorHandler.js — JavaScript / Normalized HTTP Error Handling / Browser

export class ApiClientError extends Error {
  constructor({
    statusCode = null,
    code = 'UNKNOWN_ERROR',
    userMessage = 'An unexpected error occurred while contacting the API.',
    category = 'UNKNOWN',
    responsePreview = null,
  }) {
    super(userMessage);
    this.name = 'ApiClientError';
    this.statusCode = statusCode;
    this.code = code;
    this.userMessage = userMessage;
    this.category = category;
    this.responsePreview = responsePreview;
  }
}

export function normalizeHttpStatusError(statusCode, rawBody = null) {
  const map = {
    400: {
      code: 'BAD_REQUEST',
      category: 'CLIENT_4XX',
      userMessage: '400 Bad Request: The submitted contact data is invalid. Please review the form fields and try again.',
    },
    401: {
      code: 'UNAUTHORIZED',
      category: 'CLIENT_4XX',
      userMessage: '401 Unauthorized: Authentication is required to access this API endpoint.',
    },
    403: {
      code: 'FORBIDDEN',
      category: 'CLIENT_4XX',
      userMessage: '403 Forbidden: You do not have permission to perform this action on the API.',
    },
    404: {
      code: 'NOT_FOUND',
      category: 'CLIENT_4XX',
      userMessage: '404 Not Found: The requested contact or API endpoint could not be found.',
    },
    500: {
      code: 'INTERNAL_SERVER_ERROR',
      category: 'SERVER_5XX',
      userMessage: '500 Internal Server Error: The API server encountered an unexpected error. Please retry later.',
    },
    502: {
      code: 'BAD_GATEWAY',
      category: 'SERVER_5XX',
      userMessage: '502 Bad Gateway: The upstream API service is unreachable or currently stopped behind the gateway.',
    },
    503: {
      code: 'SERVICE_UNAVAILABLE',
      category: 'SERVER_5XX',
      userMessage: '503 Service Unavailable: The API service is temporarily unavailable.',
    },
    504: {
      code: 'GATEWAY_TIMEOUT',
      category: 'TIMEOUT',
      userMessage: '504 Gateway Timeout: The gateway did not receive a timely response from the upstream API.',
    },
  };

  const entry = map[statusCode] || {
    code: statusCode >= 500 ? 'SERVER_ERROR' : 'HTTP_ERROR',
    category: statusCode >= 500 ? 'SERVER_5XX' : 'CLIENT_4XX',
    userMessage: `HTTP ${statusCode}: The API request could not be completed.`,
  };

  // Use clean server message if it is safe, short, and non-sensitive
  let refinedMessage = entry.userMessage;
  if (
    rawBody &&
    typeof rawBody === 'object' &&
    typeof rawBody.message === 'string' &&
    rawBody.message.trim().length > 0 &&
    rawBody.message.trim().length <= 180
  ) {
    refinedMessage = `${statusCode}: ${rawBody.message.trim()}`;
  }

  return new ApiClientError({
    statusCode,
    code: entry.code,
    category: entry.category,
    userMessage: refinedMessage,
    responsePreview: rawBody,
  });
}

export function normalizeAxiosError(error) {
  if (error instanceof ApiClientError) {
    return error;
  }

  // Timeout check (Axios ECONNABORTED / ETIMEDOUT)
  if (error?.code === 'ECONNABORTED' || error?.code === 'ETIMEDOUT' || /timeout/i.test(error?.message || '')) {
    return new ApiClientError({
      statusCode: null,
      code: 'REQUEST_TIMEOUT',
      category: 'TIMEOUT',
      userMessage: 'Request Timeout: The API took too long to respond within the configured timeout limit.',
      responsePreview: null,
    });
  }

  // Server responded with a status code
  if (error?.response) {
    const status = error.response.status;
    const rawData = error.response.data;
    const contentType = String(error.response.headers?.['content-type'] || '').toLowerCase();

    if (typeof rawData === 'string' && (contentType.includes('text/html') || rawData.trim().startsWith('<'))) {
      return normalizeHttpStatusError(status, {
        notice: 'Non-JSON HTML error response received from server/proxy.',
        contentType: contentType || 'text/html',
      });
    }

    return normalizeHttpStatusError(status, rawData);
  }

  // Request sent but no response received (CORS blocked, offline, DNS failure, upstream refused)
  if (error?.request) {
    return new ApiClientError({
      statusCode: null,
      code: 'NETWORK_OR_NO_RESPONSE',
      category: 'NETWORK_ERROR',
      userMessage:
        'Network Error / API Not Responding: Unable to reach the API server. This can happen when the server is down, returning a 502 without CORS headers, or blocking browser origins.',
      responsePreview: null,
    });
  }

  return new ApiClientError({
    statusCode: null,
    code: 'NETWORK_ERROR',
    category: 'NETWORK_ERROR',
    userMessage: 'Network Error: Could not complete the HTTP request. Please verify your API URL and network connection.',
    responsePreview: null,
  });
}

export function createInvalidJsonError(rawSnippet = '') {
  return new ApiClientError({
    statusCode: 200,
    code: 'INVALID_JSON',
    category: 'INVALID_JSON',
    userMessage: 'Invalid JSON Response: The server responded with non-JSON content that cannot be parsed as contact data.',
    responsePreview: {
      notice: 'Failed to parse JSON payload.',
      snippet: typeof rawSnippet === 'string' ? rawSnippet.slice(0, 200) : null,
    },
  });
}

