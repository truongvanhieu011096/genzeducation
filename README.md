# GenZ Education 1.0 — nền tảng giao diện

## Chạy thử
Giải nén ZIP, mở `index.html` hoặc chạy bằng máy chủ tĩnh/Live Server. Không cần framework.

## Đã xây dựng
- Trang chủ kế thừa bộ giao diện do người dùng cung cấp.
- Logo SVG để tránh lỗi thiếu ảnh logo.
- Các trang khung: Học viện, Đấu trường, Blog, Thư phòng, Thầy Hiếu GenZ, Hồ sơ.
- Trang đăng nhập/đăng ký xem trước.
- Điều hướng responsive, CSS nền tảng dùng chung.
- SQL schema khởi tạo cho profiles, announcements và blog_posts.

## Chưa kết nối
Supabase Auth/database, phân quyền thực tế, CRUD nội dung, Google Drive và triển khai Vercel. Form đăng nhập hiện chỉ là bản xem trước, không giả lập đăng nhập thành công. Không cấp quyền Founder/Admin từ localStorage hoặc dữ liệu trình duyệt.

## Lộ trình
1. Cấu hình dự án Supabase.
2. Hoàn thiện RLS và cấp role Founder an toàn.
3. Kết nối Auth, hồ sơ và GenZ ID.
4. Xây chức năng quản trị nội dung.
5. Kết nối Google Drive và triển khai Vercel.


## Logo thương hiệu
Đặt tệp ảnh logo của hệ thống tại thư mục gốc dự án với đúng tên `logo.png`
(cùng cấp với `index.html`). Toàn bộ trang HTML sử dụng `./logo.png` cho logo
hiển thị và biểu tượng tab trình duyệt. Nên dùng ảnh PNG nền trong suốt,
tỉ lệ vuông để hiển thị tốt trên máy tính và điện thoại.

## Cài đặt và quản trị (bản 1.3)
- `cai-dat.html`: khu vực cài đặt tài khoản.
- `quan-tri.html`: giao diện Trung tâm quản trị dành cho Founder/Admin.
- Giao diện đã được tạo; xác thực, kiểm tra quyền và các thao tác quản trị vẫn cần kết nối Supabase.
- Không đưa mật khẩu Founder vào HTML/JavaScript, Git hoặc tệp ZIP. Tạo người dùng trong Supabase Auth và gán role `founder` qua quy trình quản trị bảo mật.
