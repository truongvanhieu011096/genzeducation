/**
 * Cấu hình Supabase dùng chung cho toàn bộ GenZ Education.
 * Publishable key được thiết kế để sử dụng ở frontend; quyền truy cập dữ liệu
 * phải được bảo vệ bằng Row Level Security (RLS) trong Supabase.
 *
 * Không đặt secret key hoặc service_role key tại đây.
 */
export const SUPABASE_CONFIG = Object.freeze({
  url: "https://nnuxdrkbgspjuogxvhfo.supabase.co",
  publishableKey: "sb_publishable_wZpnwSEVXEbUFmSK4Ouvkw_6ZX2rVQL"
});
