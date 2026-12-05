# ContactFlow – Contact Management System

![React](https://img.shields.io/badge/React-19-2563EB?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-HTTP_Client-5A29E4?style=flat-square)
![License: MIT](https://img.shields.io/badge/License-MIT-16A34A?style=flat-square)

A Modern SaaS Contact Management & API Diagnostics web application built for **Application Support / IT Support** and **Frontend** portfolios. ContactFlow pairs full REST API CRUD workflows with a real-time **API Monitor**, standardized HTTP error handling, strict **REAL API vs. DEMO MODE** isolation, and L1/L2 operational troubleshooting documentation.

---

## Documentation Index

| Document | Language | Purpose |
|---|---|---|
| [PROJECT_AUDIT.md](./PROJECT_AUDIT.md) | `[VI]` | Pre-build environment audit & live probe results for `https://lamir.vn/api/contacts` (`502 Bad Gateway`). |
| [TEST_CASES.md](./TEST_CASES.md) | `[VI]` | Executed functional QA report (`11/11 PASS` in Demo/Offline-Error scope; Live API write CRUD transparently marked `BLOCKED`) + Bug Tracking Log. |
| [API_TESTING.md](./API_TESTING.md) | `[EN]` | Endpoint contract, request/response schemas, HTTP error matrix, `curl` checks & Postman instructions. |
| [ContactFlow.postman_collection.json](./ContactFlow.postman_collection.json) | `[JSON]` | Importable Postman Collection v2.1 (8 CRUD + negative requests with `pm.test` assertions). |
| [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) | `[VI]` | L1/L2 Application Support incident runbook (7 scenarios + L1/L2 escalation flow & ticket template). |
| [USER_GUIDE.md](./USER_GUIDE.md) | `[VI]` | End-user & operator manual (setup, CRUD operations, search, API Monitor reading). |
| [PORTFOLIO_READINESS_REPORT.md](./PORTFOLIO_READINESS_REPORT.md) | `[VI]` | Full portfolio quality & honesty audit report. |
| [GITHUB_READINESS_P01.md](./GITHUB_READINESS_P01.md) | `[VI]` | GitHub hygiene, `.gitignore`, MIT license & secret scan verification report. |

---

## 1. Project Overview

ContactFlow demonstrates the end-to-end engineering and operational skillset expected of an **Application Support Engineer / Junior Frontend Developer**:
- Consuming and troubleshooting RESTful JSON APIs (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).
- Inspecting live HTTP request/response lifecycles (methods, endpoints, status codes, latency, masked request/response bodies).
- Gracefully handling real-world API failure modes (`400`, `401`, `403`, `404`, `500`, `502 Bad Gateway`, `Network/CORS`, `Request Timeout`, `Invalid JSON`).
- Maintaining strict data honesty (never mixing demo fixtures into real API responses, never fabricating statistics when offline).
- Shipping reproducible QA artifacts, Postman collections, User Guides, and L1/L2 Troubleshooting Runbooks.

---

## 2. Problem Statement

In day-to-day Application Support and Frontend operations, teams repeatedly face three costly failure patterns when integrating with REST APIs:
1. **Opaque API failures:** When a backend reverse proxy returns an HTML `502 Bad Gateway` without CORS headers, typical frontends crash on `JSON.parse` or surface unhelpful generic browser errors, forcing support engineers to guess whether the fault is client-side, CORS, or upstream downtime.
2. **Slow L1-to-L2 incident triage:** Without a structured in-app view of actual HTTP requests (method, URL, status code, latency, redacted payloads), L1 support struggles to collect clean reproduction evidence for L2 engineering.
3. **Blurred demo vs. production boundaries:** When an upstream API is temporarily down, mixing fallback mock records into live views misleads operators into believing real data is healthy.

ContactFlow addresses all three problems directly in both software architecture and operational documentation.

---

## 3. Project Objectives

| # | Objective | Verified Deliverable |
|---|---|---|
| 1 | Deliver complete REST CRUD contact management adhering strictly to the verified JSON field contract (`id`, `fullName`, `email`, `phone`, `message`). | `src/services/contactService.js`, `src/pages/ContactsPage.jsx`, [TEST_CASES.md](./TEST_CASES.md) |
| 2 | Provide transparent in-app HTTP observability with automatic sensitive-field redaction (`[REDACTED]`). | `src/services/apiLogStore.js`, `src/utils/sanitize.js`, `src/pages/ApiMonitorPage.jsx` |
| 3 | Normalize all major client, server, network, timeout, and non-JSON error paths without exposing stack traces. | `src/utils/errorHandler.js`, `src/services/api.js` |
| 4 | Enforce strict separation between **REAL API** and **DEMO MODE** so demo records never leak into live state. | `src/hooks/useContacts.js`, `src/services/mockApi.js`, `src/components/ModeBanner.jsx` |
| 5 | Equip support engineers with actionable L1/L2 troubleshooting workflows, QA evidence, and Postman test artifacts. | [TROUBLESHOOTING.md](./TROUBLESHOOTING.md), [API_TESTING.md](./API_TESTING.md), [ContactFlow.postman_collection.json](./ContactFlow.postman_collection.json) |

---

## 4. Features

- **Operational Dashboard:** Displays `Total Contacts`, `Active Contacts` (derived strictly from loaded records with valid email & phone; displays `—` when offline), `API Connection Status`, `Latest Updated`, Recent Contacts, and Recent API Requests.
- **Contact Management (CRUD):** View, real-time search (by full name, email, or phone), create, edit (`PUT` or `PATCH`), and delete with confirmation modal, client-side validation, loading skeletons, empty states, error states, and success/error notifications.
- **Live API Monitor:** Records only requests actually triggered by the app during the session, showing Base URL, Endpoint, Method, Request Status, HTTP Status Code, Latency (`ms`), masked Request/Response JSON, and Error Messages.
- **Strict Dual-Mode Support (`REAL API` vs `DEMO MODE`):**
  - **DEMO MODE** uses an isolated in-app Mock API with built-in Error Simulation (`400`/`401`/`403`/`404`/`500`/Network/Timeout/Invalid JSON/No Response) and latency controls.
  - **REAL API** sends live Axios requests directly to the configured endpoint without ever falling back to fake data.
- **Built-in Documentation & Settings:** In-app API contract & HTTP error runbook plus runtime configuration for API Base URL, timeout, update HTTP method, and Demo Mode testing controls.
- **Responsive UI:** Desktop sidebar navigation + mobile slide-over drawer and horizontally scrollable data tables.

---

## 5. Technology Stack

| Layer | Technology |
|---|---|
| UI Library | React 19 |
| Build Tool | Vite 6 |
| Styling | Tailwind CSS v4 |
| HTTP Client | Axios |
| Icons | Lucide React |
| Code Quality | ESLint 9 (Flat Config + React Hooks / Refresh plugins) |

---

## 6. Architecture & Technical Flows

```text
Website_qly_sd_API/
├── docs/
│   └── screenshots/                  # Real application screenshots captured from production build
├── src/
│   ├── services/
│   │   ├── api.js                    # Axios client, timeout, safe JSON parse, request/response logger
│   │   ├── contactService.js         # Contact CRUD service preserving exact JSON contract
│   │   ├── mockApi.js                # Isolated Demo Mode Mock API + error simulator
│   │   └── apiLogStore.js            # In-memory session store for API Monitor
│   ├── hooks/
│   │   ├── useApiConfig.js           # Runtime config persistence (.env + localStorage)
│   │   ├── useApiLogs.js             # Live API log subscription
│   │   └── useContacts.js            # Contact state, CRUD actions, mode isolation
│   ├── components/                   # Sidebar, Header, ModeBanner, ContactFormModal, DeleteConfirmModal, Toast
│   ├── pages/                        # DashboardPage, ContactsPage, ApiMonitorPage, DocumentationPage, SettingsPage
│   └── utils/                        # config.js, errorHandler.js, sanitize.js, validation.js
├── PROJECT_AUDIT.md
├── TEST_CASES.md
├── API_TESTING.md
├── ContactFlow.postman_collection.json
├── TROUBLESHOOTING.md
├── USER_GUIDE.md
└── README.md
```

### 6.1. System Architecture Diagram

```mermaid
flowchart TD
    subgraph UI["Presentation Layer (React + Tailwind CSS)"]
        Pages["Pages: Dashboard / Contacts / API Monitor / Docs / Settings"]
        Modals["Modals: ContactFormModal / DeleteConfirmModal / Toast"]
        Shell["Layout: Sidebar / Header / ModeBanner"]
    end

    subgraph Hooks["State & Configuration Hooks"]
        UC["useContacts.js (CRUD + Mode Isolation)"]
        UCfg["useApiConfig.js (.env + localStorage)"]
        ULog["useApiLogs.js (Live Telemetry)"]
    end

    subgraph Utils["Validation, Error & Security Utils"]
        Val["validation.js"]
        Err["errorHandler.js"]
        San["sanitize.js (Redaction)"]
    end

    subgraph Services["API & Telemetry Layer"]
        CS["contactService.js"]
        API["api.js (Axios + Safe JSON Parser)"]
        LogStore["apiLogStore.js"]
    end

    subgraph Sources["Strictly Isolated Data Sources"]
        Real["REAL API: https://lamir.vn/api/contacts"]
        Demo["DEMO MODE: mockApi.js + localStorage"]
    end

    Modals --> Val
    UI --> UC
    UI --> UCfg
    UI --> ULog
    UC --> CS
    CS --> API
    API -->|"mode === real"| Real
    API -->|"mode === demo"| Demo
    API --> San
    San --> LogStore
    LogStore --> ULog
    API -->|"on failure"| Err
    Err --> UC
```

### 6.2. API Error Handling Flow

```mermaid
flowchart TD
    Req["apiRequest() in src/services/api.js"] --> LogPending["Create pending log in apiLogStore"]
    LogPending --> Route{"Active Mode?"}
    Route -->|"demo"| Mock["executeMockRequest() + Error Simulation"]
    Route -->|"real"| Axios["Axios HTTP Request (timeout + raw text response)"]

    Axios --> OkCheck{"Request Resolved?"}
    Mock --> OkCheck

    OkCheck -->|"Yes"| Parse["parseResponseDataSafely()"]
    Parse -->|"Valid JSON"| Success["Log success + Return normalized data"]
    Parse -->|"HTML or Malformed"| InvalidJson["createInvalidJsonError() -> INVALID_JSON"]

    OkCheck -->|"No (Exception)"| Norm["normalizeAxiosError()"]
    Norm --> Classify{"Error Category"}
    Classify -->|"ECONNABORTED / ETIMEDOUT"| Timeout["REQUEST_TIMEOUT"]
    Classify -->|"No HTTP Response / CORS / Offline"| NetErr["NETWORK_OR_NO_RESPONSE"]
    Classify -->|"HTTP 400 / 401 / 403 / 404"| Err4xx["CLIENT_4XX (Safe User Message)"]
    Classify -->|"HTTP 500 / 502 / 503 / 504"| Err5xx["SERVER_5XX (HTML Gateway Safe)"]

    InvalidJson --> SanitizeErr["maskSensitiveData() + Strip Stack Trace"]
    Timeout --> SanitizeErr
    NetErr --> SanitizeErr
    Err4xx --> SanitizeErr
    Err5xx --> SanitizeErr

    SanitizeErr --> LogErr["Resolve log as error in apiLogStore"]
    LogErr --> UIUpdate["Update Header Pill + Error State / Toast + Clear Stale Rows"]
```

> Additional diagrams: see **Contact Management User Flow** in [USER_GUIDE.md](./USER_GUIDE.md) and **Application Support L1/L2 Escalation Flow** in [TROUBLESHOOTING.md](./TROUBLESHOOTING.md).

---

## 7. Screenshots

All screenshots below were captured directly from the live production build (`dist/`) of ContactFlow with zero console or page errors.

### Dashboard Overview
![ContactFlow Dashboard](./docs/screenshots/01-dashboard.png)

### Contact Management, Create/Edit & Delete Confirmation
![ContactFlow Contacts List](./docs/screenshots/02-contacts-list.png)
![ContactFlow Add Contact Modal](./docs/screenshots/03-contact-form-modal.png)
![ContactFlow Delete Confirmation Modal](./docs/screenshots/09-delete-confirm-modal.png)

### Real-Time API Monitor
![ContactFlow API Monitor](./docs/screenshots/04-api-monitor.png)

### HTTP Error Handling (Demo Simulation & Real API Isolation) & Settings
![ContactFlow Demo 500 Error Handling](./docs/screenshots/05-error-handling.png)
![ContactFlow Real API Error State](./docs/screenshots/10-real-api-error.png)
![ContactFlow Settings](./docs/screenshots/06-settings.png)

### In-App Documentation & Responsive Views (Tablet & Mobile)
![ContactFlow Documentation](./docs/screenshots/07-documentation.png)
![ContactFlow Tablet View](./docs/screenshots/11-tablet-responsive.png)
![ContactFlow Mobile View](./docs/screenshots/08-mobile-responsive.png)
![ContactFlow Mobile Drawer Open](./docs/screenshots/12-mobile-drawer-open.png)

---

## 8. Installation

### Prerequisites
- Node.js `v18+` (verified on Node.js `v24.15.0` and npm `11.12.1`).

### Setup Steps
```bash
# 1. Install dependencies
npm install

# 2. Create local environment file from template
cp .env.example .env
# (On Windows PowerShell: Copy-Item .env.example .env)
```

Template `.env.example`:
```env
VITE_API_BASE_URL=https://lamir.vn/api/contacts
VITE_API_MODE=demo
VITE_API_TIMEOUT_MS=8000
VITE_UPDATE_METHOD=PUT
```

---

## 9. Usage

```bash
# Start development server (http://localhost:5173)
npm run dev

# Run ESLint check
npm run lint

# Run automated unit & integration tests (Node built-in test runner)
npm test

# Build production bundle
npm run build

# Preview production bundle
npm run preview
```

For step-by-step usage instructions (viewing, searching, creating, editing, deleting contacts, and reading the API Monitor), see [USER_GUIDE.md](./USER_GUIDE.md).

---

## 10. API Integration

- **Configured Real API Base URL:** `https://lamir.vn/api/contacts`
- **JSON Contract Fields:** `id`, `fullName`, `email`, `phone`, `message` (unchanged across forms, services, and mock layer).
- **Endpoints:**
  - `GET /api/contacts`
  - `POST /api/contacts`
  - `PUT /api/contacts/{id}` or `PATCH /api/contacts/{id}` (configurable in Settings)
  - `DELETE /api/contacts/{id}`
- **Postman Collection:** Import [`ContactFlow.postman_collection.json`](./ContactFlow.postman_collection.json) into Postman.
- Full request/response specifications and error handling details are documented in [API_TESTING.md](./API_TESTING.md) and [PROJECT_AUDIT.md](./PROJECT_AUDIT.md).

---

## 11. Testing

- **Automated Test Suite (`npm test`) & CI:** Reproducible Node built-in test suite in [`tests/contactflow.test.js`](./tests/contactflow.test.js) (validation, sensitive redaction, full Demo CRUD, all 9 error scenarios, HTML `502 Bad Gateway` normalization, and API Monitor logging) paired with GitHub Actions CI ([`.github/workflows/ci.yml`](./.github/workflows/ci.yml)) running `lint` -> `test` -> `build` on Node 20 & 22.
- **Functional & Responsive E2E Testing (Playwright):** `11/11 PASS` functional cases (`TC-01` – `TC-11`) plus `3/3 PASS` responsive checks (`Desktop 1440x900`, `Tablet 768x1024`, `Mobile 390x844`). Live write CRUD against `https://lamir.vn/api/contacts` remains transparently marked **`BLOCKED (502 Bad Gateway)`**. See [TEST_CASES.md](./TEST_CASES.md).
- **Service & Error Normalization Verification:** Verified all 9 error paths (`400`, `401`, `403`, `404`, `500`, `Network Error`, `Timeout`, `Invalid JSON`, `API Not Responding`), sensitive field redaction (`[REDACTED]`), and live `502 Bad Gateway` handling against `https://lamir.vn/api/contacts`.
- **Operational Runbook:** L1/L2 troubleshooting procedures for 7 production scenarios are documented in [TROUBLESHOOTING.md](./TROUBLESHOOTING.md).

---

## 12. Known Limitations

1. **Live Reference API Unavailable (`502 Bad Gateway`):** During audit and QA (`2026-12-05`), `https://lamir.vn/api/contacts` consistently returned `HTTP 502 Bad Gateway` (`nginx/1.24.0`, `text/html`, no CORS headers) while `https://lamir.vn/` returned `200 OK`. Because of this upstream server outage, live write operations (`POST`/`PUT`/`PATCH`/`DELETE`) and real response schemas from `lamir.vn` remain **`BLOCKED`** and must be re-tested once the backend service is restored.
2. **Demo Mode Persistence Scope:** Demo Mode stores sample contacts in browser `localStorage` (`contactflow_demo_contacts_v1`), meaning demo changes are local to the current browser profile and resettable via **Reset Demo Data**.
3. **Client-Side Search & No Pagination:** Filtering currently runs client-side over the loaded contact list; very large production datasets (> 1,000 contacts) would benefit from server-side pagination and search query parameters once supported by the backend.
4. **No Authentication Layer Implemented Yet:** Because `lamir.vn/api/contacts` was unreachable during audit, no auth header/login flow was assumed; `401`/`403` error handling and header redaction are already prepared if authentication is introduced later.

---

## License

This project is licensed under the [MIT License](./LICENSE).
