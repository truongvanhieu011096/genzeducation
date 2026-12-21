# Cấu hình Supabase cho GenZ Education

## 1. Điền Publishable key

Mở tệp `assets/js/core/supabase-config.js` và thay:

`PASTE_SUPABASE_PUBLISHABLE_KEY_HERE`

bằng **Publishable key** lấy tại Supabase Dashboard → Project Settings → API Keys.

Project URL đã được khai báo sẵn trong tệp cấu hình.

## 2. Nguyên tắc bảo mật

- Publishable key (hoặc anon key cũ) được thiết kế để xuất hiện ở frontend. Không xem nó là mật khẩu bí mật.
- Không đưa Secret key hoặc service_role key vào HTML, JavaScript, GitHub hay trình duyệt.
- Bật Row Level Security (RLS) và tạo policy phù hợp trên mọi bảng có dữ liệu cần bảo vệ.
- Không cấp quyền Founder/Admin dựa trên localStorage, dữ liệu do trình duyệt tự gửi hoặc user-editable metadata.
- Mọi thao tác đặc quyền phải được xác minh ở backend/database.

## 3. Kiến trúc

Các trang dùng chung một Supabase client tại `assets/js/core/supabase-client.js`, được khởi tạo từ `assets/js/app.js`. Không tạo client riêng ở từng trang.

Nếu chưa điền Publishable key, client sẽ ở trạng thái chưa cấu hình và không thực hiện kết nối.
