# Functional Testing Report – ContactFlow

> **Test Date:** 2026-12-05 (UTC+7)
> **Environment:** Windows, Node.js `v24.15.0`, Vite dev server (`http://localhost:5173`), Headless Chromium (Microsoft Edge via Playwright)
> **Viewport Verified:** Desktop `1440x900`, Tablet `768x1024`, & Mobile `390x844`
> **API Context:** Live API `https://lamir.vn/api/contacts` returned `HTTP 502 Bad Gateway` during audit; therefore CRUD functional tests (`TC-01` – `TC-08`) were executed end-to-end against **DEMO MODE (Mock API)**, error & offline isolation tests (`TC-09` – `TC-11`) were executed across both **DEMO MODE Error Simulation** and **REAL API mode** (including browser offline state).

---

## Summary (Phân tách rõ phạm vi kiểm thử)

| Phạm vi kiểm thử (Test Scope) | Tổng số | PASS | FAIL | BLOCKED | Ghi chú xác minh |
|---| :---: | :---: | :---: | :---: |---|
| **DEMO MODE — CRUD, Search, Validation & Confirm Delete (`TC-01` – `TC-08`)** | 8 | **8** | 0 | 0 | Thực thi trực tiếp qua Playwright + Edge trên `http://localhost:5173`. |
| **Error Handling, Offline & REAL API Isolation (`TC-09` – `TC-11`)** | 3 | **3** | 0 | 0 | Thực thi trên Demo Error Simulation, trình duyệt offline ở `REAL API` và probe thực tế `lamir.vn` (`502`). |
| **Live API Write Operations (`POST`/`PUT`/`PATCH`/`DELETE` trên `lamir.vn`)** | 4 | 0 | 0 | **4 (BLOCKED)** | Không thể kiểm chứng do `https://lamir.vn/api/*` trả về `HTTP 502 Bad Gateway` (`nginx/1.24.0`). **Không đánh dấu PASS.** |

---

## Bug Tracking & Resolution Log

| Bug ID | Severity | Phát hiện tại | Nguyên nhân gốc (Root Cause) | Khắc phục (Fix) | Trạng thái xác minh |
|---|---|---|---|---|---|
| `BUG-QA-01` | Medium | `TC-09` (E2E Settings -> Contacts) | `DEFAULT_CONFIG.demoLatencyMs = 260` không chia hết cho `step={50}` trên `<input type="number">` khiến HTML5 native validation chặn bấm **Save & Apply Settings**. | Đổi mặc định `demoLatencyMs` thành `250` trong `src/utils/config.js` và đổi `step={10}` trong `src/pages/SettingsPage.jsx`. | **Fixed & Verified (`PASS`)** |
| `BUG-QA-02` | Low | Fresh load Console check | Trình duyệt gửi yêu cầu `/favicon.ico` nhưng chưa có favicon nên log `404` trong Console. | Bổ sung inline SVG favicon vào `index.html`. | **Fixed & Verified (`0` console errors)** |
| `BUG-QA-03` | Low | Portfolio Audit (`07-documentation.png`) | Một số chuỗi kỹ thuật trong `src/pages/DocumentationPage.jsx` chứa dấu backtick thô (`` `https://lamir.vn/...` ``, `` `localStorage` ``) thay vì thẻ `<code>`. | Thay toàn bộ backtick thô bằng thẻ `<code>` có styling đồng nhất trong `src/pages/DocumentationPage.jsx` và chụp lại ảnh từ bản production `dist/`. | **Fixed & Verified (`PASS`)** |

---

## Functional Test Cases

### TC-01 — Xem danh sách liên hệ
- **Test Case ID:** `TC-01`
- **Test Scenario:** Xem danh sách liên hệ trên trang Contacts.
- **Preconditions:** Ứng dụng đang chạy tại `http://localhost:5173` ở chế độ `DEMO MODE` với dữ liệu khởi tạo (4 liên hệ mẫu).
- **Test Steps:**
  1. Mở ứng dụng tại `http://localhost:5173`.
  2. Trên thanh Sidebar bên trái, bấm mục **Contacts**.
  3. Quan sát bảng dữ liệu và thanh trạng thái API trên Header.
- **Test Data:** Seeded Demo dataset (`#101` – `#104`).
- **Expected Result:**
  - Hiển thị trạng thái loading ngắn rồi tải bảng danh sách liên hệ.
  - Bảng có đủ 6 cột: `ID`, `Full Name`, `Email`, `Phone`, `Message`, `Actions`.
  - Hiển thị đủ 4 bản ghi mẫu và nhãn `DEMO DATA`.
- **Actual Result:** Rendered 4 seeded Demo Mode contacts (`#101`–`#104`) with exact 6 columns (`ID`, `FULL NAME`, `EMAIL`, `PHONE`, `MESSAGE`, `ACTIONS`) and `Showing 4 of 4 contacts DEMO DATA`. Header displayed `Demo API Connected`.
- **Status:** `PASS`

---

### TC-02 — Tìm kiếm liên hệ
- **Test Case ID:** `TC-02`
- **Test Scenario:** Tìm kiếm liên hệ theo tên, email, số điện thoại và trường hợp không có kết quả.
- **Preconditions:** Đang ở trang **Contacts** với 4 liên hệ mẫu.
- **Test Steps:**
  1. Nhập `Bao` vào ô tìm kiếm (`Search by full name, email, or phone...`).
  2. Thay bằng `thuha.le@fintechdemo.vn`.
  3. Thay bằng `938 221`.
  4. Thay bằng chuỗi không tồn tại `khongtontai999`.
  5. Bấm nút **Clear Search**.
- **Test Data:**
  - Theo tên: `Bao`
  - Theo email: `thuha.le@fintechdemo.vn`
  - Theo số điện thoại: `938 221`
  - Không khớp: `khongtontai999`
- **Expected Result:**
  - Lọc chính xác 1 bản ghi tương ứng ở mỗi bước 1, 2, 3.
  - Bước 4 hiển thị Empty state `No matching contacts` cùng nút `Clear Search`.
  - Bước 5 khôi phục đủ 4 bản ghi.
- **Actual Result:** Filtered accurately to 1 row by name (`Bao`), 1 row by email (`thuha.le@fintechdemo.vn`), and 1 row by phone (`938 221`); displayed `No matching contacts` for `khongtontai999`; clicking `Clear Search` restored all 4 rows.
- **Status:** `PASS`

---

### TC-03 — Thêm liên hệ hợp lệ
- **Test Case ID:** `TC-03`
- **Test Scenario:** Thêm mới một liên hệ với dữ liệu hợp lệ.
- **Preconditions:** Đang ở trang **Contacts** (`DEMO MODE`), danh sách hiện có 4 liên hệ.
- **Test Steps:**
  1. Bấm nút **Add Contact**.
  2. Nhập đầy đủ thông tin hợp lệ vào các trường `Full Name`, `Email`, `Phone`, `Message`.
  3. Bấm **Create Contact**.
  4. Kiểm tra bảng Contacts và trang **API Monitor**.
- **Test Data:**
  ```json
  {
    "fullName": "Do Thanh Tung",
    "email": "tung.do@qa-support.vn",
    "phone": "+84 909 111 222",
    "message": "Created during automated E2E QA pass."
  }
  ```
- **Expected Result:**
  - Gửi `POST /api/contacts` thành công (`201 Created`).
  - Modal đóng lại, hiển thị toast `Contact Created`.
  - Bản ghi mới xuất hiện trên bảng (tổng tăng từ 4 lên 5) và được ghi nhận trong API Monitor.
- **Actual Result:** `POST /api/contacts` returned `201`, modal closed, toast `Contact Created` displayed, table updated from 4 to 5 rows with `Do Thanh Tung` (`#105`), and API Monitor recorded the exact `POST` request/response.
- **Status:** `PASS`

---

### TC-04 — Thêm liên hệ thiếu tên
- **Test Case ID:** `TC-04`
- **Test Scenario:** Kiểm tra validation khi bỏ trống trường bắt buộc `Full Name`.
- **Preconditions:** Modal **Add New Contact** đang mở.
- **Test Steps:**
  1. Để trống trường `Full Name`.
  2. Nhập `Email`, `Phone`, `Message` hợp lệ.
  3. Bấm **Create Contact**.
- **Test Data:**
  - `fullName`: `""`
  - `email`: `missingname@company.vn`
  - `phone`: `+84 909 222 333`
  - `message`: `Missing full name check`
- **Expected Result:**
  - Chặn gửi request `POST`.
  - Hiển thị lỗi `Full Name is required.` ngay dưới ô `Full Name`.
  - Modal vẫn mở để người dùng sửa.
- **Actual Result:** Form submission was blocked on client side, inline error `Full Name is required.` appeared under `fullName`, modal stayed open, and no `POST` request was sent.
- **Status:** `PASS`

---

### TC-05 — Thêm email sai định dạng
- **Test Case ID:** `TC-05`
- **Test Scenario:** Kiểm tra validation khi nhập Email sai cú pháp.
- **Preconditions:** Modal **Add New Contact** đang mở.
- **Test Steps:**
  1. Nhập `Full Name` và `Phone` hợp lệ.
  2. Nhập `invalid-email-format` vào ô `Email`.
  3. Bấm **Create Contact**.
- **Test Data:**
  - `fullName`: `Do Thanh Tung`
  - `email`: `invalid-email-format`
  - `phone`: `+84 909 222 333`
- **Expected Result:**
  - Chặn gửi request `POST`.
  - Hiển thị thông báo lỗi định dạng email dưới ô `Email`.
- **Actual Result:** Blocked form submission and displayed inline error `Please enter a valid email address (e.g. name@company.com).` under the Email field.
- **Status:** `PASS`

---

### TC-06 — Chỉnh sửa liên hệ
- **Test Case ID:** `TC-06`
- **Test Scenario:** Chỉnh sửa thông tin liên hệ đã tồn tại.
- **Preconditions:** Bản ghi `Do Thanh Tung` (`#105`) đang tồn tại trong bảng **Contacts**.
- **Test Steps:**
  1. Bấm nút **Edit** tại hàng `#105` (`Do Thanh Tung`).
  2. Đổi nội dung `Message` thành `Updated via PUT during E2E QA.`.
  3. Bấm **Save Changes**.
- **Test Data:**
  - `id`: `105`
  - `message` (mới): `Updated via PUT during E2E QA.`
- **Expected Result:**
  - Gửi `PUT /api/contacts/105` trả về `200 OK`.
  - Hiển thị toast `Contact Updated` và cập nhật ngay dữ liệu trên bảng.
- **Actual Result:** `PUT /api/contacts/105` returned `200`, toast `Contact Updated` appeared, table row immediately reflected `Updated via PUT during E2E QA.`, and request/response logged in API Monitor.
- **Status:** `PASS`

---

### TC-07 — Xóa liên hệ
- **Test Case ID:** `TC-07`
- **Test Scenario:** Xóa một liên hệ sau khi xác nhận.
- **Preconditions:** Bản ghi `Do Thanh Tung` (`#105`) đang tồn tại trong bảng **Contacts** (tổng 5 liên hệ).
- **Test Steps:**
  1. Bấm nút **Delete** tại hàng `#105`.
  2. Trong hộp thoại `Delete Contact?`, bấm **Confirm Delete**.
- **Test Data:** Contact `ID: 105` (`Do Thanh Tung`).
- **Expected Result:**
  - Gửi `DELETE /api/contacts/105` trả về `200 OK`.
  - Hộp thoại đóng, hiển thị toast `Contact Deleted`.
  - Hàng `#105` bị xóa khỏi bảng (tổng giảm từ 5 về 4).
- **Actual Result:** `DELETE /api/contacts/105` returned `200`, displayed `Contact Deleted` toast, removed `Do Thanh Tung` from `<tbody>` (row count returned to 4), and recorded the `DELETE` call in API Monitor.
- **Status:** `PASS`

---

### TC-08 — Xác nhận thao tác xóa
- **Test Case ID:** `TC-08`
- **Test Scenario:** Kiểm tra hộp thoại xác nhận trước khi xóa và nút hủy (Cancel).
- **Preconditions:** Bản ghi `Do Thanh Tung` (`#105`) đang tồn tại trong bảng **Contacts**.
- **Test Steps:**
  1. Bấm nút **Delete** tại hàng `#105`.
  2. Kiểm tra thông tin bản ghi hiển thị trong hộp thoại xác nhận (`Full Name`, `Email`, `Phone`, `ID`).
  3. Bấm nút **Cancel**.
- **Test Data:** Contact `ID: 105` (`Do Thanh Tung`).
- **Expected Result:**
  - Không xóa ngay khi bấm nút Delete trên bảng; hộp thoại `Delete Contact?` mở ra với đầy đủ thông tin nhận diện bản ghi.
  - Khi bấm `Cancel`, hộp thoại đóng, không gửi request `DELETE`, bản ghi vẫn còn nguyên trong bảng.
- **Actual Result:** Confirmation modal `Delete Contact?` opened displaying Name, Email, Phone, and `ID: 105` with `Cancel` and `Confirm Delete` actions; clicking `Cancel` closed the modal without deleting and kept `Do Thanh Tung` intact.
- **Status:** `PASS`

---

### TC-09 — API không phản hồi
- **Test Case ID:** `TC-09`
- **Test Scenario:** Kiểm tra phản ứng của ứng dụng khi API không trả về phản hồi (no response / upstream drop).
- **Preconditions:** Ứng dụng đang chạy ở `DEMO MODE`.
- **Test Steps:**
  1. Vào **Settings** -> mục **Demo Mode Testing Controls**.
  2. Chọn `Error Simulation Scenario` = `API Not Responding` (`no_response`).
  3. Bấm **Save & Apply Settings**.
  4. Chuyển sang trang **Contacts** và kiểm tra giao diện.
- **Test Data:** `demoErrorSimulation = "no_response"`.
- **Expected Result:**
  - Ứng dụng không bị crash hoặc màn hình trắng.
  - Hiển thị Error State (`Failed to Load Contacts`) với thông báo dễ hiểu `API Not Responding` và nút `Retry Request`.
  - Trạng thái trên Header chuyển sang lỗi màu đỏ.
- **Actual Result:** Displayed clean Error State (`Failed to Load Contacts`) with user-friendly `API Not Responding` explanation, red error status badge in Header, and functional `Retry Request` button; zero uncaught page errors.
- **Status:** `PASS`

---

### TC-10 — Mất kết nối Internet
- **Test Case ID:** `TC-10`
- **Test Scenario:** Kiểm tra xử lý lỗi và cách ly dữ liệu khi mất kết nối Internet ở chế độ `REAL API`.
- **Preconditions:** Đã chuyển **Data Source Mode** sang `REAL API` (`https://lamir.vn/api/contacts`).
- **Test Steps:**
  1. Vào **Settings**, chọn **REAL API** và bấm **Save & Apply Settings**.
  2. Bật chế độ ngoại tuyến của trình duyệt (`offline = true`).
  3. Chuyển sang **Contacts** và bấm **Retry Request**.
  4. Quan sát thông báo lỗi và kiểm tra xem có dữ liệu demo nào bị trộn vào bảng hay không.
- **Test Data:** `mode = "real"`, browser network `offline = true`.
- **Expected Result:**
  - Bắt lỗi mạng từ Axios và hiển thị thông báo `Network Error / API Not Responding` rõ ràng, không lộ stack trace.
  - Bảng liên hệ không hiển thị hay trộn dữ liệu giả từ `DEMO MODE`.
- **Actual Result:** Axios network error normalized cleanly to `Network Error / API Not Responding`, Error State rendered with Retry option, and table had 0 rows (strict isolation — zero demo data leaked).
- **Status:** `PASS`

---

### TC-11 — API trả về lỗi HTTP
- **Test Case ID:** `TC-11`
- **Test Scenario:** Kiểm tra ứng dụng khi API trả về các mã lỗi HTTP (`400`, `401`, `403`, `404`, `500`, và `502` thực tế từ `lamir.vn`).
- **Preconditions:** Ứng dụng đang chạy tại `http://localhost:5173`.
- **Test Steps:**
  1. (Browser E2E) Vào **Settings** (`DEMO MODE`), chọn `Error Simulation Scenario` = `500 — Internal Server Error`, bấm **Save & Apply Settings**, mở trang **Contacts** và **API Monitor**.
  2. (Node Integration) Thực thi gọi tuần tự các mã lỗi `400`, `401`, `403`, `404`, `500`, `timeout`, `invalid_json` trên tầng `contactService` và gọi `GET https://lamir.vn/api/contacts` thực tế ở `REAL API`.
- **Test Data:**
  - Demo Simulation: `500` (browser E2E) + `400`, `401`, `403`, `404`, `500`, `timeout`, `invalid_json` (automated integration).
  - Live API: `GET https://lamir.vn/api/contacts`.
- **Expected Result:**
  - Mọi mã lỗi HTTP được chuyển đổi thành thông báo thân thiện theo từng nhóm lỗi, không chứa stack trace.
  - Trang **API Monitor** ghi nhận đúng `statusCode` và `errorMessage`.
  - Phản hồi HTML `502 Bad Gateway` từ `lamir.vn` không làm lỗi `JSON.parse`.
- **Actual Result:**
  - Browser E2E: HTTP `500` rendered clean `Failed to Load Contacts` error state (`500: Simulated 500 internal server error.`) without stack traces and logged `statusCode = 500` in API Monitor.
  - Automated integration: All 9 error scenarios + real `GET https://lamir.vn/api/contacts` (`502 Bad Gateway`, `code: BAD_GATEWAY`) passed normalization without throwing unhandled exceptions.
- **Status:** `PASS`

---

## Responsive Testing Matrix (Verified via Playwright Production Preview)

| Test ID | Viewport | Thiết bị đại diện | Hạng mục kiểm tra | Kết quả thực tế | Bằng chứng ảnh | Status |
|---|---|---|---|---|---|---|
| `RS-01` | `1440x900` | Desktop | Fixed Sidebar (`256px`), 4-column Dashboard stats, 6-column Contacts table, Modals (`Add/Edit`, `Delete Confirm`), `REAL API` Error State | Hiển thị đầy đủ không tràn ngang (`horizontal_overflow: false`), `0` page errors, `0` console errors | [01-dashboard.png](./docs/screenshots/01-dashboard.png), [09-delete-confirm-modal.png](./docs/screenshots/09-delete-confirm-modal.png), [10-real-api-error.png](./docs/screenshots/10-real-api-error.png) | **PASS** |
| `RS-02` | `768x1024` | Tablet | Hamburger menu thay Sidebar cố định, lưới Stat Cards 2 cột, Dashboard & Contacts không tràn khung trang | `hamburger_visible: true`, `horizontal_overflow: false` trên cả Dashboard và Contacts, bố cục cân đối | [11-tablet-responsive.png](./docs/screenshots/11-tablet-responsive.png) | **PASS** |
| `RS-03` | `390x844` | Mobile | Mở/đóng Slide-over Navigation Drawer, Banner & Toolbar xếp dọc gọn gàng, bảng Contacts cuộn ngang độc lập | `drawer_visible: true`, `horizontal_overflow: false` trên trang gốc, các nút hành động không chồng lấn | [08-mobile-responsive.png](./docs/screenshots/08-mobile-responsive.png), [12-mobile-drawer-open.png](./docs/screenshots/12-mobile-drawer-open.png) | **PASS** |

---

### Note on Live API Verification Scope
- **Real API CRUD (`POST`/`PUT`/`PATCH`/`DELETE` against `https://lamir.vn/api/contacts`):** **NOT VERIFIED / BLOCKED** because `https://lamir.vn/api/*` consistently returns `HTTP 502 Bad Gateway` (`nginx/1.24.0`) at the time of testing (`2026-12-05`). These write operations must be re-tested against the live server once its upstream backend service is restored.

