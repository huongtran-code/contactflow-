# User Guide – ContactFlow (Contact Management System)

## 1. Giới thiệu ứng dụng

**ContactFlow** là hệ thống quản lý danh bạ liên hệ (Contact Management System) theo phong cách Modern SaaS Dashboard, được xây dựng dành cho quy trình quản trị dữ liệu qua REST API kết hợp công cụ chẩn đoán kỹ thuật (**API Monitor**) cho vị trí Application Support / IT Support.

### Chế độ hoạt động
Ứng dụng hỗ trợ 2 chế độ tách biệt hoàn toàn:
- **DEMO MODE (Mặc định):** Sử dụng Mock API nội bộ được cô lập trong trình duyệt (kèm 4 liên hệ mẫu) để bạn trải nghiệm đầy đủ CRUD và mô phỏng lỗi ngay cả khi Live API đang bảo trì/gặp sự cố (`502 Bad Gateway`).
- **REAL API:** Gửi trực tiếp HTTP request (Axios) đến API thật (`https://lamir.vn/api/contacts` hoặc URL do bạn cấu hình). Dữ liệu Demo không bao giờ bị trộn vào chế độ REAL API.

---

## 2. Hướng dẫn khởi chạy

### Yêu cầu hệ thống
- Node.js `v18+` (đã kiểm thử trên Node.js `v24.15.0` và npm `11.12.1`).

### Các bước chạy cục bộ
1. Mở terminal tại thư mục dự án và cài đặt thư viện:
   ```bash
   npm install
   ```
2. (Tùy chọn) Kiểm tra file `.env` ở thư mục gốc:
   ```env
   VITE_API_BASE_URL=https://lamir.vn/api/contacts
   VITE_API_MODE=demo
   VITE_API_TIMEOUT_MS=8000
   VITE_UPDATE_METHOD=PUT
   ```
3. Khởi động ứng dụng:
   ```bash
   npm run dev
   ```
4. Mở trình duyệt và truy cập địa chỉ hiển thị trong terminal (mặc định `http://localhost:5173/`).

---

## 3. Hướng dẫn xem danh sách liên hệ & Luồng thao tác (User Flow)

### Luồng quản lý liên hệ (Contact Management User Flow)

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

1. Trên thanh điều hướng **Sidebar** bên trái (hoặc bấm biểu tượng menu `☰` trên màn hình di động), chọn **Contacts**.
2. Bảng danh sách hiển thị 6 cột:
   - **ID**: Mã định danh duy nhất của liên hệ.
   - **Full Name**: Họ và tên.
   - **Email**: Địa chỉ email.
   - **Phone**: Số điện thoại.
   - **Message**: Nội dung ghi chú / yêu cầu liên hệ.
   - **Actions**: Nút **Edit** và **Delete**.
3. Để tải lại dữ liệu mới nhất từ API, bấm nút **Refresh** ở góc trên bên phải bảng.
4. *(Chỉ có trong DEMO MODE)* Bấm **Reset Demo Data** nếu bạn muốn khôi phục lại 4 liên hệ mẫu ban đầu.

---

## 4. Hướng dẫn tìm kiếm liên hệ

1. Tại trang **Contacts**, nhập từ khóa vào ô **Search by full name, email, or phone...**.
2. Danh sách sẽ tự động lọc theo thời gian thực dựa trên họ tên, email hoặc số điện thoại (không phân biệt chữ hoa/thường).
3. Nếu không có bản ghi nào khớp, hệ thống hiển thị thông báo **No matching contacts** kèm nút **Clear Search** để xóa bộ lọc nhanh chóng.

---

## 5. Hướng dẫn thêm liên hệ mới

1. Tại trang **Contacts**, bấm nút màu xanh **+ Add Contact**.
2. Nhập thông tin vào hộp thoại **Add New Contact**:
   - **Full Name** *(Bắt buộc)*: 2 – 100 ký tự.
   - **Email** *(Bắt buộc)*: Đúng định dạng email (ví dụ `name@company.com`).
   - **Phone** *(Bắt buộc)*: Chứa 9 – 15 chữ số (cho phép dấu `+`, `-`, khoảng trắng, ngoặc đơn).
   - **Message** *(Tùy chọn)*: Tối đa 1000 ký tự.
3. Nếu nhập sai hoặc thiếu trường bắt buộc, cảnh báo màu đỏ sẽ xuất hiện ngay dưới ô tương ứng và biểu mẫu sẽ không gửi request lỗi lên server.
4. Bấm **Create Contact**. Khi thành công, thông báo xanh **Contact Created** sẽ xuất hiện ở góc dưới bên phải và liên hệ mới được thêm lên đầu bảng.

---

## 6. Hướng dẫn sửa liên hệ

1. Trong bảng **Contacts**, tìm liên hệ cần chỉnh sửa và bấm nút **Edit** ở cột **Actions**.
2. Hộp thoại **Edit Contact #<ID>** mở ra kèm dữ liệu hiện tại của bản ghi.
3. Chỉnh sửa các trường mong muốn (các quy tắc kiểm tra dữ liệu vẫn được áp dụng đầy đủ).
4. Bấm **Save Changes**. Khi hoàn tất, thông báo **Contact Updated** hiển thị và dòng dữ liệu được cập nhật ngay lập tức.

> **Lưu ý cấu hình:** Bạn có thể chọn gửi yêu cầu cập nhật bằng phương thức `PUT` hoặc `PATCH` trong trang **Settings -> Update HTTP Method**.

---

## 7. Hướng dẫn xóa liên hệ

1. Trong bảng **Contacts**, bấm nút **Delete** màu đỏ tại dòng liên hệ muốn xóa.
2. Hộp thoại xác nhận **Delete Contact?** xuất hiện, hiển thị rõ **Full Name**, **Email**, **Phone** và **ID** để tránh xóa nhầm.
3. Chọn **Cancel** nếu muốn hủy bỏ, hoặc bấm **Confirm Delete** để xác nhận gửi lệnh `DELETE`.
4. Sau khi xóa thành công, liên hệ biến mất khỏi bảng và thông báo **Contact Deleted** xuất hiện.

---

## 8. Hướng dẫn đọc API Monitor

Trang **API Monitor** giúp bạn quan sát trực tiếp mọi HTTP request/response thực sự phát sinh khi thao tác trên ứng dụng:

1. Chọn **API Monitor** trên Sidebar (con số bên cạnh cho biết số request đã ghi nhận trong phiên).
2. **Thanh thông tin trên cùng:**
   - Hiển thị **Active API Base URL** và chế độ đang chạy (`DEMO MODE` / `REAL API`).
   - Nút **Send Test GET**: Gửi nhanh một yêu cầu `GET /api/contacts` để kiểm tra kết nối.
   - Nút **Clear Logs**: Xóa danh sách log hiện tại trong bộ nhớ phiên.
3. **Cột trái — Request History:**
   - Liệt kê các request theo thứ tự mới nhất ở trên cùng kèm nhãn HTTP Method (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), Endpoint, thời gian thực thi (`ms`) và mã trạng thái HTTP (`200`, `201`, `404`, `500`, `502`, hoặc `NO HTTP` khi mất mạng).
   - Bấm vào bất kỳ dòng nào để xem chi tiết ở cột bên phải.
4. **Cột phải — Chi tiết Request / Response:**
   - **Request Status:** `SUCCESS`, `ERROR`, hoặc `PENDING`.
   - **HTTP Status & Response Time:** Mã phản hồi HTTP và độ trễ đo được theo mili-giây.
   - **Error Message** *(nếu có)*: Thông báo lỗi đã chuẩn hóa, không chứa stack trace.
   - **Request Body & Response Body:** Dữ liệu JSON gửi đi và nhận về (các trường nhạy cảm như `token`, `authorization`, `apiKey`, `password` được tự động che thành `[REDACTED]`).

