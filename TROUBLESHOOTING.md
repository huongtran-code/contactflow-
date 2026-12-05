# Troubleshooting Runbook – ContactFlow (L1 / L2 Application Support)

> **Audience:** L1 Application Support / IT Support Engineers & L2 Backend / Frontend Engineers
> **Scope:** Chẩn đoán, xử lý cấp 1 (L1) và quy trình chuyển tuyến cấp 2 (L2 Escalation) cho các sự cố phổ biến khi vận hành **ContactFlow**.

---

## Quy trình phân loại & chuyển tuyến L1 / L2 (Escalation Flow)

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

## Tình huống 1: Không thể kết nối API

### 1. Biểu hiện
- Thanh trạng thái trên Header hiển thị màu đỏ **Real API Disconnected** (hoặc **Demo API Error**).
- Trang **Dashboard** hiển thị `Total Contacts: —`, `API Connection Status: Disconnected`.
- Trang **Contacts** hiển thị `Failed to Load Contacts` kèm thông báo `Network Error / API Not Responding` hoặc `502 Bad Gateway`.

### 2. Nguyên nhân có thể
- Máy trạm mất kết nối Internet / VPN / bị tường lửa doanh nghiệp chặn domain API.
- Sai cấu hình `API Base URL` trong **Settings** hoặc file `.env`.
- Dịch vụ backend phía sau reverse proxy (nginx) đang dừng hoặc crash (đã ghi nhận thực tế với `https://lamir.vn/api/contacts` trả `502 Bad Gateway`).
- Chứng chỉ SSL/TLS hết hạn hoặc DNS không phân giải được.

### 3. Cách kiểm tra
1. Mở trang **API Monitor** trong ContactFlow -> xem bản ghi `GET /api/contacts` gần nhất (`Base URL`, `HTTP Status`, `Error Message`).
2. Kiểm tra từ terminal cục bộ bằng `curl` để tách biệt lỗi trình duyệt và lỗi server:
   ```bash
   curl -i -H "Accept: application/json" https://lamir.vn/api/contacts
   ```
3. Kiểm tra trang gốc `curl -I https://lamir.vn/` để biết nginx/host còn sống hay chỉ dịch vụ `/api/*` dừng.

### 4. Hướng xử lý L1
- Kiểm tra kết nối mạng máy người dùng và xác minh đúng `API Base URL` trong **Settings**.
- Nếu chỉ cần kiểm tra/đào tạo trên giao diện trong lúc chờ backend khôi phục, hướng dẫn người dùng chuyển tạm sang **DEMO MODE** (nhắc rõ dữ liệu Demo hoàn toàn tách biệt với dữ liệu thật).
- Bấm **Retry Request** sau khi xác nhận mạng ổn định.

### 5. Điều kiện chuyển L2
- `curl` từ nhiều mạng khác nhau vẫn trả `502 Bad Gateway`, `503 Service Unavailable`, `504 Gateway Timeout`, lỗi TLS hoặc `Connection Refused` kéo dài trên 5 phút.
- Xác nhận không phải lỗi cấu hình URL phía người dùng.

### 6. Thông tin cần thu thập khi chuyển L2
- Thời điểm xảy ra sự cố (kèm múi giờ UTC+7).
- `API Base URL` đang cấu hình.
- Kết quả đầy đủ lệnh `curl -i` (HTTP status, header `Server`, `Content-Type`, độ dài body).
- Ảnh chụp màn hình tab **API Monitor** và số lượng người dùng bị ảnh hưởng.

---

## Tình huống 2: API trả về 404 (Not Found)

### 1. Biểu hiện
- Thông báo lỗi `404 Not Found: The requested contact or API endpoint could not be found.` xuất hiện dạng toast hoặc Error State.
- Trong **API Monitor**, request có `HTTP Status: 404`.

### 2. Nguyên nhân có thể
- Đường dẫn `API Base URL` bị nhập thiếu/sai (ví dụ thiếu `/api/contacts` hoặc dư dấu gạch chéo/đoạn path sai).
- Liên hệ với `id` đang sửa/xóa đã bị xóa trước đó từ phiên làm việc khác.
- Backend chưa triển khai hoặc đã đổi tên endpoint (`GET/PUT/PATCH/DELETE /api/contacts/{id}`).

### 3. Cách kiểm tra
1. Mở **API Monitor**, kiểm tra chính xác `Base URL`, `Method` và `Endpoint` của request bị `404`.
2. Mở **Settings** -> kiểm tra giá trị `API Base URL` và `Update HTTP Method` (`PUT` vs `PATCH`).
3. Bấm **Refresh** trên trang **Contacts** để xem bản ghi `id` đó còn tồn tại trong danh sách không.

### 4. Hướng xử lý L1
- Sửa lại đúng `API Base URL` (mặc định `https://lamir.vn/api/contacts`) và lưu lại trong **Settings**.
- Nếu là lỗi `404` trên 1 bản ghi cụ thể (`PUT`/`DELETE /api/contacts/{id}`), tải lại danh sách để xác nhận bản ghi chưa bị xóa bởi người khác; thử lại nếu cần.
- Kiểm tra xem `Error Simulation` trong **Settings** (ở chế độ Demo) có đang bật `404 — Not Found` không -> đặt lại về `None`.

### 5. Điều kiện chuyển L2
- `API Base URL` đúng chuẩn và `id` vừa lấy từ `GET /api/contacts` nhưng `PUT`/`PATCH`/`DELETE /api/contacts/{id}` vẫn liên tục trả `404`.
- Nghi ngờ backend đổi route hoặc lỗi cấu hình reverse proxy `location /api/contacts`.

### 6. Thông tin cần thu thập khi chuyển L2
- URL đầy đủ, HTTP Method (`GET`/`PUT`/`PATCH`/`DELETE`), Contact `id` bị lỗi.
- Response body và headers từ **API Monitor** / `curl -i`.
- Xác nhận `id` đó có nằm trong kết quả `GET /api/contacts` ngay trước thời điểm lỗi hay không.

---

## Tình huống 3: API trả về 500 (Internal Server Error)

### 1. Biểu hiện
- UI hiển thị lỗi `500 Internal Server Error` (trên màn hình Contacts hoặc Toast khi Thêm/Sửa/Xóa).
- **API Monitor** ghi nhận `HTTP Status: 500`, `Request Status: ERROR`.

### 2. Nguyên nhân có thể
- Lỗi ngoại lệ chưa được xử lý (unhandled exception) trên backend.
- Kết nối cơ sở dữ liệu phía server bị lỗi, hết dung lượng hoặc vi phạm ràng buộc dữ liệu (ví dụ trùng email unique constraint nhưng server không trả `400`/`409` mà ném `500`).
- Payload gửi lên có ký tự đặc biệt hoặc độ dài vượt quá kích thước cột DB.

### 3. Cách kiểm tra
1. Mở **API Monitor** -> chọn request bị `500` -> kiểm tra **Request Body** và **Response Body**.
2. Kiểm tra xem lỗi xảy ra với **tất cả request** (`GET /api/contacts`) hay chỉ với **1 payload cụ thể** (`POST`/`PUT`).
3. Nếu đang ở `DEMO MODE`, kiểm tra **Settings -> Error Simulation** xem có đang chọn `500` không.

### 4. Hướng xử lý L1
- Nếu đang bật mô phỏng lỗi trong Demo Mode -> tắt về `None`.
- Trong REAL API mode: thử lặp lại thao tác 1 lần sau 30–60 giây để loại trừ lỗi thoáng qua.
- Nếu chỉ xảy ra khi tạo/sửa 1 dữ liệu cụ thể, thử với dữ liệu chuẩn ngắn gọn (không ký tự đặc biệt) để khoanh vùng lỗi dữ liệu.

### 5. Điều kiện chuyển L2
- Lỗi `500` lặp lại liên tục trên môi trường REAL API đối với dữ liệu hợp lệ hoặc ngay trên `GET /api/contacts`.

### 6. Thông tin cần thu thập khi chuyển L2
- Timestamp chính xác đến từng giây (để L2 đối chiếu server application logs).
- HTTP Method, Endpoint, **Request Body** (đã che thông tin nhạy cảm) và **Response Body** từ **API Monitor**.
- Bước tái hiện lỗi tối giản (Minimal Reproduction Steps) và tần suất lỗi (mọi request hay chỉ 1 case cụ thể).

---

## Tình huống 4: Không thể thêm liên hệ

### 1. Biểu hiện
- Bấm nút **Create Contact** nhưng modal không đóng, không thêm được liên hệ mới.
- Có thể xuất hiện dòng chữ đỏ dưới ô nhập liệu hoặc hộp báo lỗi đỏ đầu modal (`Creation Failed`).

### 2. Nguyên nhân có thể
- Dữ liệu nhập chưa hợp lệ phía client: bỏ trống `Full Name`, sai định dạng `Email`, `Phone` ít hơn 9 hoặc nhiều hơn 15 chữ số, hoặc `Message` vượt 1000 ký tự.
- Server từ chối payload (`400 Bad Request` / `401` / `403` / `500` / `502`).
- Mất kết nối mạng hoặc hết thời gian chờ (`Request Timeout`).

### 3. Cách kiểm tra
1. Quan sát thông báo lỗi đỏ ngay dưới từng ô input trong modal (nếu có -> lỗi client validation, chưa hề gửi request).
2. Mở **API Monitor** xem có request `POST /api/contacts` mới phát sinh không.
3. Nếu có `POST`, đọc `HTTP Status`, `Request Body` và `Error Message`.

### 4. Hướng xử lý L1
- Hướng dẫn người dùng sửa đúng định dạng các trường bắt buộc (`Full Name`, `Email`, `Phone`).
- Kiểm tra lại chế độ hiện tại (**DEMO MODE** vs **REAL API**) trong Header/Banner.
- Nếu lỗi `400` do server trả về dù client đã hợp lệ, so sánh tên trường JSON (`fullName`, `email`, `phone`, `message`) trong **API Monitor** với tài liệu contract.

### 5. Điều kiện chuyển L2
- Dữ liệu hoàn toàn hợp lệ theo contract nhưng `POST /api/contacts` vẫn bị server từ chối (`400`/`422`/`500`) hoặc sai lệch schema tên trường (ví dụ backend đổi sang `full_name`).

### 6. Thông tin cần thu thập khi chuyển L2
- Dữ liệu người dùng nhập vào (hoặc mẫu tái hiện không chứa thông tin riêng tư thật).
- Ảnh chụp màn hình modal lỗi + bản ghi `POST /api/contacts` trong **API Monitor** (Request Body, Status Code, Response Body).

---

## Tình huống 5: Dữ liệu không cập nhật

### 1. Biểu hiện
- Đã chỉnh sửa liên hệ hoặc thêm/xóa xong nhưng giao diện không thay đổi, hoặc sau khi tải lại trang thì dữ liệu quay về trạng thái cũ.

### 2. Nguyên nhân có thể
- Request `PUT`/`PATCH` bị thất bại ngầm hoặc backend không hỗ trợ phương thức hiện tại (ví dụ gửi `PUT` nhưng server chỉ nhận `PATCH`, hoặc ngược lại).
- Người dùng đang ở **DEMO MODE** (lưu trong `localStorage` của trình duyệt hiện tại) nhưng lại mở bằng trình duyệt/thiết bị khác hoặc chế độ ẩn danh.
- Trình duyệt/proxy cache kết quả `GET /api/contacts`.
- Trong **Settings**, người dùng đổi giá trị nhưng chưa bấm **Save & Apply Settings**.

### 3. Cách kiểm tra
1. Mở **API Monitor**, kiểm tra request `PUT`/`PATCH` gần nhất có `Request Status: SUCCESS` và `HTTP Status: 200` không.
2. Kiểm tra **Response Body** của lệnh cập nhật xem server có trả về giá trị mới không.
3. Bấm **Refresh** trên trang **Contacts** và đối chiếu dữ liệu trả về từ `GET /api/contacts`.

### 4. Hướng xử lý L1
- Nếu `PUT` trả `405 Method Not Allowed` hoặc không lưu được -> vào **Settings**, đổi `Update HTTP Method` sang `PATCH` (hoặc ngược lại), bấm **Save & Apply Settings** rồi thử lại.
- Bấm **Refresh** trên bảng Contacts hoặc Hard Reload (`Ctrl + Shift + R`).
- Xác nhận người dùng đang làm việc trên đúng chế độ (**REAL API** vs **DEMO MODE**).

### 5. Điều kiện chuyển L2
- API trả về `200 OK` cho `PUT`/`PATCH` nhưng `GET /api/contacts` ngay sau đó vẫn trả về dữ liệu cũ (lỗi lưu DB hoặc lỗi cache phía backend).

### 6. Thông tin cần thu thập khi chuyển L2
- Bản ghi `PUT`/`PATCH` (Request Body + Response Body) và bản ghi `GET /api/contacts` ngay kế tiếp trong **API Monitor**.
- Thời gian thực hiện, Contact `id`, và `Update HTTP Method` đang cấu hình.

---

## Tình huống 6: Dữ liệu hiển thị sai

### 1. Biểu hiện
- Bảng Contacts hiển thị ô trống ở cột `Full Name` / `Email` / `Phone` dù API trả `200 OK`, hoặc hiển thị sai danh sách (ví dụ tưởng đang xem dữ liệu thật nhưng thực chất là dữ liệu Demo).
- Chỉ số Dashboard (`Total Contacts`, `Active Contacts`) không khớp với kỳ vọng.

### 2. Nguyên nhân có thể
- Người dùng đang ở **DEMO MODE** (hiển thị 4 bản ghi mẫu `#101`–`#104`) mà chưa chuyển sang **REAL API**.
- Đang có từ khóa còn lưu trong ô tìm kiếm (`Search by full name, email, or phone...`) làm ẩn bớt dòng.
- Backend REAL API đổi tên trường JSON (ví dụ trả `full_name` thay vì `fullName`) hoặc đổi cấu trúc wrapper response ngoài `[]`, `{ data: [] }`, `{ contacts: [] }`.

### 3. Cách kiểm tra
1. Kiểm tra badge chế độ trên Banner/Sidebar (**DEMO MODE** hay **REAL API**).
2. Kiểm tra ô tìm kiếm trên trang **Contacts** có đang chứa ký tự lọc không.
3. Mở **API Monitor** -> xem trực tiếp **Response Body** của `GET /api/contacts` để đối chiếu tên trường JSON thực tế (`id`, `fullName`, `email`, `phone`, `message`).

### 4. Hướng xử lý L1
- Xóa trắng ô tìm kiếm (hoặc bấm **Clear Search**).
- Chuyển đúng chế độ (**REAL API** / **DEMO MODE**) trong **Settings** nếu người dùng chọn nhầm.
- Bấm **Refresh** để đồng bộ lại dữ liệu mới nhất.

### 5. Điều kiện chuyển L2
- **Response Body** trong **API Monitor** cho thấy dữ liệu từ REAL API bị sai schema tên trường hoặc cấu trúc bọc JSON mà `src/services/contactService.js` chưa ánh xạ.

### 6. Thông tin cần thu thập khi chuyển L2
- Toàn bộ cấu trúc JSON mẫu (đã che dữ liệu cá nhân thật) từ **Response Body** của `GET /api/contacts` trong **API Monitor**.
- Ảnh chụp màn hình bảng Contacts bị lệch cột/thiếu trường.

---

## Tình huống 7: Frontend không nhận được response

### 1. Biểu hiện
- Thanh trạng thái quay ở `Checking API...` một lúc rồi chuyển lỗi `Request Timeout` hoặc `Network Error / API Not Responding`.
- Trong **API Monitor**: `HTTP Status: N/A`, `Response Body: // No JSON response body received`.
- Trong DevTools Console trình duyệt có thể xuất hiện lỗi `CORS policy: No 'Access-Control-Allow-Origin' header`.

### 2. Nguyên nhân có thể
- Chính sách **CORS**: Backend chưa cho phép origin của frontend (`http://localhost:5173`), hoặc reverse proxy trả lỗi `502`/`504` không kèm header `Access-Control-Allow-Origin` làm trình duyệt chặn đọc response.
- API xử lý quá chậm vượt quá ngưỡng `Request Timeout` (mặc định `8000 ms`).
- Phản hồi bị ngắt kết nối giữa chừng hoặc bị extension trình duyệt (ad-blocker/privacy proxy) chặn request.

### 3. Cách kiểm tra
1. Mở DevTools (`F12`) -> tab **Network** -> kiểm tra cột **Status** (`CORS error`, `(failed) net::ERR_FAILED`, `net::ERR_TIMED_OUT`).
2. Chạy lệnh `curl` so sánh với trình duyệt:
   ```bash
   curl -i -X OPTIONS \
     -H "Origin: http://localhost:5173" \
     -H "Access-Control-Request-Method: GET" \
     https://lamir.vn/api/contacts
   ```
3. Kiểm tra `Response Time` trong **API Monitor** xem có chạm đúng ngưỡng timeout cấu hình trong **Settings** không.

### 4. Hướng xử lý L1
- Nếu `curl` trả về bình thường nhưng thời gian phản hồi > 8 giây -> vào **Settings** tăng `Request Timeout (ms)` (ví dụ `15000` ms) và thử lại.
- Thử mở bằng cửa sổ ẩn danh (tắt extension trình duyệt) để loại trừ nguyên nhân chặn từ phía client.
- Nếu xác định là lỗi CORS hoặc `502` không có CORS header -> thông báo rõ nguyên nhân và chuyển sang **DEMO MODE** để không gián đoạn công việc trong lúc chờ L2 xử lý server.

### 5. Điều kiện chuyển L2
- `curl` từ terminal thành công (`200 OK`) nhưng trình duyệt vẫn bị chặn CORS -> cần L2 cấu hình `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, `Access-Control-Allow-Headers` trên backend/nginx.
- Hoặc request luôn vượt timeout ngay cả khi đã nâng giới hạn lên 15–30 giây.

### 6. Thông tin cần thu thập khi chuyển L2
- Origin của frontend (ví dụ `http://localhost:5173` hoặc domain production).
- Kết quả `curl -i -X OPTIONS` cho preflight CORS.
- Ảnh chụp tab **Network** (Request Headers + Console error) và bản ghi tương ứng trên **API Monitor** (bao gồm `Response Time` và `Error Message`).

---

## Mẫu phiếu chuyển tuyến L2 (L2 Escalation Ticket Template)

Sao chép mẫu dưới đây khi bàn giao sự cố từ L1 sang L2 (đảm bảo đã che toàn bộ token/thông tin nhạy cảm):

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

