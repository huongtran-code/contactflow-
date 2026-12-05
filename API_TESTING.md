# API Testing Documentation – ContactFlow

> **Document Version:** 1.0
> **Last Verified:** 2026-12-05 (UTC+7)
> **Postman Collection:** [ContactFlow.postman_collection.json](./ContactFlow.postman_collection.json)

---

## 1. API Base URL & Modes

| Mode | Base URL | Verification Status (2026-12-05) |
|---|---|---|
| **REAL API** | `https://lamir.vn/api/contacts` | **Unavailable (`502 Bad Gateway`)** — DNS (`14.224.210.249`) & TLSv1.3 healthy, root `https://lamir.vn/` returns `200 OK`, but upstream backend behind `/api/*` is down (`nginx/1.24.0`). |
| **DEMO MODE** | `mock://demo.contactflow.local/api/contacts` | **Verified (`PASS`)** — In-app isolated Mock API implementing full CRUD and error simulation without modifying the JSON contract. |

---

## 2. Standard Request Headers

```http
Accept: application/json
Content-Type: application/json
```

> `Content-Type: application/json` is attached automatically by `src/services/api.js` on requests carrying a body (`POST`, `PUT`, `PATCH`). Sensitive headers (such as `Authorization`, `X-API-Key`, `Cookie`) are automatically redacted as `[REDACTED]` if ever present in API Monitor logs.

---

## 3. Endpoint Specification & Test Matrix

| # | HTTP Method | Endpoint | Purpose | Expected Success Code | Live API Observed (2026-12-05) | Demo Mode Verified |
|---|---|---|---|---|---|---|
| 1 | `GET` | `/api/contacts` | Retrieve all contacts | `200 OK` | `502 Bad Gateway` (`text/html`) | `200 OK` (`PASS`) |
| 2 | `GET` | `/api/contacts/{id}` | Retrieve single contact by ID | `200 OK` | `502 Bad Gateway` (`text/html`) | `200 OK` (`PASS`) |
| 3 | `POST` | `/api/contacts` | Create a new contact | `201 Created` | `502 Bad Gateway` (`text/html`) | `201 Created` (`PASS`) |
| 4 | `PUT` | `/api/contacts/{id}` | Full update of existing contact | `200 OK` | `502 Bad Gateway` (`text/html`) | `200 OK` (`PASS`) |
| 5 | `PATCH` | `/api/contacts/{id}` | Partial update of existing contact | `200 OK` | `502 Bad Gateway` (`text/html`) | `200 OK` (`PASS`) |
| 6 | `DELETE` | `/api/contacts/{id}` | Delete contact by ID | `200 OK` / `204 No Content` | `502 Bad Gateway` (`text/html`) | `200 OK` (`PASS`) |

---

## 4. Detailed Request & Response Examples

> **Transparency Note:** The JSON examples below correspond to the verified **ContactFlow API Contract & Demo Mode implementation**. Real `lamir.vn` JSON payloads could not be captured because the live backend is returning nginx HTML `502 Bad Gateway`.

### 4.1. `GET /api/contacts`
- **Request Body:** None
- **Expected Status Code:** `200 OK`
- **Response Body (Demo Mode Verified):**
```json
[
  {
    "id": 101,
    "fullName": "Nguyen Minh Anh",
    "email": "minhanh.nguyen@acme-support.vn",
    "phone": "+84 901 234 567",
    "message": "Requesting SLA escalation matrix for tier-2 ticket routing."
  }
]
```

### 4.2. `POST /api/contacts`
- **Request Body:**
```json
{
  "fullName": "Do Thanh Tung",
  "email": "tung.do@qa-support.vn",
  "phone": "+84 909 111 222",
  "message": "Created during automated E2E QA pass."
}
```
- **Expected Status Code:** `201 Created`
- **Response Body (Demo Mode Verified):**
```json
{
  "id": 105,
  "fullName": "Do Thanh Tung",
  "email": "tung.do@qa-support.vn",
  "phone": "+84 909 111 222",
  "message": "Created during automated E2E QA pass."
}
```

### 4.3. `PUT /api/contacts/{id}` (or `PATCH /api/contacts/{id}`)
- **Request Body:**
```json
{
  "fullName": "Do Thanh Tung",
  "email": "tung.do@qa-support.vn",
  "phone": "+84 909 111 222",
  "message": "Updated via PUT during E2E QA."
}
```
- **Expected Status Code:** `200 OK`
- **Response Body (Demo Mode Verified):**
```json
{
  "id": 105,
  "fullName": "Do Thanh Tung",
  "email": "tung.do@qa-support.vn",
  "phone": "+84 909 111 222",
  "message": "Updated via PUT during E2E QA."
}
```

### 4.4. `DELETE /api/contacts/{id}`
- **Request Body:** None
- **Expected Status Code:** `200 OK` (or `204 No Content`)
- **Response Body (Demo Mode Verified):**
```json
{
  "deleted": true,
  "id": 105
}
```

---

## 5. Error Scenarios & Expected Handling

| Scenario | HTTP Status | Internal Error Code | Sample Response / Cause | Frontend Handling (`src/utils/errorHandler.js`) |
|---|---|---|---|---|
| **Bad Request** | `400` | `BAD_REQUEST` | `{"error":"Bad Request","message":"fullName and email are required fields."}` | Displays clear validation error message; keeps form open for correction. |
| **Unauthorized** | `401` | `UNAUTHORIZED` | Missing/invalid auth token | Displays `401 Unauthorized` message; never exposes credentials. |
| **Forbidden** | `403` | `FORBIDDEN` | Insufficient permissions / blocked origin | Displays `403 Forbidden` permission message. |
| **Not Found** | `404` | `NOT_FOUND` | Non-existent contact ID or wrong route | Displays `404 Not Found` message and logs failure in API Monitor. |
| **Internal Server Error** | `500` | `INTERNAL_SERVER_ERROR` | Unhandled server exception | Displays clean 500 notice without stack trace; offers Retry. |
| **Bad Gateway (Live `lamir.vn`)** | `502` | `BAD_GATEWAY` | `<html><title>502 Bad Gateway</title>...` (`text/html`) | Detects HTML body safely (avoids `JSON.parse` crash), displays `502 Bad Gateway` diagnosis, suggests Demo Mode or retry. |
| **Network Error / CORS / No Response** | `null` | `NETWORK_OR_NO_RESPONSE` | Offline, DNS fail, or 502 missing `Access-Control-Allow-Origin` | Displays `Network Error / API Not Responding`, empties table to prevent data mixing. |
| **Request Timeout** | `null` | `REQUEST_TIMEOUT` | Exceeds `VITE_API_TIMEOUT_MS` (default `8000ms`) | Aborts request cleanly via Axios timeout and displays timeout guidance. |
| **Invalid JSON** | `200` | `INVALID_JSON` | Server returns HTML or malformed string with 200 status | Caught by `parseResponseDataSafely()` in `src/services/api.js`; displays `Invalid JSON Response`. |

---

## 6. CLI & Postman Testing Instructions

### 6.1. Quick `curl` Diagnostic Commands
```bash
# Check Live API headers, HTTP status, and CORS preflight
curl -i -H "Accept: application/json" https://lamir.vn/api/contacts

curl -i -X OPTIONS \
  -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: POST" \
  https://lamir.vn/api/contacts

# Test POST payload once Live API is back online
curl -i -X POST https://lamir.vn/api/contacts \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Test User","email":"test@example.com","phone":"+84901234567","message":"Smoke test"}'
```

### 6.2. Importing the Postman Collection
1. Open **Postman** -> click **Import**.
2. Select [`ContactFlow.postman_collection.json`](./ContactFlow.postman_collection.json) in the project root.
3. Review collection variables (`baseUrl` defaults to `https://lamir.vn/api/contacts`; `contactId` defaults to `101`).
4. Run requests individually or via **Collection Runner**. Each request includes built-in Postman test scripts checking status code, `Content-Type: application/json`, response time (`< 5000ms`), and required schema fields (`id`, `fullName`, `email`, `phone`, `message`).

