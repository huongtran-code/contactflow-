# PORTFOLIO READINESS REPORT – ContactFlow

> **Audit Date:** 2026-12-05 (UTC+7)
> **Reviewer Role:** Senior Software Engineer & Technical Documentation Reviewer
> **Target Audience:** GitHub Public Portfolio — Ứng tuyển vị trí **Application Support / IT Support Engineer**
> **Audit Scope:** Read-only assessment of workspace structure, source code, documentation, Postman collection, screenshots (`docs/screenshots/`), and GitHub publication readiness. Zero source code or existing documents were modified during this audit.

---

## 1. Executive Summary

**ContactFlow** đã đạt nền tảng kỹ thuật và hồ sơ tài liệu vượt mức trung bình của một dự án portfolio Junior/Fresher Application Support: ứng dụng React + Vite + Tailwind CSS + Axios chạy ổn định (0 lỗi ESLint, build production sạch, 0 lỗi console), tách biệt rạch ròi **REAL API** và **DEMO MODE**, xử lý đủ 9 nhóm lỗi HTTP/mạng, sở hữu **API Monitor** ghi nhận traffic thực tế, kèm bộ tài liệu đầy đủ (`PROJECT_AUDIT.md`, `TEST_CASES.md`, `API_TESTING.md`, `TROUBLESHOOTING.md`, `USER_GUIDE.md`, `README.md`, `ContactFlow.postman_collection.json`) và 8 ảnh chụp màn hình thật.

Tuy nhiên, ở góc nhìn kiểm duyệt công bố công khai trên GitHub (**GitHub Publication Readiness**), dự án **chưa sẵn sàng push công khai ngay** mà đang ở trạng thái **Conditionally Ready (cần xử lý các điểm P0 trước khi publish)**:

- **Vấn đề vệ sinh repository (P0):** Chưa khởi tạo Git (`.git` chưa tồn tại), chưa có `LICENSE`, file `.env` hiện **không nằm trong `.gitignore`** (nguy cơ đẩy nhầm cấu hình cục bộ lên GitHub), và `package.json` thiếu metadata (`description`, `author`, `license`, `repository`).
- **Vấn đề trình bày trực quan & bằng chứng (P0):** Một số ảnh chụp hiện tại (`06-settings.png`, `07-documentation.png`, `08-mobile-responsive.png`) có lỗi thẩm mỹ nhẹ (sticky header che một phần banner khi chụp full-page, toast xanh đè lên nội dung), trang `DocumentationPage` đang hiển thị ký tự backtick thô (`` `https://lamir.vn/...` ``, `` `localStorage` ``) trong giao diện web, và chưa có sơ đồ kiến trúc/luồng xử lý trực quan.
- **Tính trung thực tài liệu (Điểm mạnh nổi bật):** Dự án **đạt chuẩn cao về tính trung thực** — phân biệt rõ Mock/Demo và Live API, giữ nguyên trạng thái `BLOCKED (502 Bad Gateway)` cho thao tác ghi dữ liệu thật trên `lamir.vn`, không bịa số liệu hay đánh `PASS` giả. Chỉ cần bổ sung rõ cột **Test Scope (DEMO vs REAL / BLOCKED)** ngay bảng tổng kết của `TEST_CASES.md` để người tuyển dụng không hiểu nhầm tỷ lệ `11/11 PASS`.

---

## 2. Project Quality Assessment

Đánh giá chi tiết 12 tiêu chí chất lượng portfolio dựa trên kiểm tra trực tiếp mã nguồn, tài liệu và ảnh chụp:

| # | Tiêu chí | Đã hoàn thành | Cần cải thiện | Chưa có bằng chứng | Đề xuất cụ thể |
|---|---|---|---|---|---|
| 1 | **Project Overview** | `README.md` giới thiệu rõ ContactFlow, bối cảnh Application Support và các năng lực cốt lõi. | Thiếu bảng điều hướng nhanh (Documentation Index) nối tới toàn bộ tài liệu và phần tóm tắt giá trị cho nhà tuyển dụng. | Không có. | Thêm bảng **Documentation Index** và badge công nghệ/trạng thái ở đầu `README.md`. |
| 2 | **Problem Statement** | Ngầm hiểu qua phần Overview và Audit (`lamir.vn` lỗi 502, cần công cụ giám sát HTTP). | **Chưa có mục Problem Statement riêng** trong `README.md` nêu rõ bài toán thực tế của đội Application Support (tái hiện lỗi API, phân biệt lỗi CORS vs 502, không lộ dữ liệu nhạy cảm). | Chưa có mục diễn giải bối cảnh nghiệp vụ trước khi đi vào tính năng. | Thêm mục **Problem Statement** ngắn gọn (3–4 gạch đầu dòng) ngay sau Project Overview trong `README.md`. |
| 3 | **Objectives** | Đã có trong `PROJECT_AUDIT.md` (Section 1). | Chưa đưa mục **Objectives** đo lường được (measurable goals) ra mặt tiền `README.md`. | Chưa liên kết trực tiếp giữa Objectives và tiêu chí nghiệm thu thực tế. | Bổ sung mục **Project Objectives** trong `README.md`, ánh xạ từng mục tiêu sang tính năng/tài liệu chứng minh tương ứng. |
| 4 | **System Architecture** | Kiến trúc phân lớp rõ ràng (`pages` -> `hooks` -> `services/contactService.js` -> `services/api.js` -> `mockApi.js` / Axios), có cây thư mục và mô tả luồng 1 dòng trong `README.md`. | Thiếu **System Architecture Diagram** trực quan (Mermaid hoặc ảnh sơ đồ); luồng cách ly `REAL API` và `DEMO MODE` mới dừng ở văn bản. | Chưa có sơ đồ kiến trúc hệ thống chính thức. | Bổ sung **System Architecture Diagram** theo đặc tả ở Mục 5 báo cáo này vào `README.md`. |
| 5 | **User Flow** | `USER_GUIDE.md` mô tả đầy đủ các bước xem, tìm kiếm, thêm, sửa, xóa và đọc API Monitor. | Chưa có **Contact Management User Flow Diagram** mô tả nhánh validation lỗi, modal xác nhận xóa và phản hồi toast/error state. | Chưa có sơ đồ luồng người dùng trực quan. | Bổ sung **Contact Management User Flow** vào `USER_GUIDE.md` và `README.md`. |
| 6 | **API Integration** | Tách sạch tầng `api.js` + `contactService.js` + `apiLogStore.js`; giữ nguyên 5 trường JSON (`id`, `fullName`, `email`, `phone`, `message`); hỗ trợ cấu hình `VITE_API_BASE_URL`, `timeout`, `PUT`/`PATCH`; có `ContactFlow.postman_collection.json`. | Chưa có bằng chứng chạy thực tế Postman Collection (Newman/Postman Runner); `package.json` chưa có script kiểm thử tích hợp có thể tái lập bằng 1 lệnh. | Thao tác CRUD ghi dữ liệu thật trên `https://lamir.vn/api/contacts` **chưa có bằng chứng thực thi thành công** do server trả `502 Bad Gateway` (đã ghi rõ `BLOCKED`). | Giữ nguyên trạng thái `BLOCKED` cho Live API; thêm mục hướng dẫn cách chạy Postman Collection trên môi trường local/staging khi backend sẵn sàng. |
| 7 | **Functional Testing** | Đã thực thi thực tế 11/11 test case E2E bằng Playwright + Edge (`TC-01` – `TC-11`) với dữ liệu, bước test và kết quả thực tế trong `TEST_CASES.md`. | Bảng Summary đầu `TEST_CASES.md` ghi `11/11 PASS` nên dễ bị đọc lướt thành đã pass cả trên Live API dù bên dưới có ghi chú `BLOCKED`. | Chưa có bằng chứng kiểm thử cho Live API write-path (`POST`/`PUT`/`PATCH`/`DELETE` trên `lamir.vn`). | Tách rõ bảng Summary thành 2 hàng: **Demo Mode & Error/Offline E2E (`11/11 PASS`)** và **Live API Write Operations (`BLOCKED — Upstream 502`)**. |
| 8 | **Responsive Testing** | Giao diện dùng Tailwind responsive breakpoints; đã kiểm thử Desktop (`1440x900`) và Mobile (`390x844`), có `08-mobile-responsive.png`. | Ảnh `08-mobile-responsive.png` bị toast xanh che hàng dưới cùng và header dính đè nhẹ phần đầu banner khi cuộn; thiếu kiểm thử **Tablet (`768x1024`)** và thiếu ảnh **Mobile Navigation Drawer đang mở**. | Chưa có bảng ma trận kiểm thử Responsive chính thức (Desktop / Tablet / Mobile) và chưa có bằng chứng Tablet viewport. | Bổ sung bảng **Responsive Testing Matrix** vào `TEST_CASES.md`, chụp lại ảnh Mobile sạch (không dính toast) kèm ảnh Drawer mở và ảnh Tablet (`768x1024`). |
| 9 | **Error Handling** | Xử lý chuẩn hóa đầy đủ 9 nhóm lỗi (`400`, `401`, `403`, `404`, `500`, `502`, Network/CORS, Timeout, Invalid JSON, No Response), không lộ stack trace, che dữ liệu nhạy cảm (`[REDACTED]`), kiểm chứng thực tế với `lamir.vn` `502`. | Chưa có **API Error Handling Flow Diagram**; ảnh `05-error-handling.png` mới minh họa lỗi mô phỏng `500` trong Demo Mode, chưa có ảnh minh họa trạng thái lỗi **REAL API (`lamir.vn`)** trên Contacts/API Monitor. | Chưa có ảnh chụp màn hình **REAL API Error State** và **Delete Confirmation Modal**. | Bổ sung sơ đồ Error Handling Flow và thêm ảnh chụp trạng thái lỗi REAL API + Delete Confirm Modal. |
| 10 | **Bug Tracking and Resolution** | Đã ghi nhận thực tế `BUG-QA-01` (lỗi HTML5 `step={50}` chặn lưu Settings) và `BUG-QA-02` (404 `/favicon.ico`) cùng cách khắc phục trong `TEST_CASES.md`. | Mới viết dạng danh sách 2 dòng; chưa theo định dạng Bug Log chuẩn (ID, Severity, Environment, Root Cause, Fix File, Verification Status). Ngoài ra còn 1 lỗi nhỏ mới phát hiện ở ảnh `07-documentation.png` (backtick thô trong JSX). | Chưa có lịch sử commit Git gắn với các lần sửa lỗi (vì chưa `git init`). | Chuyển mục Defects trong `TEST_CASES.md` sang bảng **Bug Tracking Log** đầy đủ cột; ghi nhận thêm lỗi hiển thị backtick thô trên `DocumentationPage` để xử lý ở đợt fix tiếp theo. |
| 11 | **Application Support Workflow** | `TROUBLESHOOTING.md` xuất sắc: bao phủ đủ 7 sự cố trọng tâm với đúng cấu trúc 6 phần chuẩn L1/L2 (Biểu hiện -> Nguyên nhân -> Cách kiểm tra -> L1 -> Điều kiện chuyển L2 -> Thông tin bàn giao L2). | Thiếu **L1/L2 Escalation Flow Diagram** và chưa có mẫu **L2 Escalation Ticket Template** ngắn gọn để copy nhanh khi bàn giao. | Không thiếu bằng chứng nội dung; chỉ thiếu minh họa trực quan. | Bổ sung **Application Support L1/L2 Escalation Flow Diagram** và 1 block **L2 Handoff Ticket Template** ở cuối `TROUBLESHOOTING.md`. |
| 12 | **Installation and Usage Guide** | `README.md` và `USER_GUIDE.md` hướng dẫn rõ yêu cầu Node.js, `.env`, `npm install`, `npm run dev`, `npm run lint`, `npm run build` và cách dùng đủ 8 chức năng. | `README.md` chưa nhắc rõ bước `cp .env.example .env` sau khi `.env` được đưa vào `.gitignore`; chưa có lệnh chạy bộ kiểm thử tự động trong `package.json`. | Chưa có hướng dẫn triển khai nhanh lên static host (Vercel/Netlify/GitHub Pages) nếu muốn kèm Live Demo URL trên portfolio. | Cập nhật bước copy `.env.example` sau khi cập nhật `.gitignore`; tùy chọn bổ sung phần Live Demo / Deployment sau khi công bố. |

---

## 3. Documentation Assessment

### 3.1. Kiểm tra tính đầy đủ & liên kết tài liệu
- **Tổng số tài liệu Markdown:** 6 file (`PROJECT_AUDIT.md`, `README.md`, `TEST_CASES.md`, `API_TESTING.md`, `TROUBLESHOOTING.md`, `USER_GUIDE.md`) + 1 Postman Collection (`ContactFlow.postman_collection.json`).
- **Kiểm tra liên kết nội bộ (Relative Link Audit):** `0` liên kết hỏng trên toàn bộ 6 file Markdown (14 link trong `README.md`, 2 link trong `API_TESTING.md` đều trỏ đúng file tồn tại).
- **Tính hợp lệ của Postman Collection:** JSON hợp lệ, gồm 8 request (6 CRUD + 2 negative test `400`/`404`) kèm test script `pm.test`.

### 3.2. Kiểm tra tính trung thực của tài liệu (Honesty & Integrity Audit)
| Hạng mục kiểm tra | Kết quả | Bằng chứng thực tế trong tài liệu |
|---|---|---|
| Phân biệt **Demo/Mock API** và **Live API** | **Đạt** | `README.md`, `API_TESTING.md`, `USER_GUIDE.md`, `PROJECT_AUDIT.md` và banner trên UI đều phân tách rõ `mock://demo.contactflow.local/api/contacts` với `https://lamir.vn/api/contacts`. |
| Giữ nguyên trạng thái **BLOCKED** cho Live API trả `502` | **Đạt** | `TEST_CASES.md` (cuối báo cáo), `API_TESTING.md` (bảng Section 3), `README.md` (Section 10 — Known Limitations) và `PROJECT_AUDIT.md` đều ghi rõ Live API đang trả `502 Bad Gateway` nên CRUD ghi thật chưa kiểm chứng được. |
| Không đánh `PASS` cho test chưa thực thi | **Đạt (cần làm rõ hơn ở bảng Summary)** | Toàn bộ 11 test case `PASS` đều đã chạy qua Playwright/Node thực tế. Tuy nhiên bảng Summary của `TEST_CASES.md` nên hiển thị thêm cột Scope để tránh hiểu nhầm. |
| Không tự tạo số liệu kiểm thử / thống kê giả | **Đạt** | Số liệu Dashboard (`Total Contacts`, `Active Contacts`) lấy trực tiếp từ nguồn dữ liệu hiện tại, hiển thị `—` khi API lỗi; API Monitor chỉ ghi request phát sinh thật. |
| Không tuyên bố kiểm thử môi trường chưa xác minh | **Đạt** | Tài liệu ghi đúng môi trường thực tế (`Windows`, `Node.js v24.15.0`, `Vite`, `Edge/Playwright`, `1440x900` & `390x844`); không tự nhận đã test Safari/iOS/Firefox/Linux hay Production server. |

### 3.3. Điểm cần tinh chỉnh trong tài liệu & UI Docs
1. **Lỗi định dạng nhỏ trong trang in-app `DocumentationPage` (thấy rõ ở `docs/screenshots/07-documentation.png`):** Các chuỗi như `` `https://lamir.vn/api/contacts` ``, `` `14.224.210.249` ``, `` `200 OK` ``, `` `localStorage` `` đang nằm trong JSX text với dấu backtick thô thay vì thẻ `<code>`.
2. **Ngôn ngữ hỗn hợp Anh / Việt:** `README.md` và `API_TESTING.md` viết bằng tiếng Anh; `PROJECT_AUDIT.md`, `TEST_CASES.md`, `TROUBLESHOOTING.md`, `USER_GUIDE.md` viết bằng tiếng Việt. Điều này phù hợp khi ứng tuyển tại thị trường Việt Nam, nhưng nên ghi rõ chú thích ngôn ngữ trong mục **Documentation Index** của `README.md` (ví dụ `[EN]` / `[VI]`).
3. **Quan sát React StrictMode trong `01-dashboard.png`:** Phần *Recent API Requests* trên Dashboard hiển thị 2 request `GET /api/contacts` liên tiếp lúc mới mở app (`dev mode` `<StrictMode>` chạy `useEffect` 2 lần). Đây không phải lỗi nghiêm trọng nhưng người phỏng vấn tinh ý có thể hỏi — nên chú thích ngắn hoặc chụp ảnh từ `npm run preview` (production build) để số lượng request ban đầu sạch đúng `1`.

---

## 4. Testing Evidence Assessment

### 4.1. Bằng chứng đã xác minh (Verified Evidence)
- **Playwright E2E (`TC-01` – `TC-11`):** Thực thi đầy đủ luồng UI CRUD trên `DEMO MODE`, validation form, xác nhận xóa, mô phỏng lỗi `no_response` và `500`, cùng kịch bản ngắt mạng trình duyệt ở chế độ `REAL API` (xác nhận không rò rỉ dữ liệu Demo).
- **Integration Verification (Node ESM):** Đã chạy qua 16 request kiểm thử gồm CRUD (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), 9 tình huống lỗi, redaction trường nhạy cảm và phản hồi `502 Bad Gateway` thực tế từ `https://lamir.vn/api/contacts`.
- **Static Quality:** `npm run lint` (0 lỗi, 0 cảnh báo), `npm run build` thành công, kiểm tra fresh load đạt `0` console error.
- **Real Screenshots:** Đủ 8 file PNG thật trong `docs/screenshots/` (47 KB – 196 KB), không dùng mockup giả.

### 4.2. Khoảng trống trong bằng chứng kiểm thử (Evidence Gaps)
1. **Chất lượng ảnh chụp hiện tại chưa đồng nhất:**
   - `06-settings.png` và `07-documentation.png`: Sticky header che một phần đầu của `ModeBanner` khi chụp full-page sau cuộn; toast `Settings Saved` nằm nổi giữa màn hình tài liệu (`07-documentation.png`).
   - `08-mobile-responsive.png`: Toast `Settings Saved` che mất dòng cuối của bảng Contacts; thiếu ảnh chụp khi **Mobile Drawer** đang mở.
2. **Chưa có bằng chứng Tablet (`768x1024`) và Cross-browser:** Chưa có test/ảnh ở kích thước Tablet; mới kiểm thử trên Chromium (Microsoft Edge).
3. **Thiếu ảnh cho 2 trạng thái quan trọng của Application Support:**
   - Hộp thoại xác nhận xóa (`DeleteConfirmModal` — chứng minh cho `TC-08`).
   - Trạng thái lỗi **REAL API (`https://lamir.vn/api/contacts` -> Disconnected)** trên Contacts và log tương ứng trong API Monitor.
4. **Chưa lưu script kiểm thử tự động trong repository:** Script kiểm thử chạy từ thư mục tạm ngoài repo, nên người xem GitHub chưa thể chạy lại bộ test bằng lệnh `npm test` (chỉ có hướng dẫn thủ công và Postman Collection).
5. **Live API Write-Path vẫn `BLOCKED`:** Không thể kiểm chứng `POST`/`PUT`/`PATCH`/`DELETE` trên `lamir.vn` do server ngoài trả `502`. **Bắt buộc giữ nguyên trạng thái `BLOCKED`, không thay đổi.**

---

## 5. Technical Diagram Requirements

Dưới đây là bản đặc tả cho **4 sơ đồ kỹ thuật** cần bổ sung vào tài liệu dự án (khuyến nghị vẽ bằng **Mermaid** trực tiếp trong `README.md` / `TROUBLESHOOTING.md` / `USER_GUIDE.md` vì GitHub render Mermaid gốc rất đẹp và dễ bảo trì).

### 5.1. System Architecture Diagram
- **Mục đích:** Giúp nhà tuyển dụng và kỹ sư mới nắm ngay cấu trúc phân lớp của ContactFlow, điểm gom logic HTTP và cơ chế cách ly tuyệt đối giữa `REAL API` và `DEMO MODE`.
- **Các thành phần:**
  1. `Presentation Layer (UI)`: `App.jsx`, `Sidebar`, `Header`, `ModeBanner`, 5 Pages (`Dashboard`, `Contacts`, `API Monitor`, `Documentation`, `Settings`), Modals (`ContactFormModal`, `DeleteConfirmModal`).
  2. `State & Custom Hooks`: `useContacts.js`, `useApiConfig.js`, `useApiLogs.js`.
  3. `Validation & Security Utilities`: `validation.js`, `sanitize.js`, `errorHandler.js`, `config.js`.
  4. `Service & Telemetry Layer`: `contactService.js`, `api.js` (Axios client + Safe JSON parser), `apiLogStore.js`.
  5. `Data Sources (Strictly Isolated)`:
     - **REAL API Branch:** Remote REST Endpoint (`https://lamir.vn/api/contacts`).
     - **DEMO MODE Branch:** `mockApi.js` + Browser `localStorage` (`contactflow_demo_contacts_v1`).
- **Quan hệ giữa các thành phần:**
  - UI chỉ gọi Hook, **không gọi Axios trực tiếp**.
  - `useContacts` gọi `contactService`, đọc cấu hình mode từ `useApiConfig`.
  - `contactService` ủy quyền toàn bộ HTTP qua `api.js`; mọi request đi qua `api.js` đều đồng thời ghi sự kiện vào `apiLogStore` (đã qua `sanitize.js`) để đẩy lên `API Monitor`.
  - `api.js` rẽ nhánh độc quyền theo `config.mode`: `real` -> Axios HTTP; `demo` -> `mockApi.js` (không fallback chéo).
- **Luồng hoạt động:**
  1. Người dùng thao tác trên UI -> `validation.js` kiểm tra input (nếu là form).
  2. `useContacts` kích hoạt `contactService` -> `api.js` tạo log `pending` trong `apiLogStore` và bấm giờ latency.
  3. `api.js` định tuyến tới Axios (`REAL API`) hoặc `mockApi.js` (`DEMO MODE`).
  4. Response hợp lệ được chuẩn hóa schema và cập nhật log `success`; lỗi được chuyển qua `errorHandler.js` và cập nhật log `error`.
  5. UI nhận state mới (bảng Contacts, thống kê Dashboard, badge Header, dòng log trong API Monitor).

### 5.2. Contact Management User Flow
- **Mục đích:** Minh họa hành trình người dùng trọn vẹn trên trang Contacts, bao gồm cả nhánh hợp lệ và nhánh chặn lỗi (validation, xác nhận xóa, xử lý lỗi API).
- **Các thành phần:**
  1. Entry (`ContactsPage` load -> `GET /api/contacts`).
  2. Trạng thái hiển thị (`Loading Skeleton`, `Data Table`, `Empty State`, `Error State + Retry`).
  3. Nhánh Tìm kiếm (`Search Input` -> lọc theo tên/email/phone -> `No matching contacts` + `Clear Search`).
  4. Nhánh Thêm/Sửa (`ContactFormModal` -> `validateContactForm` -> `POST` hoặc `PUT`/`PATCH`).
  5. Nhánh Xóa (`DeleteConfirmModal` -> `Cancel` hoặc `Confirm Delete` -> `DELETE`).
  6. Phản hồi kết quả (`Toast Success/Error` + cập nhật bảng + ghi nhận `API Monitor`).
- **Quan hệ giữa các thành phần:**
  - Mọi thao tác thay đổi dữ liệu đều đi qua cổng kiểm tra an toàn trước khi chạm tầng API: Form đi qua `validation.js`; Xóa đi qua `DeleteConfirmModal`.
  - Bất kỳ thất bại nào ở bước gọi API đều quay về trạng thái an toàn (giữ modal mở để sửa hoặc hiển thị Error Toast/State kèm nút Retry).
- **Luồng hoạt động:**
  1. Mở trang Contacts -> gọi `GET` -> nếu lỗi hiển thị `Error State (Retry)`; nếu rỗng hiển thị `Empty State`; nếu có dữ liệu hiển thị bảng 6 cột.
  2. **Search:** Nhập từ khóa -> lọc danh sách tức thì -> nếu 0 kết quả hiển thị nút `Clear Search`.
  3. **Add / Edit:** Mở modal -> nhập dữ liệu -> chạy client validation -> nếu sai hiển thị lỗi inline theo từng trường và dừng; nếu đúng gửi `POST` / `PUT-PATCH` -> thành công thì đóng modal, cập nhật bảng, hiện Toast xanh; thất bại thì hiện lỗi ngay trong modal + Toast đỏ.
  4. **Delete:** Bấm Delete -> mở `DeleteConfirmModal` -> bấm `Cancel` (đóng, giữ nguyên bản ghi) hoặc `Confirm Delete` -> gửi `DELETE` -> thành công thì xóa dòng + Toast xanh; thất bại thì hiện Toast đỏ.

### 5.3. API Error Handling Flow
- **Mục đích:** Trình diễn năng lực cốt lõi của Application Support Engineer — cách frontend phân loại, làm sạch và hiển thị an toàn mọi loại lỗi từ tầng mạng, tầng HTTP tới tầng parse dữ liệu.
- **Các thành phần:**
  1. `api.js` (Axios Request Executor + Raw Response Receiver).
  2. `parseResponseDataSafely()` (bộ kiểm tra `Content-Type` và `JSON.parse` an toàn).
  3. `errorHandler.js` (`normalizeAxiosError`, `normalizeHttpStatusError`, `createInvalidJsonError`).
  4. `sanitize.js` (redaction trường nhạy cảm & loại bỏ stack trace).
  5. `apiLogStore.js` (ghi nhận `statusCode`, `errorCode`, `errorMessage`, `durationMs`).
  6. `UI Error Surfaces` (`Header` status pill, `ModeBanner`, `ContactsPage` Error State, `Modal` inline banner, `Toast`, `API Monitor`).
- **Quan hệ giữa các thành phần:**
  - Mọi exception từ Axios, timeout, JSON parse hoặc Mock Error Simulation đều quy về một đối tượng chuẩn duy nhất (`ApiClientError`).
  - `sanitize.js` chặn dữ liệu nhạy cảm trước khi lưu vào `apiLogStore`.
  - Khi ở `REAL API` mà phát sinh lỗi tải danh sách, `useContacts` xóa bảng về rỗng để tuyệt đối không hiển thị lẫn dữ liệu Demo cũ.
- **Luồng hoạt động:**
  1. Gửi request với ngưỡng timeout cấu hình (`VITE_API_TIMEOUT_MS`).
  2. Kiểm tra kết quả:
     - **Hết thời gian chờ (`ECONNABORTED`/`ETIMEDOUT`)** -> `REQUEST_TIMEOUT`.
     - **Không có response (offline / CORS blocked / connection refused)** -> `NETWORK_OR_NO_RESPONSE`.
     - **Có HTTP Status `4xx`** -> phân loại `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`.
     - **Có HTTP Status `5xx`** -> phân loại `500 Internal Server Error`, `502 Bad Gateway` (kể cả body HTML của nginx), `503`, `504`.
     - **Status `200` nhưng body là HTML / JSON hỏng** -> `INVALID_JSON`.
  3. Tạo `ApiClientError` với `userMessage` thân thiện (không chứa stack trace).
  4. Ghi log `state: error` vào `apiLogStore` (đã mask dữ liệu nhạy cảm).
  5. Cập nhật đồng bộ UI (badge đỏ, Error State + nút Retry, và chi tiết lỗi trong API Monitor).

### 5.4. Application Support L1/L2 Escalation Flow
- **Mục đích:** Chuẩn hóa quy trình tiếp nhận, khoanh vùng sự cố và bàn giao giữa L1 Application Support và L2 Backend/Frontend Engineering (khớp 100% với `TROUBLESHOOTING.md`).
- **Các thành phần:**
  1. `User / Reporter` (báo sự cố trên ContactFlow).
  2. `L1 Intake & Triage` (kiểm tra chế độ `REAL API` vs `DEMO MODE`, ô tìm kiếm, cấu hình `Settings`, validation form).
  3. `L1 Diagnostic Tools` (`API Monitor`, Browser DevTools `Network`/`Console`, CLI `curl -i` & `curl -i -X OPTIONS`).
  4. `Decision Gate (Client/Config vs Server/Code)` (phân định lỗi xử lý được ở L1 hay phải chuyển L2).
  5. `L1 Resolution / Workaround` (sửa URL, đổi `PUT`/`PATCH`, tăng timeout, xóa filter, dùng tạm `DEMO MODE` khi backend bảo trì).
  6. `L2 Escalation Package` (Timestamp UTC+7, Base URL + Endpoint + Method, HTTP Status + `curl -i` output, masked Request/Response Body, ảnh chụp API Monitor, bước tái hiện).
  7. `L2 Engineering` (Backend / DevOps / Frontend xử lý root cause: nginx 502, CORS headers, DB 500, schema mismatch).
- **Quan hệ giữa các thành phần:**
  - `L1 Diagnostic Tools` cung cấp bằng chứng khách quan cho `Decision Gate`, ngăn việc chuyển ticket thiếu thông tin lên L2.
  - Nếu `curl` thành công nhưng trình duyệt lỗi -> khoanh vùng CORS/Browser; nếu `curl` cũng trả `502`/`500` -> khoanh vùng Server/Upstream và chuyển L2 ngay.
- **Luồng hoạt động:**
  1. Tiếp nhận phản ánh -> L1 xác minh nhanh chế độ hoạt động và cấu hình `Settings`.
  2. Mở `API Monitor` kiểm tra request gần nhất (Method, Status Code, Latency, Error Message).
  3. Chạy `curl -i` kiểm chứng độc lập ngoài trình duyệt.
  4. **Nếu lỗi phía client/cấu hình** (sai URL, thiếu trường, lọc tìm kiếm, timeout thấp, chọn nhầm chế độ) -> L1 xử lý trực tiếp, xác nhận lại với người dùng và đóng ticket.
  5. **Nếu lỗi hệ thống tái diễn** (`502`/`503` > 5 phút, `500` với dữ liệu hợp lệ, `404` trên ID tồn tại, thiếu header CORS trên server, sai lệch schema JSON) -> L1 đóng gói đủ 6 mục bằng chứng (đã che thông tin nhạy cảm), bàn giao lên **L2 Engineering** và theo dõi đến khi xác minh khắc phục xong.

---

## 6. Remaining Gaps

Tổng hợp các khoảng trống thực tế còn tồn tại tại thời điểm kiểm tra (`2026-12-05`):

### Nhóm A — Bắt buộc xử lý trước khi công bố GitHub (High Priority / P0)
1. **Chưa khởi tạo Git repository (`.git` chưa tồn tại)** và chưa có lịch sử commit gọn gàng.
2. **File `.env` chưa nằm trong `.gitignore`** -> nếu `git add .` lúc này sẽ commit luôn `.env` lên repo công khai.
3. **Thiếu file `LICENSE`** (ví dụ MIT License) và thiếu metadata cơ bản trong `package.json` (`description`, `author`, `license`, `repository`).
4. **Lỗi hiển thị backtick thô trên `src/pages/DocumentationPage.jsx`** (thấy rõ trong `07-documentation.png`).
5. **Ảnh chụp màn hình `06-settings.png`, `07-documentation.png`, `08-mobile-responsive.png` có lỗi thẩm mỹ** (sticky header đè nhẹ `ModeBanner`, toast nổi che nội dung).
6. **Thiếu 4 sơ đồ kỹ thuật trực quan** (System Architecture, User Flow, Error Handling Flow, L1/L2 Escalation Flow) và thiếu mục **Problem Statement** + **Objectives** trong `README.md`.
7. **Bảng Summary của `TEST_CASES.md`** cần tách rõ phạm vi `DEMO MODE (PASS)` và `Live API Write-Path (BLOCKED)` để đảm bảo độ trong suốt tuyệt đối ngay từ cái nhìn đầu tiên.

### Nhóm B — Khoảng trống có thể bổ sung ngay hoặc sau khi công bố (Medium / Low Priority — P1/P2)
8. **Thiếu bằng chứng Responsive trên Tablet (`768x1024`)**, ảnh chụp **Mobile Drawer đang mở**, ảnh chụp **Delete Confirm Modal** và ảnh chụp **REAL API Error State (`lamir.vn`)**.
9. **Chưa có script `npm test` nằm sẵn trong repo** (ví dụ `tests/` hoặc Vitest) để nhà tuyển dụng chạy lại bài kiểm thử tự động bằng một lệnh.
10. **Chưa có Live Demo URL** (triển khai static lên Vercel / Netlify / GitHub Pages).
11. **Live API `https://lamir.vn/api/contacts` vẫn trả `502 Bad Gateway`** (rủi ro ngoại vi ngoài tầm kiểm soát của repo — chỉ có thể kiểm thử lại khi chủ sở hữu backend khôi phục dịch vụ).
12. **Vị trí thư mục local nằm trong `OneDrive`** (cảnh báo hiệu năng/khóa file khi thao tác Git & `node_modules`).

---

## 7. Prioritized Action Plan

| Ưu tiên | Hạng mục | Tệp / Phạm vi tác động | Tiêu chí hoàn thành (Definition of Done) |
|---|---|---|---|
| **P0 — Bắt buộc trước Publish** | 1. Dọn vệ sinh Repo & GitHub Hygiene | `.gitignore`, `LICENSE`, `package.json`, `git init` | Thêm `.env` vào `.gitignore`; tạo file `LICENSE` (MIT); điền `description`, `author`, `license`, `repository` trong `package.json`; khởi tạo Git với commit message rõ ràng. |
| **P0 — Bắt buộc trước Publish** | 2. Sửa lỗi hiển thị backtick thô trên trang Documentation & chụp lại bộ ảnh sạch | `src/pages/DocumentationPage.jsx`, `docs/screenshots/*.png` | Thay backtick thô bằng thẻ `<code>`; chụp lại ảnh sạch không dính toast đè chữ, không bị sticky header che banner (tốt nhất chụp trên `npm run preview` để Dashboard hiển thị đúng 1 request khởi tạo sạch). |
| **P0 — Bắt buộc trước Publish** | 3. Nâng cấp `README.md` & bổ sung 4 sơ đồ Mermaid | `README.md`, `USER_GUIDE.md`, `TROUBLESHOOTING.md` | Bổ sung **Problem Statement**, **Objectives**, **Documentation Index** (`[EN]`/`[VI]`), bước copy `.env.example`, và nhúng đủ 4 sơ đồ Mermaid theo Mục 5. |
| **P0 — Bắt buộc trước Publish** | 4. Tinh chỉnh bảng Summary & Bug Log trong `TEST_CASES.md` | `TEST_CASES.md` | Tách rõ `Demo Mode & Offline/Error E2E (11/11 PASS)` vs `Live API Write CRUD (BLOCKED — 502)`; chuẩn hóa mục Defects thành bảng Bug Log có đủ cột. |
| **P1 — Nên làm sớm (ngay sau hoặc trước phỏng vấn)** | 5. Bổ sung bằng chứng Responsive Tablet + ảnh REAL API Error & Delete Modal | `docs/screenshots/`, `TEST_CASES.md` | Chụp thêm Tablet (`768x1024`), Mobile Drawer mở, `DeleteConfirmModal` và trạng thái lỗi REAL API; thêm bảng Responsive Matrix vào `TEST_CASES.md`. |
| **P1 — Nên làm sớm** | 6. Triển khai Live Demo URL (Vercel / Netlify) | GitHub Repo Settings + `README.md` | App chạy công khai online ở mặc định `DEMO MODE` để nhà tuyển dụng bấm trải nghiệm ngay trong 5 giây mà không cần clone code. |
| **P2 — Cải thiện sau Publish** | 7. Đưa bộ test tự động vào repo (`npm test`) + GitHub Actions CI | `tests/`, `package.json`, `.github/workflows/ci.yml` | Chạy `npm run lint`, `npm test`, `npm run build` tự động trên mỗi push/PR. |
| **P2 — Cải thiện sau Publish** | 8. Kiểm thử lại Live API CRUD & cập nhật khi `lamir.vn` khôi phục | `API_TESTING.md`, `TEST_CASES.md`, `PROJECT_AUDIT.md` | Chỉ cập nhật từ `BLOCKED` sang `PASS`/`FAIL` sau khi thực sự gọi thành công lên `https://lamir.vn/api/contacts` và lưu bằng chứng response thật. |

---

## 8. GitHub Publication Checklist

### Repository & Security Hygiene
- [ ] Đã thêm `.env` vào `.gitignore` (chỉ commit `.env.example`, không commit `.env`).
- [ ] Xác nhận không có token, API key, mật khẩu hoặc dữ liệu cá nhân thật trong mã nguồn, tài liệu và ảnh chụp.
- [ ] Đã tạo file `LICENSE` (khuyến nghị MIT).
- [ ] Đã cập nhật đủ metadata trong `package.json` (`description`, `author`, `license`, `repository`).
- [ ] Đã khởi tạo Git (`git init`), kiểm tra `git status` không theo dõi `node_modules/`, `dist/`, `.env`.
- [ ] Đã cấu hình GitHub repository description, topics (`react`, `vite`, `tailwindcss`, `axios`, `application-support`, `rest-api`, `api-monitor`, `troubleshooting`).

### Quality & Visual Presentation
- [ ] Đã sửa ký tự backtick thô trên `DocumentationPage`.
- [ ] Đã cập nhật lại các ảnh chụp trong `docs/screenshots/` gọn đẹp (không bị toast che nội dung, không bị header cắt banner).
- [ ] Đã bổ sung 4 sơ đồ Mermaid (Architecture, User Flow, Error Handling, L1/L2 Escalation) và kiểm tra render tốt trên GitHub.
- [ ] Đã bổ sung Problem Statement, Objectives và Documentation Index trong `README.md`.
- [ ] Đã chạy lại `npm run lint` (0 lỗi) và `npm run build` (thành công) trước commit cuối.

### Documentation Honesty
- [ ] Giữ nguyên trạng thái `BLOCKED (502 Bad Gateway)` cho thao tác ghi dữ liệu thật trên `https://lamir.vn/api/contacts`.
- [ ] Bảng tổng kết `TEST_CASES.md` tách rõ phạm vi `DEMO MODE` và `REAL API`.
- [ ] Toàn bộ link nội bộ trong Markdown đều hợp lệ trên GitHub.

---

## 9. Kết luận kiểm duyệt (Final Verdict)

### 1. Dự án đã sẵn sàng công bố chưa?
**Chưa sẵn sàng công bố ngay lập tức (Conditionally Ready — đạt ~85%).** Nền tảng ứng dụng, chất lượng xử lý lỗi, tính trung thực tài liệu và bộ runbook Application Support đã rất vững, nhưng còn một số thiếu sót nhỏ về vệ sinh GitHub (`.gitignore` cho `.env`, `LICENSE`, `git init`), sơ đồ kỹ thuật và độ hoàn thiện của vài ảnh chụp màn hình cần xử lý dứt điểm để tạo ấn tượng chuyên nghiệp tối đa với nhà tuyển dụng.

### 2. Những việc BẮT BUỘC phải hoàn thành trước khi công bố (P0)
1. **GitHub & Config Hygiene:** Thêm `.env` vào `.gitignore`, tạo `LICENSE`, bổ sung metadata `package.json`, khởi tạo Git repository sạch.
2. **Sửa lỗi hiển thị nhỏ & làm sạch ảnh chụp:** Thay dấu backtick thô trong `DocumentationPage.jsx` bằng thẻ `<code>` và chụp lại các ảnh bị toast/sticky header che (`06`, `07`, `08`).
3. **Hoàn thiện `README.md` với 4 sơ đồ kỹ thuật:** Bổ sung **Problem Statement**, **Objectives**, **Documentation Index** và nhúng đủ 4 sơ đồ Mermaid (System Architecture, Contact Management User Flow, API Error Handling Flow, L1/L2 Escalation Flow).
4. **Làm rõ bảng tổng kết `TEST_CASES.md`:** Tách minh bạch kết quả `DEMO MODE / Offline-Error E2E (11/11 PASS)` với trạng thái `Live API Write CRUD (BLOCKED — 502)` và định dạng Bug Log chuẩn.

### 3. Những việc có thể tiếp tục cải thiện SAU khi công bố (P1/P2)
1. Bổ sung kiểm thử & ảnh chụp **Tablet (`768x1024`)**, **Mobile Drawer mở**, **Delete Confirmation Modal** và trạng thái **REAL API Error**.
2. Deploy bản **Live Demo** lên Vercel / Netlify / GitHub Pages (chạy mặc định `DEMO MODE`) và gắn link lên đầu `README.md`.
3. Đưa bộ test tự động vào repo (`npm test`) và thiết lập **GitHub Actions CI** tự chạy lint + test + build.
4. Thực hiện kiểm thử tích hợp lại trên `https://lamir.vn/api/contacts` (bao gồm chạy Postman Collection) khi backend thực tế khôi phục khỏi lỗi `502 Bad Gateway`.

