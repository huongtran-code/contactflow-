# ContactFlow – QA, Live API Audit & API Testing Report

> **Last Verified:** 2026-12-06 (UTC+7)
> **Test Environment:** Windows, Node.js `v24.15.0`, Vite (`dist/` production preview & dev server), Playwright + Microsoft Edge, Node Built-in Test Runner (`node:test`)
> **Postman Collection:** [ContactFlow.postman_collection.json](./ContactFlow.postman_collection.json)

---

## 1. Live API Investigation (`https://lamir.vn/api/contacts`)

Trước khi triển khai và trong quá trình kiểm thử (`2026-12-05`), hệ thống đã thực hiện khảo sát không phá hủy đối với API tham chiếu `https://lamir.vn/api/contacts`:

| Hạng mục kiểm tra | Kết quả thực tế quan sát | Chẩn đoán Application Support |
|---|---|---|
| **DNS Resolution** | `lamir.vn` -> `14.224.210.249` | Bình thường |
| **TLS / HTTPS** | `TLSv1.3`, Let's Encrypt (`CN=YE1`), hạn tới `Jan 25 2027` | Bình thường |
| **`GET https://lamir.vn/`** | `200 OK`, `Content-Type: text/html`, `Server: nginx/1.24.0 (Ubuntu)` | Reverse proxy nginx đang chạy |
| **`OPTIONS / GET / POST / PUT / PATCH / DELETE` trên `/api/contacts` & `/api/contacts/999999999`** | **`HTTP 502 Bad Gateway`**, `Content-Type: text/html` (166 bytes), **không có header `Access-Control-*`** | Dịch vụ backend upstream sau nginx cho `/api/*` đang dừng hoặc không kết nối được |

### Tác động kỹ thuật & Quyết định kiến trúc
1. **CORS Masking:** Khi trình duyệt gọi `https://lamir.vn/api/contacts` từ `localhost`, trang HTML `502` của nginx không kèm header `Access-Control-Allow-Origin` nên trình duyệt chặn đọc response -> dễ gây nhầm lẫn thành lỗi CORS nếu không đối chiếu bằng `curl -i`.
2. **Cô lập tuyệt đối `DEMO MODE` vs `REAL API`:** Ứng dụng mặc định chạy **DEMO MODE** (`mock://demo.contactflow.local/api/contacts`) để phát triển & kiểm thử đầy đủ CRUD. Khi chuyển sang **REAL API**, ứng dụng gọi Axios trực tiếp và **tuyệt đối không trộn dữ liệu mẫu vào bảng** khi server lỗi.
3. **Minh bạch kiểm thử:** Mọi thao tác ghi dữ liệu thật (`POST`/`PUT`/`PATCH`/`DELETE`) trên `https://lamir.vn/api/contacts` được giữ nguyên trạng thái **`BLOCKED (Upstream 502)`** và chỉ đánh giá lại khi backend thực tế khôi phục.

---

## 2. API Contract, Endpoints & Error Matrix

### 2.1. Base URLs & Standard Headers
- **REAL API Base URL:** `https://lamir.vn/api/contacts` *(Observed: `502 Bad Gateway`)*
- **DEMO MODE Base URL:** `mock://demo.contactflow.local/api/contacts` *(Verified: `PASS`)*
- **Request Headers:** `Accept: application/json`, `Content-Type: application/json` (cho `POST`/`PUT`/`PATCH`). Các header/trường nhạy cảm (`authorization`, `token`, `apiKey`, `password`, `stack`) được tự động che thành `[REDACTED]` trong API Monitor.

### 2.2. Endpoint Test Matrix
| # | Method | Endpoint | Mục đích | Expected Status | Live API (`lamir.vn`) | Demo Mode |
|---|---|---|---|---|---|---|
| 1 | `GET` | `/api/contacts` | Lấy danh sách liên hệ | `200 OK` | `502 Bad Gateway` (`BLOCKED`) | `200 OK` (`PASS`) |
| 2 | `GET` | `/api/contacts/{id}` | Lấy chi tiết 1 liên hệ | `200 OK` | `502 Bad Gateway` (`BLOCKED`) | `200 OK` (`PASS`) |
| 3 | `POST` | `/api/contacts` | Tạo liên hệ mới | `201 Created` | `502 Bad Gateway` (`BLOCKED`) | `201 Created` (`PASS`) |
| 4 | `PUT` | `/api/contacts/{id}` | Cập nhật toàn bộ | `200 OK` | `502 Bad Gateway` (`BLOCKED`) | `200 OK` (`PASS`) |
| 5 | `PATCH` | `/api/contacts/{id}` | Cập nhật từng phần | `200 OK` | `502 Bad Gateway` (`BLOCKED`) | `200 OK` (`PASS`) |
| 6 | `DELETE` | `/api/contacts/{id}` | Xóa liên hệ | `200` / `204` | `502 Bad Gateway` (`BLOCKED`) | `200 OK` (`PASS`) |

### 2.3. JSON Schema (Giữ nguyên tên trường theo contract)
```json
{
  "id": 105,
  "fullName": "Do Thanh Tung",
  "email": "tung.do@qa-support.vn",
  "phone": "+84 909 111 222",
  "message": "Created during automated E2E QA pass."
}
```

### 2.4. HTTP Error Normalization Matrix (`src/utils/errorHandler.js`)
| Tình huống lỗi | HTTP Status | Internal Code | Cách xử lý trên Frontend |
|---|---|---|---|
| **Bad Request** | `400` | `BAD_REQUEST` | Giữ modal mở, hiển thị thông báo kiểm tra lại dữ liệu. |
| **Unauthorized** | `401` | `UNAUTHORIZED` | Hiển thị `401 Unauthorized`, không lộ credential. |
| **Forbidden** | `403` | `FORBIDDEN` | Hiển thị `403 Forbidden`. |
| **Not Found** | `404` | `NOT_FOUND` | Hiển thị `404 Not Found` + ghi log API Monitor. |
| **Internal Server Error** | `500` | `INTERNAL_SERVER_ERROR` | Thông báo thân thiện (không stack trace) + nút Retry. |
| **Bad Gateway (`lamir.vn`)** | `502` | `BAD_GATEWAY` | Phát hiện an toàn body `text/html`, tránh lỗi `JSON.parse`, đề xuất chuyển Demo Mode hoặc Retry. |
| **Network / CORS / No Response** | `null` | `NETWORK_OR_NO_RESPONSE` | Xóa sạch bảng (tránh trộn dữ liệu Demo), báo lỗi kết nối rõ ràng. |
| **Request Timeout** | `null` | `REQUEST_TIMEOUT` | Hủy request theo `VITE_API_TIMEOUT_MS` (`8000 ms`), báo lỗi Timeout. |
| **Invalid JSON** | `200` | `INVALID_JSON` | Bắt tại `parseResponseDataSafely()` trong `src/services/api.js`. |

### 2.5. Hướng dẫn kiểm thử bằng `curl` & Postman
```bash
# Kiểm tra nhanh trạng thái Live API & CORS preflight
curl -i -H "Accept: application/json" https://lamir.vn/api/contacts
curl -i -X OPTIONS -H "Origin: http://localhost:5173" -H "Access-Control-Request-Method: POST" https://lamir.vn/api/contacts
```
- **Postman Collection:** Import [`docs/ContactFlow.postman_collection.json`](./ContactFlow.postman_collection.json) vào Postman (gồm 8 request CRUD + negative test `400`/`404` kèm biến `baseUrl`, `contactId` và script `pm.test`).

---

## 3. Verification Summary (Phân tách rõ phạm vi kiểm thử)

| Phạm vi kiểm thử (Test Scope) | Tổng số | PASS | FAIL | BLOCKED | Ghi chú xác minh |
|---| :---: | :---: | :---: | :---: |---|
| **Automated Unit & Integration (`npm test` / `node:test`)** | 14 | **14** | 0 | 0 | Validation, Redaction, Demo CRUD (`GET/POST/PUT/PATCH/DELETE`), 9 Error Scenarios, Axios HTML `502` normalization. Chạy tự động trên GitHub Actions CI. |
| **DEMO MODE — Functional E2E (`TC-01` – `TC-08`)** | 8 | **8** | 0 | 0 | Thực thi qua Playwright + Edge trên ứng dụng chạy thật. |
| **Error Handling, Offline & REAL API Isolation (`TC-09` – `TC-11`)** | 3 | **3** | 0 | 0 | Demo Error Simulation (`no_response`, `500`), trình duyệt offline ở `REAL API` và probe thực tế `lamir.vn` (`502`). |
| **Responsive Matrix (`RS-01` – `RS-03`)** | 3 | **3** | 0 | 0 | Desktop `1440x900`, Tablet `768x1024`, Mobile `390x844` (`0` overflow, `0` page errors). |
| **Live API Write Operations (`POST`/`PUT`/`PATCH`/`DELETE` trên `lamir.vn`)** | 4 | 0 | 0 | **4 (BLOCKED)** | Server `https://lamir.vn/api/*` trả về `502 Bad Gateway` (`nginx/1.24.0`). **Không đánh dấu PASS.** |

---

## 4. Functional Test Cases (`TC-01` – `TC-11`)

### TC-01 — Xem danh sách liên hệ
- **Preconditions:** Ứng dụng chạy ở `DEMO MODE` với 4 liên hệ mẫu (`#101`–`#104`).
- **Steps:** Mở ứng dụng -> chọn **Contacts** trên Sidebar -> kiểm tra bảng và Header.
- **Test Data:** Seeded Demo dataset (`#101`–`#104`).
- **Expected Result:** Hiển thị bảng đủ 6 cột (`ID`, `Full Name`, `Email`, `Phone`, `Message`, `Actions`), 4 bản ghi mẫu, nhãn `DEMO DATA`.
- **Actual Result:** Rendered 4 seeded Demo contacts with exact 6 columns and `Demo API Connected` header badge.
- **Status:** `PASS`

### TC-02 — Tìm kiếm liên hệ
- **Preconditions:** Đang ở trang **Contacts** với 4 liên hệ mẫu.
- **Steps:** Lần lượt nhập `Bao`, `thuha.le@fintechdemo.vn`, `938 221`, `khongtontai999` -> bấm **Clear Search**.
- **Test Data:** `Bao` / `thuha.le@fintechdemo.vn` / `938 221` / `khongtontai999`.
- **Expected Result:** Lọc chính xác 1 dòng cho 3 truy vấn đầu; hiển thị `No matching contacts` cho truy vấn không khớp; **Clear Search** khôi phục 4 dòng.
- **Actual Result:** Filtered accurately by name (1), email (1), phone (1); showed `No matching contacts` and restored 4 rows after Clear Search.
- **Status:** `PASS`

### TC-03 — Thêm liên hệ hợp lệ
- **Preconditions:** Trang **Contacts** (`DEMO MODE`), có 4 liên hệ.
- **Steps:** Bấm **Add Contact** -> nhập dữ liệu hợp lệ -> bấm **Create Contact** -> kiểm tra bảng & **API Monitor**.
- **Test Data:** `fullName: "Do Thanh Tung"`, `email: "tung.do@qa-support.vn"`, `phone: "+84 909 111 222"`, `message: "Created during automated E2E QA pass."`.
- **Expected Result:** `POST /api/contacts` (`201`), toast `Contact Created`, bảng tăng lên 5 dòng, ghi nhận trên API Monitor.
- **Actual Result:** `POST` returned `201`, modal closed, toast `Contact Created` displayed, table updated to 5 rows (`#105`), logged in API Monitor.
- **Status:** `PASS`

### TC-04 — Thêm liên hệ thiếu tên
- **Preconditions:** Modal **Add New Contact** đang mở.
- **Steps:** Để trống `Full Name`, nhập `Email`/`Phone` hợp lệ -> bấm **Create Contact**.
- **Test Data:** `fullName: ""`, `email: "missingname@company.vn"`, `phone: "+84 909 222 333"`.
- **Expected Result:** Chặn gửi `POST`, hiển thị lỗi `Full Name is required.` dưới ô input, modal vẫn mở.
- **Actual Result:** Submit blocked on client, displayed `Full Name is required.`, modal stayed open, zero `POST` request sent.
- **Status:** `PASS`

### TC-05 — Thêm email sai định dạng
- **Preconditions:** Modal **Add New Contact** đang mở.
- **Steps:** Nhập `Full Name`/`Phone` hợp lệ, nhập `invalid-email-format` vào `Email` -> bấm **Create Contact**.
- **Test Data:** `email: "invalid-email-format"`.
- **Expected Result:** Chặn gửi `POST`, hiển thị lỗi định dạng email hợp lệ dưới ô `Email`.
- **Actual Result:** Blocked submit and displayed `Please enter a valid email address (e.g. name@company.com).`.
- **Status:** `PASS`

### TC-06 — Chỉnh sửa liên hệ
- **Preconditions:** Bản ghi `Do Thanh Tung` (`#105`) tồn tại trong bảng.
- **Steps:** Bấm **Edit** trên `#105` -> sửa `Message` thành `Updated via PUT during E2E QA.` -> bấm **Save Changes**.
- **Test Data:** `id: 105`, `message: "Updated via PUT during E2E QA."`.
- **Expected Result:** `PUT /api/contacts/105` (`200 OK`), toast `Contact Updated`, bảng cập nhật ngay.
- **Actual Result:** `PUT` returned `200`, toast `Contact Updated` appeared, row message updated immediately.
- **Status:** `PASS`

### TC-07 — Xóa liên hệ
- **Preconditions:** Bản ghi `#105` tồn tại trong bảng (tổng 5 liên hệ).
- **Steps:** Bấm **Delete** trên `#105` -> bấm **Confirm Delete**.
- **Test Data:** `id: 105` (`Do Thanh Tung`).
- **Expected Result:** `DELETE /api/contacts/105` (`200 OK`), toast `Contact Deleted`, hàng bị xóa (còn 4).
- **Actual Result:** `DELETE` returned `200`, toast `Contact Deleted` appeared, row removed from `<tbody>` (4 rows remaining).
- **Status:** `PASS`

### TC-08 — Xác nhận thao tác xóa
- **Preconditions:** Bản ghi `#105` tồn tại trong bảng.
- **Steps:** Bấm **Delete** trên `#105` -> kiểm tra thông tin hiển thị trong hộp thoại -> bấm **Cancel**.
- **Test Data:** `id: 105` (`Do Thanh Tung`).
- **Expected Result:** Mở hộp thoại hiển thị Tên, Email, SĐT, ID; bấm `Cancel` đóng hộp thoại mà không xóa bản ghi.
- **Actual Result:** Modal displayed Name, Email, Phone, and `ID: 105`; clicking `Cancel` aborted deletion and preserved the record. Evidence: [09-delete-confirm-modal.png](./screenshots/09-delete-confirm-modal.png).
- **Status:** `PASS`

### TC-09 — API không phản hồi
- **Preconditions:** Ứng dụng ở `DEMO MODE`.
- **Steps:** Vào **Settings** -> chọn `Error Simulation = API Not Responding` -> **Save & Apply Settings** -> mở **Contacts**.
- **Test Data:** `demoErrorSimulation = "no_response"`.
- **Expected Result:** Không crash UI; hiển thị Error State `Failed to Load Contacts` với thông báo `API Not Responding` và nút Retry.
- **Actual Result:** Rendered clean Error State (`API Not Responding`), red Header status, Retry button, `0` uncaught page errors.
- **Status:** `PASS`

### TC-10 — Mất kết nối Internet
- **Preconditions:** Đã chuyển sang **REAL API** (`https://lamir.vn/api/contacts`).
- **Steps:** Bật chế độ ngoại tuyến trình duyệt (`offline = true`) -> mở **Contacts** -> bấm **Retry Request**.
- **Test Data:** `mode = "real"`, browser `offline = true`.
- **Expected Result:** Hiển thị `Network Error / API Not Responding`; bảng giữ 0 dòng (không rò rỉ dữ liệu Demo).
- **Actual Result:** Normalized to `Network Error / API Not Responding`, `0` rows rendered (strict isolation verified). Evidence: [10-real-api-error.png](./screenshots/10-real-api-error.png).
- **Status:** `PASS`

### TC-11 — API trả về lỗi HTTP
- **Preconditions:** Ứng dụng chạy bình thường.
- **Steps:** (1) Bật mô phỏng `500` trên Settings -> kiểm tra Contacts & API Monitor; (2) Chạy kiểm thử tự động 9 mã lỗi + gọi thực tế `GET https://lamir.vn/api/contacts`.
- **Test Data:** Demo `500` + 9 scenarios + Live `GET https://lamir.vn/api/contacts`.
- **Expected Result:** Chuẩn hóa thông báo thân thiện (không stack trace), không vỡ JSON parse khi nhận HTML `502`.
- **Actual Result:** HTTP `500` rendered clean error state ([05-error-handling.png](./screenshots/05-error-handling.png)); live `lamir.vn` `502` normalized cleanly (`code: BAD_GATEWAY`); `14/14` tests in `npm test` passed.
- **Status:** `PASS`

---

## 5. Responsive Testing Matrix

| Test ID | Viewport | Thiết bị | Hạng mục kiểm tra | Kết quả thực tế | Bằng chứng ảnh | Status |
|---|---|---|---|---|---|---|
| `RS-01` | `1440x900` | Desktop | Fixed Sidebar, 4-column Stats, 6-column Table, Modals, REAL API Error | `horizontal_overflow: false`, `0` console/page errors | [01-dashboard.png](./screenshots/01-dashboard.png), [09-delete-confirm-modal.png](./screenshots/09-delete-confirm-modal.png), [10-real-api-error.png](./screenshots/10-real-api-error.png) | **PASS** |
| `RS-02` | `768x1024` | Tablet | Hamburger menu, lưới Stat Cards 2 cột, Dashboard & Contacts | `hamburger_visible: true`, `horizontal_overflow: false` | [11-tablet-responsive.png](./screenshots/11-tablet-responsive.png) | **PASS** |
| `RS-03` | `390x844` | Mobile | Slide-over Drawer mở/đóng, Toolbar xếp dọc, bảng cuộn ngang độc lập | `drawer_visible: true`, `horizontal_overflow: false` | [08-mobile-responsive.png](./screenshots/08-mobile-responsive.png), [12-mobile-drawer-open.png](./screenshots/12-mobile-drawer-open.png) | **PASS** |

---

## 6. Bug Tracking & Resolution Log

| Bug ID | Severity | Phát hiện tại | Nguyên nhân gốc (Root Cause) | Khắc phục (Fix) | Trạng thái |
|---|---|---|---|---|---|
| `BUG-QA-01` | Medium | `TC-09` (E2E Settings) | `demoLatencyMs = 260` vi phạm `step={50}` trên `<input type="number">` khiến HTML5 validation chặn lưu Settings. | Đổi mặc định thành `250` (`src/utils/config.js`) và `step={10}` (`src/pages/SettingsPage.jsx`). | **Fixed & Verified** |
| `BUG-QA-02` | Low | Fresh load Console check | Thiếu favicon gây lỗi `404` cho `/favicon.ico`. | Thêm inline SVG favicon trong `index.html`. | **Fixed & Verified (`0` errors)** |
| `BUG-QA-03` | Low | Visual audit (`07-documentation.png`) | Một số chuỗi kỹ thuật trong `src/pages/DocumentationPage.jsx` hiển thị dấu backtick thô. | Thay toàn bộ bằng thẻ `<code>` và chụp lại bộ ảnh sạch từ bản production `dist/`. | **Fixed & Verified** |

