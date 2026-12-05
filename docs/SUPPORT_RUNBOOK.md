# ContactFlow – Application Support Runbook & User Guide

> **Audience:** End Users, L1 Application Support / IT Support Engineers, & L2 Engineering
> **Scope:** Hướng dẫn khởi chạy, vận hành ứng dụng, đọc **API Monitor**, xử lý 7 tình huống sự cố phổ biến và quy trình chuyển tuyến **L1 -> L2**.

---

## Phần 1: Tổng quan & Hướng dẫn vận hành (User Guide)

### 1.1. Giới thiệu ứng dụng & Chế độ hoạt động
**ContactFlow** là hệ thống quản lý danh bạ liên hệ (Contact Management System) theo phong cách Modern SaaS Dashboard, tích hợp sẵn công cụ chẩn đoán HTTP (**API Monitor**) phục vụ công việc Application Support.

Ứng dụng hoạt động theo **2 chế độ tách biệt tuyệt đối**:
- **DEMO MODE (Mặc định):** Sử dụng Mock API nội bộ được cô lập trong trình duyệt (`localStorage`) kèm 4 liên hệ mẫu và bộ giả lập lỗi (`400/401/403/404/500/Network/Timeout/Invalid JSON/No Response`), giúp vận hành và kiểm thử khi Live API gặp sự cố (`502 Bad Gateway`).
- **REAL API:** Gửi trực tiếp HTTP request (Axios) đến endpoint thật (`https://lamir.vn/api/contacts` hoặc URL cấu hình trong Settings). **Dữ liệu Demo không bao giờ bị trộn vào chế độ REAL API.**

### 1.2. Hướng dẫn khởi chạy cục bộ
- **Yêu cầu:** Node.js `v18+` (đã xác minh trên Node.js `v24.15.0` và npm `11.12.1`).
```bash
# 1. Cài đặt dependency
npm install

# 2. Tạo file .env từ mẫu (nếu chưa có)
cp .env.example .env

# 3. Khởi động ứng dụng (mặc định http://localhost:5173/)
npm run dev
```

### 1.3. Luồng quản lý liên hệ (Contact Management User Flow)

```mermaid
flowchart TD
    Open["Mở trang Contacts"] --> Fetch["GET /api/contacts"]
    Fetch --> LoadState{"Kết quả tải?"}
    LoadState -->|"Lỗi API / Mạng"| ErrView["Hiển thị Error State + nút Retry Request"]
    LoadState -->|"0 bản ghi"| EmptyView["Hiển thị Empty State + nút Add First Contact"]
    LoadState -->|"Có dữ liệu"| Table["Hiển thị bảng 6 cột (ID, Full Name, Email, Phone, Message, Actions)"]

    Table --> Search["Nhập từ khóa tìm kiếm"]
    Search --> SearchRes{"Có kết quả khớp?"}
    SearchRes -->|"Có"| Filtered["Cập nhật danh sách lọc tức thì"]
    SearchRes -->|"Không"| NoMatch["Hiển thị No matching contacts + nút Clear Search"]

    Table --> AddEdit["Bấm Add Contact hoặc Edit"]
    AddEdit --> Modal["Mở ContactFormModal"]
    Modal --> Validate{"Client Validation hợp lệ?"}
    Validate -->|"Không"| InlineErr["Hiển thị lỗi đỏ từng trường, chặn gửi request"]
    Validate -->|"Có"| SaveReq["Gửi POST hoặc PUT/PATCH"]
    SaveReq --> SaveRes{"Thành công?"}
    SaveRes -->|"Có (200/201)"| SaveOk["Đóng modal + Cập nhật bảng + Toast xanh"]
    SaveRes -->|"Lỗi"| SaveFail["Giữ modal mở + Lỗi đỏ + Toast lỗi"]

    Table --> DelClick["Bấm Delete"]
    DelClick --> Confirm["Mở DeleteConfirmModal (Name, Email, Phone, ID)"]
    Confirm --> DelChoice{"Xác nhận xóa?"}
    DelChoice -->|"Cancel"| Abort["Đóng hộp thoại, giữ nguyên bản ghi"]
    DelChoice -->|"Confirm Delete"| DelReq["Gửi DELETE /api/contacts/{id}"]
    DelReq --> DelRes{"Thành công?"}
    DelRes -->|"Có (200/204)"| DelOk["Xóa dòng khỏi bảng + Toast Contact Deleted"]
    DelRes -->|"Lỗi"| DelFail["Toast Delete Failed + Ghi log API Monitor"]
```

### 1.4. Hướng dẫn thao tác nhanh
- **Xem danh sách:** Chọn **Contacts** trên Sidebar (hoặc nút menu `☰` trên mobile). Bảng gồm 6 cột: `ID`, `Full Name`, `Email`, `Phone`, `Message`, `Actions`. Bấm **Refresh** để tải lại; *(DEMO MODE only)* bấm **Reset Demo Data** để khôi phục 4 bản ghi mẫu.
- **Tìm kiếm:** Nhập từ khóa vào ô tìm kiếm để lọc theo họ tên, email hoặc số điện thoại; bấm **Clear Search** khi không có kết quả khớp.
- **Thêm mới (`POST`):** Bấm **+ Add Contact** -> nhập `Full Name` (bắt buộc, 2–100 ký tự), `Email` (bắt buộc, đúng định dạng), `Phone` (bắt buộc, 9–15 chữ số), `Message` (tùy chọn, tối đa 1000 ký tự) -> bấm **Create Contact**.
- **Chỉnh sửa (`PUT`/`PATCH`):** Bấm **Edit** trên dòng cần sửa -> cập nhật dữ liệu -> bấm **Save Changes** (có thể chọn gửi `PUT` hoặc `PATCH` trong **Settings -> Update HTTP Method**).
- **Xóa (`DELETE`):** Bấm **Delete** -> kiểm tra kỹ `Full Name`, `Email`, `Phone`, `ID` trên hộp thoại **Delete Contact?** -> chọn **Cancel** để hủy hoặc **Confirm Delete** để xóa.

### 1.5. Hướng dẫn đọc API Monitor
1. Mở trang **API Monitor** trên Sidebar (con số hiển thị tổng request đã ghi nhận trong phiên).
2. **Thanh trên cùng:** Hiển thị `Active API Base URL`, chế độ (`DEMO MODE` / `REAL API`), nút **Send Test GET** và **Clear Logs**.
3. **Cột trái (Request History):** Liệt kê mọi request thực tế phát sinh kèm HTTP Method (`GET/POST/PUT/PATCH/DELETE`), Endpoint, thời gian phản hồi (`ms`) và mã trạng thái (`200`, `201`, `404`, `500`, `502` hoặc `NO HTTP`).
4. **Cột phải (Inspector):** Hiển thị `Request Status`, `HTTP Status`, `Response Time`, `Error Message` (nếu có), `Request Body` và `Response Body`. Các trường nhạy cảm (`authorization`, `token`, `apiKey`, `password`, `stack`) được tự động che thành `[REDACTED]`.

---

## Phần 2: Quy trình hỗ trợ & Xử lý sự cố (L1 / L2 Troubleshooting Runbook)

### 2.1. Quy trình phân loại & chuyển tuyến L1 / L2 (Escalation Flow)

```mermaid
flowchart TD
    Report["Tiếp nhận sự cố từ người dùng"] --> Triage["L1 Triage: Kiểm tra Mode (REAL vs DEMO), Settings & bộ lọc"]
    Triage --> Inspect["Mở API Monitor: Xem Method, Endpoint, HTTP Status, Latency, Error"]
    Inspect --> CurlCheck["Kiểm chứng độc lập ngoài trình duyệt bằng curl -i / OPTIONS"]
    CurlCheck --> Gate{"Phân loại nguyên nhân gốc?"}

    Gate -->|"Lỗi cấu hình / Client / Validation"| L1Fix["L1 Xử lý trực tiếp (sửa URL, đổi PUT/PATCH, xóa filter, sửa input)"]
    Gate -->|"Lỗi CORS / 502 / 500 lặp lại / Sai Schema"| Workaround["Gợi ý dùng tạm DEMO MODE (nếu cần) để không gián đoạn thao tác"]

    L1Fix --> Verify["Xác nhận lại với người dùng & đóng ticket"]
    Workaround --> Pack["Đóng gói hồ sơ bàn giao L2 (Timestamp, URL, curl -i, Masked Body, Screenshot)"]
    Pack --> L2["Chuyển tuyến L2 Backend / DevOps / Frontend Engineering"]
    L2 --> Verify
```

---

### 2.2. Tình huống 1: Không thể kết nối API
1. **Biểu hiện:** Header báo đỏ **Real API Disconnected** (hoặc **Demo API Error**); Dashboard hiển thị `Total Contacts: —`; Contacts báo `Failed to Load Contacts` (`Network Error / API Not Responding` hoặc `502 Bad Gateway`).
2. **Nguyên nhân có thể:** Mất Internet/VPN/tường lửa chặn; sai `API Base URL` trong Settings; dịch vụ backend sau reverse proxy (nginx) bị dừng (đã ghi nhận thực tế ở `https://lamir.vn/api/contacts` trả `502`); lỗi DNS/TLS.
3. **Cách kiểm tra:** Xem log `GET /api/contacts` trong **API Monitor**; chạy `curl -i -H "Accept: application/json" https://lamir.vn/api/contacts` và `curl -I https://lamir.vn/` để tách biệt lỗi trình duyệt và lỗi server.
4. **Hướng xử lý L1:** Xác minh mạng & đúng `API Base URL`; hướng dẫn chuyển tạm **DEMO MODE** nếu cần thao tác demo trong lúc chờ backend khôi phục; thử **Retry Request**.
5. **Điều kiện chuyển L2:** `curl` từ nhiều mạng vẫn trả `502`/`503`/`504`, lỗi TLS hoặc `Connection Refused` kéo dài > 5 phút.
6. **Thông tin cần thu thập khi chuyển L2:** Thời điểm (UTC+7), `API Base URL`, output đầy đủ `curl -i` (status, `Server`, `Content-Type`), ảnh chụp **API Monitor**, số người dùng ảnh hưởng.

---

### 2.3. Tình huống 2: API trả về 404 (Not Found)
1. **Biểu hiện:** Toast hoặc Error State báo `404 Not Found`; **API Monitor** ghi `HTTP Status: 404`.
2. **Nguyên nhân có thể:** Nhập sai/thiếu đường dẫn `API Base URL`; bản ghi `id` đã bị xóa ở phiên khác; backend chưa triển khai hoặc đã đổi route `/api/contacts/{id}`.
3. **Cách kiểm tra:** Đối chiếu `Base URL`, `Method`, `Endpoint` trong **API Monitor**; kiểm tra **Settings** (`API Base URL`, `Update HTTP Method`, `Error Simulation`); bấm **Refresh** danh sách.
4. **Hướng xử lý L1:** Chỉnh đúng `API Base URL`; tắt `Error Simulation` về `None` (nếu ở Demo Mode); tải lại danh sách để xác nhận bản ghi còn tồn tại.
5. **Điều kiện chuyển L2:** URL đúng chuẩn và `id` vừa lấy từ `GET /api/contacts` nhưng `PUT`/`PATCH`/`DELETE /api/contacts/{id}` vẫn liên tục trả `404`.
6. **Thông tin cần thu thập khi chuyển L2:** URL đầy đủ, HTTP Method, Contact `id`, Response Body/headers từ **API Monitor** hoặc `curl -i`.

---

### 2.4. Tình huống 3: API trả về 500 (Internal Server Error)
1. **Biểu hiện:** UI báo `500 Internal Server Error`; **API Monitor** ghi `HTTP Status: 500`, `Request Status: ERROR`.
2. **Nguyên nhân có thể:** Unhandled exception trên backend; lỗi DB / vi phạm ràng buộc unique nhưng server không trả `400`/`409`; payload vượt độ dài cột DB.
3. **Cách kiểm tra:** Xem **Request Body** và **Response Body** của lệnh lỗi trong **API Monitor**; kiểm tra xem lỗi xảy ra trên mọi request hay chỉ 1 payload cụ thể; xác nhận không bật mô phỏng `500` ở Demo Mode.
4. **Hướng xử lý L1:** Tắt mô phỏng lỗi (nếu ở Demo Mode); thử lại sau 30–60 giây để loại trừ lỗi thoáng qua; test với dữ liệu chuẩn ngắn gọn để khoanh vùng lỗi payload.
5. **Điều kiện chuyển L2:** Lỗi `500` lặp lại liên tục trên **REAL API** với dữ liệu hợp lệ hoặc ngay trên `GET /api/contacts`.
6. **Thông tin cần thu thập khi chuyển L2:** Timestamp chính xác tới giây, Method, Endpoint, Request/Response Body đã che thông tin nhạy cảm, các bước tái hiện tối giản và tần suất lỗi.

---

### 2.5. Tình huống 4: Không thể thêm liên hệ
1. **Biểu hiện:** Bấm **Create Contact** nhưng modal không đóng; xuất hiện thông báo đỏ dưới ô input hoặc hộp lỗi `Creation Failed` đầu modal.
2. **Nguyên nhân có thể:** Lỗi client validation (`Full Name` trống, `Email` sai cú pháp, `Phone` không đủ 9–15 chữ số, `Message` > 1000 ký tự); server từ chối (`400/401/403/500/502`); mất mạng hoặc timeout.
3. **Cách kiểm tra:** Xem lỗi đỏ dưới từng ô input (nếu có -> client đã chặn trước khi gửi); mở **API Monitor** xem có phát sinh `POST /api/contacts` và đọc `HTTP Status`, `Request Body`, `Error Message`.
4. **Hướng xử lý L1:** Hướng dẫn sửa đúng định dạng các trường bắt buộc; kiểm tra chế độ `DEMO MODE` vs `REAL API`; đối chiếu tên trường JSON (`fullName`, `email`, `phone`, `message`) trong API Monitor.
5. **Điều kiện chuyển L2:** Dữ liệu hợp lệ theo contract nhưng `POST /api/contacts` vẫn bị server từ chối (`400/422/500`) hoặc sai lệch tên trường phía backend.
6. **Thông tin cần thu thập khi chuyển L2:** Mẫu dữ liệu tái hiện (không chứa dữ liệu riêng tư thật), ảnh chụp modal lỗi và bản ghi `POST` trong **API Monitor**.

---

### 2.6. Tình huống 5: Dữ liệu không cập nhật
1. **Biểu hiện:** Đã thêm/sửa/xóa nhưng danh sách không đổi, hoặc tải lại trang thì quay về dữ liệu cũ.
2. **Nguyên nhân có thể:** Server không hỗ trợ phương thức cập nhật đang chọn (`PUT` vs `PATCH`); người dùng đang ở **DEMO MODE** (`localStorage` cục bộ) nhưng mở trên trình duyệt khác; cache `GET`; đổi **Settings** nhưng chưa bấm **Save & Apply Settings**.
3. **Cách kiểm tra:** Kiểm tra trạng thái `PUT`/`PATCH` (`200 OK`) và Response Body trong **API Monitor**; bấm **Refresh** để so sánh dữ liệu trả về từ `GET /api/contacts`.
4. **Hướng xử lý L1:** Đổi `Update HTTP Method` (`PUT` <-> `PATCH`) trong **Settings** và bấm **Save & Apply Settings**; bấm **Refresh** hoặc `Ctrl + Shift + R`; xác nhận đúng chế độ đang dùng.
5. **Điều kiện chuyển L2:** `PUT`/`PATCH` trả `200 OK` nhưng `GET /api/contacts` ngay sau đó vẫn trả dữ liệu cũ (lỗi ghi DB hoặc cache backend).
6. **Thông tin cần thu thập khi chuyển L2:** Bản ghi `PUT`/`PATCH` và bản ghi `GET` kế tiếp trong **API Monitor**, thời điểm thực hiện, Contact `id` và method đang cấu hình.

---

### 2.7. Tình huống 6: Dữ liệu hiển thị sai
1. **Biểu hiện:** Cột bảng bị trống dù API trả `200 OK`, tưởng đang xem dữ liệu thật nhưng thực chất là dữ liệu Demo, hoặc số liệu Dashboard không khớp kỳ vọng.
2. **Nguyên nhân có thể:** Đang ở **DEMO MODE**; còn từ khóa trong ô tìm kiếm làm ẩn bớt dòng; backend REAL API đổi tên trường JSON (ví dụ `full_name` thay vì `fullName`) hoặc đổi cấu trúc bọc JSON.
3. **Cách kiểm tra:** Kiểm tra badge chế độ trên Banner/Sidebar; kiểm tra ô tìm kiếm; mở **API Monitor** xem **Response Body** thô của `GET /api/contacts`.
4. **Hướng xử lý L1:** Bấm **Clear Search**; chuyển đúng chế độ `REAL API` / `DEMO MODE`; bấm **Refresh**.
5. **Điều kiện chuyển L2:** Response Body từ REAL API thay đổi tên trường hoặc cấu trúc wrapper ngoài `[]` / `{ data: [] }` / `{ contacts: [] }`.
6. **Thông tin cần thu thập khi chuyển L2:** JSON mẫu (đã che dữ liệu thật) từ **Response Body** của `GET /api/contacts` trong **API Monitor** và ảnh chụp bảng hiển thị sai.

---

### 2.8. Tình huống 7: Frontend không nhận được response
1. **Biểu hiện:** Header quay `Checking API...` rồi chuyển `Request Timeout` hoặc `Network Error / API Not Responding`; **API Monitor** ghi `HTTP Status: N/A`, `Response Body: // No JSON response body received`; Console có thể báo `CORS policy`.
2. **Nguyên nhân có thể:** Backend chưa mở CORS cho origin frontend (`http://localhost:5173`), hoặc nginx trả `502`/`504` không kèm header `Access-Control-Allow-Origin`; API chậm vượt `Request Timeout` (`8000 ms`); extension trình duyệt chặn request.
3. **Cách kiểm tra:** Kiểm tra tab **Network** trong Chrome DevTools (`CORS error`, `ERR_FAILED`, `ERR_TIMED_OUT`); chạy preflight test:
   ```bash
   curl -i -X OPTIONS -H "Origin: http://localhost:5173" -H "Access-Control-Request-Method: GET" https://lamir.vn/api/contacts
   ```
   và kiểm tra `Response Time` trong **API Monitor**.
4. **Hướng xử lý L1:** Tăng `Request Timeout (ms)` trong **Settings** nếu server chậm; thử cửa sổ ẩn danh để loại trừ extension; dùng tạm **DEMO MODE** nếu xác nhận lỗi CORS/502 phía server.
5. **Điều kiện chuyển L2:** `curl` trả `200 OK` nhưng trình duyệt vẫn bị chặn CORS, hoặc API luôn vượt ngưỡng timeout 15–30s.
6. **Thông tin cần thu thập khi chuyển L2:** Origin frontend, output `curl -i -X OPTIONS`, ảnh chụp tab **Network** (Request Headers + Console error) và bản ghi tương ứng trên **API Monitor**.

---

## Phần 3: Mẫu phiếu chuyển tuyến L2 (L2 Escalation Ticket Template)

```markdown
### [L2 ESCALATION] ContactFlow API Incident
- **Reported At (UTC+7):** YYYY-MM-DD HH:MM:SS
- **Severity / Impact:** [High / Medium / Low] — [Số người dùng / chức năng bị ảnh hưởng]
- **Application Mode:** [REAL API / DEMO MODE]
- **Configured Base URL:** https://lamir.vn/api/contacts
- **Failed Request:** [GET / POST / PUT / PATCH / DELETE] [Endpoint]
- **Observed HTTP Status & Latency:** [e.g. 502 Bad Gateway / 500 / Timeout after 8000ms]
- **L1 Checks Completed:**
  - Verified Settings & network connectivity: [Yes/No]
  - Reproduced with `curl -i`: [Paste status & response headers]
  - CORS Preflight (`OPTIONS`) result: [Paste Access-Control-* headers or "Missing"]
- **Sanitized Request / Response Preview (from API Monitor):**
  - Request Body: `<redacted JSON or None>`
  - Response / Error Message: `<error message or HTML status>`
- **Attachments:** Screenshot of API Monitor + Browser DevTools Network tab
```

