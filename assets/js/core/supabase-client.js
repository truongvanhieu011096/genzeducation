/**
 * Supabase client duy nhất, dùng chung cho mọi phân hệ.
 * Không khởi tạo client riêng trong từng trang.
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_CONFIG } from "./supabase-config.js";

const { url, publishableKey } = SUPABASE_CONFIG;

const isConfigured =
  typeof url === "string" &&
  url.startsWith("https://") &&
  typeof publishableKey === "string" &&
  publishableKey.length > 20 &&
  publishableKey !== "PASTE_SUPABASE_PUBLISHABLE_KEY_HERE";

export const supabase = isConfigured
  ? createClient(url, publishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  : null;

export const isSupabaseConfigured = Boolean(supabase);

if (typeof window !== "undefined") {
  window.genzSupabase = supabase;
  window.dispatchEvent(new CustomEvent("genz:supabase-ready", {
    detail: { configured: isSupabaseConfigured }
  }));
}
