# PROJECT AUDIT – ContactFlow (Contact Management System)

> **Audit date:** 2026-12-05 (UTC+7)
> **Workspace:** `C:\Users\LENOVO\OneDrive\Documents\Website_qly_sd_API`
> **Scope:** Khảo sát môi trường, kiểm tra API thực tế, đánh giá rủi ro kỹ thuật và lập kế hoạch kiến trúc cho dự án portfolio ContactFlow (Application Support / IT Support). Chưa triển khai mã nguồn ở giai đoạn này.

---

## 1. Project Overview

**ContactFlow** là ứng dụng web quản lý thông tin liên hệ (Contact Management System) được thiết kế làm dự án portfolio cho vị trí **Application Support Engineer / IT Support**.

### Mục tiêu trọng tâm
- Thực hành đầy đủ luồng **CRUD qua REST API** (`GET`, `POST`, `PUT`/`PATCH`, `DELETE`).
- Quan sát, ghi nhận và kiểm tra trực tiếp **HTTP Request / Response** (status code, latency, payload, headers, error body) thông qua panel chẩn đoán tích hợp (API Inspector / Diagnostics) phục vụ tư duy Application Support.
- Chuẩn hóa **xử lý lỗi API** (network error, timeout, CORS, 4xx validation, 5xx upstream gateway như `502 Bad Gateway`).
- Kiểm tra tính hợp lệ dữ liệu phía client (**Form Validation**) trước khi gửi request và ánh xạ lỗi từ server (nếu có).
- Cung cấp **tài liệu vận hành & troubleshooting** (runbook xử lý sự cố API, bảng mã lỗi HTTP, checklist tái hiện lỗi).

### Công nghệ dự kiến
| Thành phần | Lựa chọn đề xuất | Ghi chú |
|---|---|---|
| Framework | React 18/19 + Vite | Khởi tạo mới vì thư mục hiện đang trống |
| Ngôn ngữ | **TypeScript** (đề xuất) hoặc JavaScript | Ưu tiên TypeScript để kiểm soát chặt schema dữ liệu & hợp đồng API (sẽ chốt theo xác nhận của bạn) |
| Styling | Tailwind CSS | Gọn, dễ bảo trì, đồng nhất giao diện dashboard hỗ trợ kỹ thuật |
| HTTP Client | Axios (hoặc Fetch wrapper) | Axios thuận tiện dùng interceptor để ghi log request/response và đo latency cho tính năng API Inspector |
| Icons | `lucide-react` | Nhẹ, chuẩn hóa biểu tượng trạng thái và hành động |
| Mock API (dự phòng) | `json-server` hoặc Vite local mock middleware + `localStorage` fallback | Cần thiết ngay từ đầu do API gốc đang trả về `502 Bad Gateway` |

---

## 2. Existing Environment

### 2.1. Cấu trúc thư mục hiện tại
Kết quả kiểm tra `C:\Users\LENOVO\OneDrive\Documents\Website_qly_sd_API`:
- **Thư mục hoàn toàn trống** (0 file, 0 thư mục con).
- **Không có `package.json`**, không có file cấu hình build, không có source code hiện hữu.
- **Không có Git repository** (`.git` chưa được khởi tạo — `git status` trả về `fatal: not a git repository`).

### 2.2. Công cụ & runtime trên máy cục bộ
| Công cụ | Phiên bản / Trạng thái | Ghi chú |
|---|---|---|
| Hệ điều hành | Windows | Shell mặc định: Windows PowerShell 5.1 |
| Node.js | `v24.15.0` | Bản mới (Current), tương thích tốt với Vite hiện đại; cần lưu ý kiểm tra tương thích với một số package cũ nếu dùng |
| npm | `11.12.1` | Sẵn sàng sử dụng |
| pnpm | `12.15.0` | Đã cài đặt (`C:\Users\LENOVO\AppData\Roaming\npm\pnpm.ps1`) |
| Git | `2.53.0.windows.1` | Sẵn sàng khởi tạo repo khi bắt đầu triển khai |
| Python | Có sẵn (Miniconda3) | Dùng hỗ trợ kiểm thử HTTP trong quá trình audit |
| `curl.exe` | Có sẵn (`C:\Windows\system32\curl.exe`) | Hữu ích cho tài liệu troubleshooting |

### 2.3. Nhận xét môi trường
- **Không có ràng buộc legacy framework** vì dự án bắt đầu từ trạng thái trắng (greenfield).
- **Lưu ý đường dẫn OneDrive:** Thư mục dự án nằm trong `OneDrive\Documents\...`. Khi cài `node_modules` (hàng nghìn file nhỏ), OneDrive có thể gây chậm cài đặt, khóa file (`EPERM`/`EBUSY`) lúc chạy Vite hoặc đồng bộ nhầm lên cloud. Cần cấu hình loại trừ hoặc cân nhắc di chuyển repo ra ngoài OneDrive (ví dụ `C:\Projects\contactflow`) trước khi cài dependency.

---

## 3. API Analysis

### 3.1. Kết quả kiểm tra hạ tầng & kết nối thực tế (`https://lamir.vn`)
Thực hiện kiểm tra không phá hủy (non-destructive probes) vào ngày **2026-12-05**:

- **DNS Resolution:** `lamir.vn` phân giải thành công -> IP `14.224.210.249`.
- **TLS / HTTPS:** `TLSv1.3`, chứng chỉ hợp lệ từ **Let's Encrypt** (`CN=YE1`), hết hạn `Jan 25 08:02:09 2027 GMT`.
- **Root site (`GET https://lamir.vn/`):** Trả về **`200 OK`**, `Content-Type: text/html`, `Server: nginx/1.24.0 (Ubuntu)`.
- **API routes (`https://lamir.vn/api`, `/api/health`, `/api/contacts`, `/api/contacts/999999999`):** **Tất cả đều trả về `HTTP 502 Bad Gateway`**.

### 3.2. Chi tiết phản hồi lỗi thực tế từ server
Mọi request gửi tới `/api/contacts` (gồm `OPTIONS`, `GET`, `POST`, `PUT`, `PATCH`, `DELETE`) với header `Origin: http://localhost:5173` đều nhận cùng phản hồi từ tầng reverse proxy nginx:
- **HTTP Status:** `502 Bad Gateway`
- **Server:** `nginx/1.24.0 (Ubuntu)`
- **Content-Type:** `text/html` (không phải `application/json`)
- **CORS Headers (`Access-Control-Allow-*`):** **Không có** (vì request bị ngắt ở nginx trước khi tới ứng dụng backend, hoặc nginx không cấu hình `add_header ... always` cho trang lỗi `502`).
- **Response Body:** Trang HTML lỗi mặc định của nginx (166 bytes): `502 Bad Gateway - nginx/1.24.0 (Ubuntu)`.

### 3.3. Chẩn đoán nguyên nhân (Root Cause Diagnosis)
1. **Không phải lỗi mạng phía client, không phải lỗi DNS hay SSL/TLS** — vì `https://lamir.vn/` vẫn phản hồi `200 OK` bình thường trên cùng server nginx.
2. **Dịch vụ backend đứng sau nginx reverse proxy cho đường dẫn `/api/*` đang dừng (stopped/crashed) hoặc nginx không kết nối được tới upstream port/socket** (ví dụ Node/Java/.NET/Python backend process bị tắt hoặc sai `proxy_pass`).
3. **Hệ quả trên trình duyệt (CORS masking):** Khi frontend chạy ở `http://localhost:5173` gọi `https://lamir.vn/api/contacts`, do trang lỗi `502` của nginx không kèm header `Access-Control-Allow-Origin`, trình duyệt sẽ báo lỗi CORS trong Console và `fetch`/`axios` sẽ nhận lỗi mạng không đọc được body lỗi chi tiết — đây là tình huống kinh điển trong công việc Application Support.

### 3.4. Những hạng mục CHƯA THỂ KIỂM CHỨNG trên Live API
Do upstream backend đang trả về `502 Bad Gateway`, các thông tin sau **chưa thể xác minh từ API thực tế** và tuyệt đối không được giả định:
- Endpoint nào thực sự tồn tại (`GET /api/contacts/{id}`, `PUT` vs `PATCH`, có phân trang hay tìm kiếm qua query param không).
- Danh sách HTTP method được backend hỗ trợ thực tế.
- Cấu trúc JSON request/response thực tế (trả về mảng trực tiếp `[...]` hay object bọc `{ data: [...], message, ... }`; tên trường là `camelCase` `fullName` hay `snake_case` `full_name`; có thêm `createdAt`/`updatedAt` không).
- Kiểu dữ liệu thực tế của `id` (`number` auto-increment hay `string`/UUID).
- Định dạng JSON báo lỗi của backend (400/404/422/500).
- Chính sách CORS thực tế khi backend hoạt động trở lại (`localhost:5173` có nằm trong whitelist không).
- Yêu cầu xác thực (API có public hay cần token/API key).

### 3.5. Phương án Mock API đề xuất để phát triển giao diện
Để phát triển đầy đủ giao diện, luồng CRUD và công cụ chẩn đoán HTTP mà không bị chặn bởi sự cố `502` của `lamir.vn`, đề xuất kiến trúc **Dual-Mode API (Live API + Local Mock API)** có thể chuyển đổi qua biến môi trường và nút chọn nguồn dữ liệu (hoặc config):

1. **Phương án chính (Khuyến nghị): Local Mock REST Server độc lập (`json-server` hoặc Express/Vite mock server nhẹ)**
   - Chạy song song cục bộ (ví dụ `http://localhost:3001/api/contacts`), phản hồi **HTTP request/response thật** qua mạng local nên vẫn quan sát được đầy đủ trên Chrome DevTools Network Tab (đúng tinh thần Application Support).
   - Hỗ trợ đầy đủ:
     - `GET /api/contacts`
     - `GET /api/contacts/:id`
     - `POST /api/contacts`
     - `PUT /api/contacts/:id` và `PATCH /api/contacts/:id`
     - `DELETE /api/contacts/:id`
   - Hỗ trợ **Error Simulation Mode** (giả lập `400 Validation Error`, `404 Not Found`, `500 Internal Server Error`, `502 Bad Gateway`, độ trễ mạng `2000ms` / timeout) để test & demo khả năng xử lý sự cố và troubleshooting.
2. **Cơ chế chuyển về Live API không cần sửa code nghiệp vụ:**
   - Dùng biến môi trường `VITE_API_BASE_URL` (ví dụ `.env.development` trỏ vào mock `http://localhost:3001/api/contacts`, `.env.live` trỏ vào `https://lamir.vn/api/contacts`).
   - Xây dựng lớp **Response Normalizer / Adapter** trong tầng `services/contactService` để khi `lamir.vn` hoạt động lại, chỉ cần cập nhật mapping adapter nếu schema trả về có khác biệt (ví dụ `{ data: [...] }` vs `[...]`).
   - Hỗ trợ **Vite Dev Proxy** (`/api` -> `https://lamir.vn`) như phương án dự phòng nếu Live API lên lại nhưng chưa mở CORS cho `localhost:5173`.

---

## 4. API Endpoint Table

> **Trạng thái xác minh:** Tất cả endpoint dưới đây đều đang trả về `502 Bad Gateway` từ `nginx/1.24.0 (Ubuntu)` tại thời điểm audit (`2026-12-05`). Cột "Mock Contract (Đề xuất)" là hợp đồng chuẩn dùng cho Local Mock API trong lúc chờ Live API khôi phục.

| Endpoint | HTTP Method | Kết quả khảo sát Live (`lamir.vn`) | Trạng thái xác minh | Mock Contract (Đề xuất cho phát triển) |
|---|---|---|---|---|
| `/api/contacts` | `OPTIONS` | `502 Bad Gateway` (`text/html`, không có CORS headers) | Chưa thể kiểm chứng | `204 No Content` + đầy đủ CORS headers |
| `/api/contacts` | `GET` | `502 Bad Gateway` (`text/html`) | Chưa thể kiểm chứng | `200 OK` -> Danh sách contacts (`Contact[]`) |
| `/api/contacts/{id}` | `GET` | `502 Bad Gateway` (`text/html`) | Chưa thể kiểm chứng | `200 OK` -> Chi tiết 1 contact; `404` nếu không tồn tại |
| `/api/contacts` | `POST` | `502 Bad Gateway` (`text/html`) | Chưa thể kiểm chứng | `201 Created` -> Contact vừa tạo; `400`/`422` nếu dữ liệu không hợp lệ |
| `/api/contacts/{id}` | `PUT` | `502 Bad Gateway` (`text/html`) | Chưa thể kiểm chứng | `200 OK` -> Cập nhật toàn bộ contact; `400`/`404` khi lỗi |
| `/api/contacts/{id}` | `PATCH` | `502 Bad Gateway` (`text/html`) | Chưa thể kiểm chứng | `200 OK` -> Cập nhật từng phần contact; `400`/`404` khi lỗi |
| `/api/contacts/{id}` | `DELETE` | `502 Bad Gateway` (`text/html`) | Chưa thể kiểm chứng | `200 OK` hoặc `204 No Content`; `404` nếu không tồn tại |

---

## 5. Data Structure

> **Lưu ý:** Schema dưới đây là **cấu trúc đề xuất cho tầng Frontend & Mock API** dựa trên danh sách 5 trường yêu cầu trong đề bài (`id`, `fullName`, `email`, `phone`, `message`). Kiểu dữ liệu thực tế từ `lamir.vn` **chưa thể xác minh** do lỗi `502`.

### 5.1. Contact Entity (Đề xuất)
```ts
export interface Contact {
  id: string | number; // Hỗ trợ cả số và chuỗi (UUID) để tương thích khi nối Live API
  fullName: string;
  email: string;
  phone: string;
  message: string;
  createdAt?: string;  // Trường tùy chọn (ISO-8601), không bắt buộc nếu Live API không trả về
  updatedAt?: string;  // Trường tùy chọn (ISO-8601)
}

export interface ContactPayload {
  fullName: string;
  email: string;
  phone: string;
  message: string;
}
```

### 5.2. Quy tắc kiểm tra hợp lệ dữ liệu (Client-Side Validation)
| Trường | Kiểu dữ liệu | Bắt buộc | Quy tắc validation đề xuất |
|---|---|---|---|
| `id` | `string \| number` | Do server sinh | Read-only trên form tạo mới; hiển thị khi xem/sửa |
| `fullName` | `string` | Có | Trim khoảng trắng; tối thiểu 2 ký tự, tối đa 100 ký tự |
| `email` | `string` | Có | Đúng định dạng email hợp lệ (`RFC-like` regex cơ bản), tối đa 150 ký tự |
| `phone` | `string` | Có | Chỉ cho phép chữ số, dấu `+`, khoảng trắng, dấu `-`; độ dài 9–15 chữ số |
| `message` | `string` | Có | Trim khoảng trắng; tối thiểu 5 ký tự, tối đa 1000 ký tự |

### 5.3. Cấu trúc chuẩn hóa lỗi API nội bộ (`NormalizedApiError`)
Để frontend xử lý thống nhất giữa Live API (có thể trả HTML `502` hoặc JSON lỗi) và Mock API:
```ts
export interface NormalizedApiError {
  status: number | null;       // null nếu lỗi mạng / timeout / CORS blocked
  code: string;                // VD: 'BAD_GATEWAY', 'NETWORK_ERROR', 'VALIDATION_ERROR', 'NOT_FOUND'
  message: string;             // Thông điệp dễ hiểu cho người dùng
  technicalDetail?: string;    // Chi tiết kỹ thuật (content-type, raw snippet) cho API Inspector
  fieldErrors?: Record<string, string>; // Lỗi theo từng trường (nếu backend trả về)
  endpoint: string;
  method: string;
  timestamp: string;
  durationMs: number;
}
```

### 5.4. Cấu trúc log kiểm tra HTTP (cho API Inspector Panel)
```ts
export interface HttpLogEntry {
  id: string;
  timestamp: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  url: string;
  requestPayload?: unknown;
  status: number | null;
  statusText: string;
  durationMs: number;
  responsePreview?: unknown;
  isError: boolean;
  errorCategory?: 'NETWORK_OR_CORS' | 'CLIENT_4XX' | 'SERVER_5XX' | 'TIMEOUT' | 'PARSE_ERROR';
}
```

---

## 6. Technical Risks

| # | Rủi ro | Mức độ | Phân tích tác động | Biện pháp giảm thiểu |
|---|---|---|---|---|
| 1 | **Live API (`lamir.vn/api/contacts`) đang trả về `502 Bad Gateway`** | **Cao** | Không thể phát triển hay kiểm thử tích hợp trực tiếp; không xác minh được schema & HTTP method thật. | Phát triển trước trên Local Mock REST Server; thiết kế lớp `contactAdapter` tách biệt để dễ nối lại khi Live API hoạt động. |
| 2 | **Lệch hợp đồng dữ liệu (Schema / Method Mismatch) khi nối Live API** | **Cao** | Live API có thể dùng `snake_case` (`full_name`), bọc dữ liệu trong `{ data: [...] }`, hoặc chỉ hỗ trợ `PUT` mà không hỗ trợ `PATCH` (hoặc ngược lại). | Dùng lớp Adapter chuẩn hóa request/response ở một nơi duy nhất (`src/services/contactAdapter.ts`); cho phép cấu hình method update (`PUT`/`PATCH`) qua env. |
| 3 | **Lỗi CORS trên trình duyệt & bị che khuất bởi lỗi `502`** | **Trung bình – Cao** | Khi `lamir.vn` trả `502` (hoặc thiếu `Access-Control-Allow-Origin`), trình duyệt chặn phản hồi làm Axios chỉ nhận `Network Error` (`status = null`). | Phân biệt rõ thông báo lỗi CORS/Network trên UI; hỗ trợ cấu hình Vite Dev Proxy trong môi trường dev; ghi rõ cách chẩn đoán trong tài liệu Troubleshooting. |
| 4 | **Response không phải JSON (`text/html` từ nginx 502/504)** | **Trung bình** | Gọi `response.json()` trực tiếp sẽ gây `SyntaxError: Unexpected token '<'`. | Kiểm tra `Content-Type` trước khi parse; bọc `try/catch` và phân loại rõ `PARSE_ERROR` / `SERVER_5XX` trong HTTP client. |
| 5 | **Thư mục dự án nằm trong OneDrive** | **Trung bình** | `node_modules` có thể gây khóa file (`EPERM`), chậm `npm install` và lãng phí dung lượng sync OneDrive. | Khuyến nghị di chuyển repo ra ngoài OneDrive (hoặc pause sync / dùng thư mục local thuần) trước khi cài đặt dependency. |
| 6 | **Phiên bản Node.js `v24.15.0` (Current release)** | **Thấp – Trung bình** | Một số package phụ cũ hoặc native addons có thể chưa kiểm thử trên Node 24. | Ưu tiên bộ dependency tối giản, thuần JS/TS (`vite`, `react`, `tailwindcss`, `axios`, `lucide-react`); tránh các package phức tạp không cần thiết. |
| 7 | **Chưa có Git version control** | **Thấp** | Dễ mất lịch sử thay đổi hoặc khó đối chiếu quá trình phát triển cho portfolio. | Khởi tạo Git ngay bước đầu triển khai với `.gitignore` chuẩn (`node_modules`, `.env.local`, `dist`). |

---

## 7. Proposed Architecture

Kiến trúc đơn giản, phân tách rõ lớp giao diện (UI), lớp nghiệp vụ/state, lớp giao tiếp HTTP và lớp thích ứng dữ liệu (Adapter) để dễ bảo trì và dễ giải thích khi phỏng vấn Application Support / Frontend.

### 7.1. Cấu trúc thư mục đề xuất
```text
contactflow/
├── docs/
│   ├── USER_GUIDE.md             # Hướng dẫn sử dụng ứng dụng
│   ├── TROUBLESHOOTING.md        # Runbook xử lý lỗi API (CORS, 4xx, 502, timeout, curl commands)
│   └── API_CONTRACT.md           # Tài liệu đặc tả API & trạng thái đồng bộ Live/Mock
├── mock-server/
│   ├── server.js                 # Local Mock REST server nhẹ (hỗ trợ CRUD + giả lập lỗi/độ trễ)
│   └── seed.json                 # Dữ liệu mẫu khởi tạo cho dev/demo
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx        # Thanh tiêu đề, chỉ báo trạng thái API (Live/Mock)
│   │   │   └── StatusBanner.tsx  # Cảnh báo khi API lỗi / 502 / đang chạy chế độ Mock
│   │   ├── contacts/
│   │   │   ├── ContactTable.tsx  # Bảng danh sách liên hệ, tìm kiếm, trạng thái loading/empty
│   │   │   ├── ContactFormModal.tsx # Form thêm mới / chỉnh sửa kèm validation chi tiết
│   │   │   ├── ContactDetailDrawer.tsx # Xem đầy đủ thông tin + raw JSON của bản ghi
│   │   │   └── DeleteConfirmModal.tsx  # Xác nhận xóa an toàn
│   │   └── diagnostics/
│   │       ├── ApiInspectorPanel.tsx   # Bảng lịch sử HTTP Request/Response (method, status, ms, payload)
│   │       └── HealthCheckBar.tsx      # Nút kiểm tra kết nối API & cấu hình giả lập lỗi (chế độ Mock)
│   ├── hooks/
│   │   ├── useContacts.ts        # Quản lý state CRUD, loading, error, filter
│   │   └── useApiLogs.ts         # Quản lý danh sách HTTP logs cho API Inspector
│   ├── services/
│   │   ├── httpClient.ts         # Cấu hình Axios, timeout, interceptors đo latency & ghi log
│   │   ├── contactAdapter.ts     # Chuẩn hóa dữ liệu request/response & parse lỗi thống nhất
│   │   └── contactService.ts     # Các hàm gọi CRUD: getAll, getById, create, update, remove
│   ├── types/
│   │   └── contact.ts            # Kiểu dữ liệu Contact, Payload, NormalizedApiError, HttpLogEntry
│   ├── utils/
│   │   └── validation.ts         # Hàm validate fullName, email, phone, message
│   ├── App.tsx
│   └── main.tsx
├── .env.example                  # Biến môi trường mẫu (VITE_API_BASE_URL, VITE_API_MODE, VITE_UPDATE_METHOD)
├── PROJECT_AUDIT.md              # Tài liệu khảo sát này
├── README.md                     # Giới thiệu dự án, cách chạy Mock & Live API
└── package.json
```

### 7.2. Luồng xử lý dữ liệu & quan sát HTTP
```text
UI Component (Table / Form)
   └── useContacts hook
         └── contactService (CRUD)
               └── httpClient (Axios + Request/Response Interceptor)
                     ├── Ghi log HTTP -> ApiInspectorPanel (method, URL, status, durationMs, body)
                     ├── contactAdapter (chuẩn hóa JSON & xử lý lỗi HTML/502/CORS/4xx)
                     └── Endpoint đích:
                           ├── [Mode: Mock]  http://localhost:3001/api/contacts
                           └── [Mode: Live]  https://lamir.vn/api/contacts (hoặc qua Vite proxy)
```

---

## 8. MVP Feature List & Development Roadmap

### 8.1. Danh sách chức năng MVP
1. **Quản lý danh sách liên hệ (`GET`)**: Hiển thị danh sách, trạng thái loading skeleton, empty state, nút Refresh, tìm kiếm nhanh theo tên/email/số điện thoại (client-side filter).
2. **Xem chi tiết liên hệ**: Xem toàn bộ thông tin liên hệ + chế độ xem Raw JSON của bản ghi.
3. **Tạo liên hệ mới (`POST`)**: Form nhập `fullName`, `email`, `phone`, `message`, kiểm tra hợp lệ real-time & khi submit, chống bấm gửi lặp (disable submit while loading).
4. **Cập nhật liên hệ (`PUT` / `PATCH`)**: Mở form có sẵn dữ liệu, validate tương tự, cập nhật lại danh sách sau khi server xác nhận.
5. **Xóa liên hệ (`DELETE`)**: Hộp thoại xác nhận trước khi xóa, hiển thị thông báo kết quả rõ ràng.
6. **API Diagnostics & Error Handling (Điểm nhấn Application Support)**:
   - Thanh kiểm tra kết nối API (**API Health Check** hiển thị HTTP status + latency).
   - Panel **HTTP Request / Response Inspector**: ghi lại lịch sử request gần nhất (Method, URL, Status Code, Thời gian phản hồi, Request/Response JSON, nút Copy `curl` để hỗ trợ tái hiện lỗi).
   - Xử lý rõ ràng từng nhóm lỗi: `Validation 400/422`, `Not Found 404`, `Bad Gateway 502`, `Timeout`, `Network/CORS`.
   - Bộ mô phỏng lỗi trên Mock Server (chỉ bật ở chế độ Mock) để trình diễn cách hệ thống ứng xử khi gặp lỗi API.
7. **Bộ tài liệu vận hành**: `README.md`, `docs/USER_GUIDE.md`, `docs/TROUBLESHOOTING.md`.

### 8.2. Lộ trình phát triển (Development Roadmap)
| Giai đoạn | Hạng mục công việc | Đầu ra chính |
|---|---|---|
| **Phase 1: Khởi tạo & Mock API** | Khởi tạo project Vite + React + TypeScript + Tailwind CSS + Lucide + Axios; dựng `mock-server` chạy REST API cục bộ hỗ trợ đủ CRUD & error simulation; cấu hình `.env.example` & Git. | App chạy local, Mock API phản hồi chuẩn HTTP. |
| **Phase 2: Tầng API & Validation** | Xây dựng `httpClient` với interceptor ghi log, `contactAdapter` xử lý lỗi an toàn (kể cả `502` HTML), `contactService`, và `validation.ts`. | Lớp dịch vụ gọi API hoàn chỉnh, không phụ thuộc UI. |
| **Phase 3: Giao diện CRUD MVP** | Xây dựng `Header`, `StatusBanner`, `ContactTable`, `ContactFormModal`, `ContactDetailDrawer`, `DeleteConfirmModal` và hook `useContacts`. | Thực hiện trọn vẹn luồng Xem / Tìm kiếm / Thêm / Sửa / Xóa. |
| **Phase 4: Application Support Diagnostics** | Xây dựng `ApiInspectorPanel`, `HealthCheckBar`, nút chuyển chế độ kiểm tra Live vs Mock và tính năng Copy `curl`. | Quan sát trực tiếp Request/Response và phân loại lỗi trên UI. |
| **Phase 5: Kiểm thử & Tài liệu** | Kiểm thử toàn bộ kịch bản (happy path, invalid input, 404, 500, 502 thực tế từ `lamir.vn`, timeout); viết `README.md`, `USER_GUIDE.md`, `TROUBLESHOOTING.md`. | Dự án hoàn chỉnh sẵn sàng đưa vào portfolio. |

---

## 9. Acceptance Criteria

Dự án được coi là đạt chuẩn MVP khi thỏa mãn đầy đủ các tiêu chí sau:

### Chức năng & Dữ liệu
- [ ] Hiển thị danh sách liên hệ từ API (Mock REST server), có xử lý trạng thái Loading, Empty và Error.
- [ ] Tạo mới, xem chi tiết, chỉnh sửa và xóa liên hệ thành công; dữ liệu đồng bộ chính xác với API server.
- [ ] Form chặn dữ liệu không hợp lệ (`fullName`, `email`, `phone`, `message`) trước khi gửi request và hiển thị thông báo lỗi rõ ràng theo từng trường.

### Xử lý lỗi & Chẩn đoán HTTP (Application Support Focus)
- [ ] Khi trỏ tới `https://lamir.vn/api/contacts` (đang trả `502 Bad Gateway` / lỗi CORS), ứng dụng **không bị crash** (không vỡ JSON parse), hiển thị thông báo lỗi dễ hiểu kèm mã/nguyên nhân kỹ thuật và nút thử lại.
- [ ] Khi gặp lỗi `400`/`404`/`500`/`502` hoặc Timeout (kiểm thử qua chế độ mô phỏng lỗi trên Mock Server), UI hiển thị đúng thông điệp phân loại lỗi tương ứng.
- [ ] **API Inspector** ghi nhận chính xác tối thiểu các thông tin: Timestamp, HTTP Method, Endpoint URL, Status Code, Latency (ms), Request Body và Response Body/Error Preview.
- [ ] Không hardcode hay ngụy tạo dữ liệu thành công cho Live API khi Live API đang lỗi; UI phân biệt rõ trạng thái đang kết nối **Mock API** hay **Live API**.

### Chất lượng mã nguồn & Tài liệu
- [ ] Ứng dụng build production (`npm run build`) thành công không có lỗi TypeScript/Vite.
- [ ] Giao diện responsive gọn gàng trên màn hình desktop và mobile.
- [ ] Có đầy đủ `README.md`, `docs/USER_GUIDE.md`, `docs/TROUBLESHOOTING.md` kèm hướng dẫn tái hiện và chẩn đoán sự cố HTTP thực tế (bao gồm case `502 Bad Gateway` của `lamir.vn`).

