# PROMPT CHỈ ĐẠO XÂY DỰNG GENZ EDUCATION — WEBSITE MỚI
Bạn là kiến trúc sư phần mềm và nhà thiết kế sản phẩm EdTech. Hãy xây dựng lại GenZ Education thành một website mới hoàn toàn, không vá giao diện cũ.

## Mục tiêu
- Hệ sinh thái học tập số cho học sinh lớp 1 đến lớp 12, có không gian dành cho giáo viên và quản trị viên.
- Ưu tiên giao diện đẹp, hiện đại, khác biệt, dễ dùng trên máy tính, máy tính bảng và điện thoại.
- Ngôn ngữ giao diện: tiếng Việt; trải nghiệm nhẹ, rõ ràng, nhất quán.

## Thiết kế
- Phong cách trẻ trung, tươi sáng, có bản sắc; nền sáng, xanh dương làm màu chủ đạo, phối tím và xanh ngọc có kiểm soát.
- Typography rõ ràng; khoảng trắng rộng; bo góc vừa phải; chuyển động tinh tế, không lạm dụng hiệu ứng.
- Trang chủ phải có nhận diện GenZ Education, thông điệp rõ, CTA đăng nhập, các khu vực Học viện GenZ, Đấu trường GenZ, Blog GenZ, Thư phòng GenZ.
- Thiết kế responsive thực sự, ưu tiên trải nghiệm mobile.

## Kiến trúc
- HTML5, CSS3, JavaScript thuần; không thêm framework/build tool nếu không cần.
- Tách cấu trúc: HTML ở root, CSS trong assets/css, JS trong assets/js, API trong functions, SQL trong supabase.
- Vercel là nền tảng triển khai dự kiến; Supabase là backend/xác thực/cơ sở dữ liệu; Google Drive lưu trữ tài nguyên học tập qua liên kết.
- Không nhúng secret/service-role key vào frontend hoặc commit vào GitHub.

## Tài khoản và phân quyền
- Có vai trò founder, admin, moderator, teacher, student, member.
- Founder có không gian riêng “Thầy Hiếu GenZ”, chỉ Founder được truy cập; mục này đứng trước Cài đặt trong điều hướng sau đăng nhập.
- Không tự tạo, xóa, đổi mật khẩu hoặc nâng quyền tài khoản thật nếu chưa có xác nhận rõ ràng và cơ chế bảo mật phù hợp.
- Xác thực phải dùng Supabase Auth; phân quyền phải kiểm tra ở server/RLS, không tin role từ localStorage hay URL.

## Phạm vi sản phẩm
- Giữ các mô-đun Học viện GenZ, Đấu trường GenZ, Blog GenZ, Thư phòng GenZ và không gian Founder.
- Không đưa Mặc Hương hoặc TNSpeakUp vào danh mục sản phẩm GenZ Education.
- Blog cần có quy trình bài viết và kiểm duyệt phù hợp.
- Chỉ triển khai từng giai đoạn; không tự ý phát sinh tính năng ngoài phạm vi.

## Nguyên tắc làm việc
- Bảo toàn nhánh main và website đang chạy; phát triển trên nhánh riêng.
- Không xóa dữ liệu Supabase hiện có, không chạy migration trên production khi chưa được duyệt.
- Trước khi sửa, kiểm tra cấu trúc repo và tái sử dụng có chọn lọc những phần đã được xác minh an toàn.
- Sau mỗi giai đoạn, kiểm tra liên kết, responsive, lỗi console và luồng xác thực; ghi rõ phần nào đã làm, phần nào chưa tích hợp.
- Không tuyên bố đã deploy hoặc đăng nhập thành công nếu chưa kiểm chứng thực tế.
- Ưu tiên giai đoạn 1: trang chủ, đăng nhập và bộ nhận diện giao diện mới.