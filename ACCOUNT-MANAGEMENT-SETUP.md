# Thiết lập chức năng Quản lý tài khoản

## 1. Chạy migration Supabase

Mở Supabase → SQL Editor → New query, dán toàn bộ nội dung tệp
`supabase/migrations/20261222_account_management.sql`, sau đó Run.

Migration bổ sung vai trò `moderator`, lớp học và cờ yêu cầu đổi mật khẩu lần đầu.
Không xóa hoặc tạo lại tài khoản Founder.

## 2. Thêm biến môi trường cho Cloudflare Pages

Cloudflare Dashboard → Workers & Pages → genzeducation → Settings → Variables and Secrets.
Thêm các biến cho Production (và Preview nếu cần):

- `SUPABASE_URL`: URL dự án Supabase.
- `SUPABASE_PUBLISHABLE_KEY`: Publishable key đang dùng ở frontend.
- `SUPABASE_SERVICE_ROLE_KEY`: service_role key lấy từ Supabase Project Settings → API Keys.

**Bắt buộc:** `SUPABASE_SERVICE_ROLE_KEY` phải được tạo dưới dạng Secret, không đưa vào HTML, JavaScript, GitHub hoặc biến công khai. Không gửi giá trị khóa này qua chat.

Sau khi lưu biến, tạo một deployment mới trên Cloudflare Pages.

## 3. Chức năng

- Đăng nhập học sinh bằng GenZ ID và mật khẩu.
- GenZ ID: chữ cái đầu của họ + chữ cái đầu các tên đệm + tên chính không dấu + mã lớp.
  Ví dụ Nguyễn Văn An, lớp 6/10 → `nvan610`.
- Tạo hàng loạt tối đa 100 học sinh mỗi lượt; mỗi dòng `Họ và tên | Lớp`.
- Mật khẩu mặc định do quản trị viên nhập; hồ sơ được đánh dấu cần đổi mật khẩu lần đầu.
- Founder/Admin được tạo tài khoản; Kiểm duyệt viên chỉ xem danh sách.
- Nhóm Quản lý gồm Founder, Quản trị viên và Kiểm duyệt viên; học sinh được lọc theo lớp.

## 4. Lưu ý triển khai

Tài khoản học sinh sử dụng email nội bộ tổng hợp `<genz_id>@accounts.genzeducation.com` để tương thích Supabase Auth; học sinh chỉ cần dùng GenZ ID trên giao diện đăng nhập, không cần email cá nhân.
Mật khẩu mặc định không được xuất vào tệp danh sách. Quản trị viên cần phát mật khẩu cho học sinh qua kênh riêng và yêu cầu đổi sau lần đăng nhập đầu tiên.
