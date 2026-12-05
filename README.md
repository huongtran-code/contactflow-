# ContactFlow – Contact Management & Application Support Console

![React](https://img.shields.io/badge/React-19-2563EB?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-HTTP_Client-5A29E4?style=flat-square)
![Tests](https://img.shields.io/badge/Tests-14%2F14_Passing-16A34A?style=flat-square)
![License: MIT](https://img.shields.io/badge/License-MIT-16A34A?style=flat-square)

A Modern SaaS Contact Management & API Diagnostics portfolio project engineered specifically for **Application Support / IT Support** roles. ContactFlow combines REST API CRUD management with a real-time **API Monitor**, standardized HTTP error handling, strict **REAL API vs. DEMO MODE** isolation, automated testing + CI, and an L1/L2 Support Runbook.

---

## Application Support Case Study Highlights

- **Real Incident Investigation (`HTTP 502 Bad Gateway` + CORS Masking):** Audited the reference endpoint `https://lamir.vn/api/contacts` (`DNS 14.224.210.249` and `TLSv1.3` healthy, root `/` returned `200 OK`, while all `/api/*` routes returned nginx HTML `502 Bad Gateway` without CORS headers). Engineered safe HTML/non-JSON response detection and strict **DEMO MODE / REAL API** data isolation so mock fixtures never leak into live state.
- **In-App HTTP Observability (`API Monitor`):** Captures real session requests (Method, Base URL, Endpoint, Status Code, Latency in `ms`, Request/Response JSON, Error Message) with automatic sensitive-field redaction (`authorization`, `token`, `apiKey`, `password`, `stack` -> `[REDACTED]`).
- **9 Standardized Error Paths:** Clean user-facing diagnostics without stack traces across `400`, `401`, `403`, `404`, `500`, `502`, `Network/CORS`, `Request Timeout`, and `Invalid JSON`.
- **Operational Readiness:** Includes a unified L1/L2 Support Runbook (`7` incident playbooks + escalation ticket template), Postman Collection (`8` requests), `11/11` Functional E2E tests, `3/3` Responsive checks, `14/14` automated tests (`npm test`), and GitHub Actions CI.

---

## Documentation Hub

| Document | Purpose |
|---|---|
| [docs/SUPPORT_RUNBOOK.md](./docs/SUPPORT_RUNBOOK.md) | Unified User Guide + L1/L2 Troubleshooting Runbook (setup, User Flow diagram, API Monitor guide, 7 incident playbooks, L1/L2 Escalation Flow, L2 Ticket Template). |
| [docs/QA_AND_API_TESTING.md](./docs/QA_AND_API_TESTING.md) | Live API Audit (`lamir.vn` 502 diagnosis), API Contract & Error Matrix, `11/11` Functional Test Cases, `3/3` Responsive Matrix, and Bug Tracking Log (`BUG-QA-01` – `BUG-QA-03`). |
| [docs/ContactFlow.postman_collection.json](./docs/ContactFlow.postman_collection.json) | Importable Postman Collection v2.1 (`8` CRUD + negative requests with `pm.test` assertions). |

---

## Architecture & Technical Flows

```text
contactflow/
├── README.md                                # Portfolio overview & quick start
├── LICENSE                                  # MIT License
├── .github/workflows/ci.yml                 # GitHub Actions CI (lint -> test -> build on Node 20 & 22)
├── docs/
│   ├── SUPPORT_RUNBOOK.md                   # User Guide + L1/L2 Troubleshooting Runbook
│   ├── QA_AND_API_TESTING.md                # Live API Audit + API Contract + QA Cases + Bug Log
│   ├── ContactFlow.postman_collection.json  # Postman Collection v2.1
│   └── screenshots/                         # 12 real screenshots from production build
├── src/
│   ├── services/                            # api.js, contactService.js, mockApi.js, apiLogStore.js
│   ├── hooks/                               # useContacts.js, useApiConfig.js, useApiLogs.js
│   ├── pages/                               # Dashboard, Contacts, API Monitor, Documentation, Settings
│   ├── components/                          # Sidebar, Header, ModeBanner, Modals, Toast
│   └── utils/                               # config.js, errorHandler.js, sanitize.js, validation.js
└── tests/
    └── contactflow.test.js                  # 14 automated tests (node:test)
```

### System Architecture Diagram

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

### API Error Handling Flow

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

> See **Contact Management User Flow** & **L1/L2 Escalation Flow** diagrams in [docs/SUPPORT_RUNBOOK.md](./docs/SUPPORT_RUNBOOK.md).

---

## Screenshots (Captured from Live Production Build)

### Dashboard & Contacts CRUD
![ContactFlow Dashboard](./docs/screenshots/01-dashboard.png)
![ContactFlow Contacts List](./docs/screenshots/02-contacts-list.png)
![ContactFlow Add Contact Modal](./docs/screenshots/03-contact-form-modal.png)
![ContactFlow Delete Confirmation Modal](./docs/screenshots/09-delete-confirm-modal.png)

### Real-Time API Monitor & Error Handling (Demo 500 & Real API Isolation)
![ContactFlow API Monitor](./docs/screenshots/04-api-monitor.png)
![ContactFlow Real API Error State](./docs/screenshots/10-real-api-error.png)
![ContactFlow Demo 500 Error Handling](./docs/screenshots/05-error-handling.png)

### Settings, In-App Docs & Responsive Views (Tablet & Mobile)
![ContactFlow Settings](./docs/screenshots/06-settings.png)
![ContactFlow Documentation](./docs/screenshots/07-documentation.png)
![ContactFlow Tablet View](./docs/screenshots/11-tablet-responsive.png)
![ContactFlow Mobile View](./docs/screenshots/08-mobile-responsive.png)
![ContactFlow Mobile Drawer Open](./docs/screenshots/12-mobile-drawer-open.png)

---

## Quick Start

### Prerequisites
- Node.js `v18+` (verified on Node.js `v24.15.0` and npm `11.12.1`).

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template
cp .env.example .env

# 3. Run development server (http://localhost:5173)
npm run dev

# 4. Run quality & test checks
npm run lint
npm test
npm run build
```

---

## Testing & Known Limitations

- **Verified Automated & E2E Coverage:** `14/14` automated tests (`npm test`), `11/11` functional E2E cases (`TC-01` – `TC-11`), `3/3` responsive checks (`Desktop 1440x900`, `Tablet 768x1024`, `Mobile 390x844`), and GitHub Actions CI ([`.github/workflows/ci.yml`](./.github/workflows/ci.yml)). Full evidence is documented in [docs/QA_AND_API_TESTING.md](./docs/QA_AND_API_TESTING.md).
- **Live Reference API Status (`BLOCKED`):** `https://lamir.vn/api/contacts` consistently returned `HTTP 502 Bad Gateway` (`nginx/1.24.0`, `text/html`, no CORS headers) during audit and QA. Therefore, live write operations (`POST`/`PUT`/`PATCH`/`DELETE`) against `lamir.vn` remain transparently marked **`BLOCKED`** until the upstream service is restored.
- **Demo Mode Persistence:** Demo Mode stores sample records locally in browser `localStorage` (`contactflow_demo_contacts_v1`) and is resettable via **Reset Demo Data**.

---

## License

This project is licensed under the [MIT License](./LICENSE).
