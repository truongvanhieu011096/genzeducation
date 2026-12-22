# GenZ Education — kế hoạch tinh gọn mã nguồn

> Phạm vi: toàn bộ repository. Nguyên tắc: giữ nguyên dữ liệu Supabase, tài khoản, URL trang và chức năng đang hoạt động. Mọi thay đổi được thực hiện trên nhánh `refactor/system-cleanup` trước khi hợp nhất vào `main`.

## 1. Hiện trạng đã kiểm kê

- Repository có 43 tệp, gồm HTML tĩnh, CSS, JavaScript ES modules, Cloudflare Pages Functions và Supabase SQL.
- Frontend dùng HTML/CSS/JavaScript thuần; Supabase JS v2 được nạp qua esm.sh.
- Có một Supabase client dùng chung tại `assets/js/core/supabase-client.js`.
- Xác thực và trạng thái phiên nằm ở `assets/js/modules/auth.js`; bootstrap toàn cục ở `assets/js/app.js`.
- API Cloudflare hiện có các nhóm: đăng nhập, quản lý tài khoản, bảo mật tài khoản, hồ sơ thành viên và cấu hình lời chào.
- CSS chính đang tập trung ở `global.css`, `home.css` và `modules/section.css`.
- `logo.png` có dung lượng khoảng 516 KiB; đây là tài sản đơn lẻ lớn nhất trong danh sách đã kiểm kê.

## 2. Vấn đề cần xử lý

1. **Trạng thái đăng nhập bị xử lý trùng:** `app.js` đã cập nhật điều hướng và quyền hiển thị; `home.js` tiếp tục tự xử lý một phần trạng thái đăng nhập, năm hiện tại và menu. Cần thống nhất một nguồn trạng thái.
2. **HTML lặp lại:** header, navigation, account controls và footer được sao chép giữa nhiều trang. Vì đang dùng HTML tĩnh, cần chuẩn hóa cấu trúc và cơ chế đồng bộ mà không tạo framework nặng.
3. **CSS khó kiểm soát:** `home.css` khá lớn; một số trang còn có CSS inline. Cần phân nhóm token, layout dùng chung và style theo trang, loại bỏ trùng lặp sau khi đối chiếu.
4. **API lặp phần tích hợp Supabase:** nhiều Function tự viết helper gọi Supabase và xác minh người dùng. Chỉ trích xuất phần thực sự chung, không tạo thêm tầng trừu tượng không cần thiết.
5. **Tài liệu chưa cập nhật:** README vẫn mô tả xác thực và database là phần chưa kết nối, không còn khớp trạng thái mã nguồn hiện tại.
6. **Schema nền và migrations phải được đối chiếu:** schema ban đầu chưa phản ánh đầy đủ các vai trò và trường được bổ sung qua migrations. Không chạy lại hoặc sửa dữ liệu production trong đợt refactor frontend/backend.

## 3. Thứ tự triển khai

### Giai đoạn A — nền tảng và an toàn
- Giữ nhánh làm việc riêng; không sửa trực tiếp `main`.
- Lập danh sách luồng cần bảo toàn: đăng nhập email/GenZ ID, đăng xuất, tải hồ sơ, đổi mật khẩu/GenZ ID, quản lý tài khoản, cấu hình lời chào và kiểm tra quyền.
- Cập nhật tài liệu kỹ thuật cho đúng hiện trạng.
- Kiểm tra cấu hình, không đưa Service Role Key vào frontend hoặc repository.

### Giai đoạn B — frontend
- Chuẩn hóa bootstrap và một nguồn phát trạng thái xác thực.
- Loại bỏ xử lý menu/năm/điều hướng trùng nhau.
- Chuẩn hóa header và cấu trúc HTML giữa các trang.
- Tách CSS theo nền tảng, trang chủ và phân hệ; không đổi thiết kế khi chưa được yêu cầu.

### Giai đoạn C — API và dữ liệu
- Chuẩn hóa helper phản hồi JSON, kiểm tra cấu hình, xác minh token và truy vấn hồ sơ trong Cloudflare Functions.
- Giữ nguyên endpoint, phương thức HTTP, payload và mã trạng thái đang được frontend sử dụng.
- Đối chiếu schema SQL với migrations; không tự chạy migration, xóa bảng hoặc thay đổi dữ liệu.

### Giai đoạn D — kiểm thử và hợp nhất
- Kiểm tra cú pháp JavaScript, tham chiếu tệp, đường dẫn trang và các luồng quyền.
- Kiểm thử trên preview trước; chỉ hợp nhất vào `main` sau khi các luồng quan trọng được xác nhận.
- Theo dõi triển khai Cloudflare Pages sau khi hợp nhất.

## 4. Những việc chưa được phép làm

- Không xóa trang, module, endpoint, bảng, cột hoặc migration chỉ vì có vẻ chưa dùng.
- Không đổi tên URL/tệp đang được liên kết.
- Không thay đổi role, RLS, cấu trúc tài khoản hoặc dữ liệu người dùng khi chưa có kế hoạch migration riêng.
- Không thay đổi giao diện tổng thể trong đợt tái cấu trúc kỹ thuật.
- Không tuyên bố kiểm thử runtime hoặc triển khai thành công nếu chưa thực sự chạy được.

## 5. Tiêu chí hoàn thành

- Một nguồn xác thực và trạng thái phiên nhất quán.
- Không còn xử lý trùng lặp đã xác định.
- Các trang dùng chung cùng quy ước cấu trúc.
- API có quy ước phản hồi và xác minh quyền nhất quán.
- Tài liệu phản ánh đúng mã nguồn.
- Các luồng đăng nhập, phân quyền và thao tác tài khoản không bị suy giảm.
