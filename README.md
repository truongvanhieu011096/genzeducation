# GenZ Education

Nền tảng giáo dục số xây dựng bằng HTML5, CSS3, JavaScript ES modules, Cloudflare Pages Functions và Supabase.

## Kiến trúc

- **Giao diện:** HTML tĩnh; CSS dùng chung tại `assets/css/`.
- **JavaScript:** `assets/js/app.js` khởi tạo ứng dụng; `assets/js/core/` chứa cấu hình và Supabase client dùng chung; `assets/js/modules/` chứa các chức năng theo phân hệ.
- **Backend:** Cloudflare Pages Functions tại `functions/api/`.
- **Cơ sở dữ liệu và xác thực:** Supabase Auth và PostgreSQL; các thay đổi cấu trúc được lưu tại `supabase/migrations/`.
- **Triển khai:** Cloudflare Pages từ nhánh được cấu hình trong dự án.

## Các khu vực hiện có

- Trang chủ và hồ sơ thành viên.
- Học viện GenZ, Đấu trường GenZ, Blog GenZ và Thư phòng GenZ.
- Không gian riêng Thầy Hiếu GenZ dành cho Founder.
- Cài đặt, bảo mật và quản lý tài khoản.
- API hồ sơ thành viên, xác thực GenZ ID, quản lý tài khoản và cấu hình lời chào.

## Cấu hình

Frontend sử dụng Supabase URL và Publishable Key trong `assets/js/core/supabase-config.js`. Publishable Key được phép xuất hiện ở frontend; **không đưa Service Role Key hoặc mật khẩu vào mã nguồn**.

Cloudflare Pages cần các biến môi trường phía server:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Chỉ cấu hình Service Role Key trong môi trường bảo mật của Cloudflare Pages. Không gửi khóa này qua chat hoặc commit vào GitHub.

## Cơ sở dữ liệu

- `supabase/schema.sql`: schema nền ban đầu.
- `supabase/migrations/`: các thay đổi bổ sung theo từng chức năng.

Không chạy lại schema hoặc migration một cách tùy tiện trên dự án đang có dữ liệu. Cần đối chiếu trạng thái database trước khi áp dụng thay đổi.

## Phát triển và kiểm thử

Có thể chạy giao diện tĩnh bằng máy chủ phát triển cục bộ hỗ trợ ES modules. Các API tại `functions/api/` cần môi trường Cloudflare Pages Functions và các biến môi trường Supabase tương ứng.

Trước khi hợp nhất thay đổi, kiểm tra tối thiểu:

1. Đăng nhập bằng email và GenZ ID; đăng xuất.
2. Hiển thị đúng hồ sơ, vai trò và điều hướng theo quyền.
3. Đổi mật khẩu và thao tác bảo mật tài khoản.
4. Tải/cập nhật hồ sơ thành viên.
5. Quản lý tài khoản và cấu hình lời chào.
6. Truy cập trang bị bảo vệ bằng vai trò hợp lệ và không hợp lệ.

## Tái cấu trúc mã nguồn

Kế hoạch tinh gọn toàn repository được ghi tại [REFACTOR-PLAN.md](REFACTOR-PLAN.md). Công việc thực hiện trên nhánh `refactor/system-cleanup` trước; không thay đổi dữ liệu production hoặc hợp nhất vào `main` khi chưa kiểm thử.
