/**
 * GenZ Education authentication adapter.
 * Role is read from public.profiles after Supabase verifies the session.
 * Never trust role values from localStorage, URL parameters or user metadata.
 */
import { supabase, isSupabaseConfigured } from "../core/supabase-client.js";

const FOUNDER_LOGIN = Object.freeze({
  genzedu: "thayhieugenz@gmail.com"
});

export async function requestPasswordReset(email) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("Hệ thống xác thực chưa được cấu hình.");
  }
  const value = String(email || "").trim();
  if (!value.includes("@")) throw new Error("Hãy nhập địa chỉ email đã đăng ký.");
  const redirectTo = new URL("../dat-lai-mat-khau.html", window.location.href).href;
  const { error } = await supabase.auth.resetPasswordForEmail(value, { redirectTo });
  if (error) throw error;
}

export async function updatePassword(password) {
  if (!isSupabaseConfigured || !supabase) throw new Error("Hệ thống xác thực chưa được cấu hình.");
  const { data, error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
  return data;
}

export async function signInWithIdentifier(identifier, password) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("Hệ thống xác thực chưa được cấu hình. Vui lòng thử lại sau.");
  }

  const value = String(identifier || "").trim();
  let data;
  const founderEmail = FOUNDER_LOGIN[value.toLowerCase()];
  if (value.includes("@") || founderEmail) {
    // Founder ID is a simple alias for the existing email login.
    // Supabase Auth still verifies the password; no extra server lookup is needed.
    const result = await supabase.auth.signInWithPassword({
      email: founderEmail || value,
      password
    });
    if (result.error) throw result.error;
    data = result.data;
  } else {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ identifier: value, password })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Tên đăng nhập hoặc mật khẩu không chính xác.");
    const sessionResult = await supabase.auth.setSession({
      access_token: result.access_token,
      refresh_token: result.refresh_token
    });
    if (sessionResult.error) throw sessionResult.error;
    data = sessionResult.data;
  }

  const profile = await loadProfile(data.user.id);
  return { user: data.user, profile };
}

export async function loadProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, genz_id, full_name, avatar_url, role")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;
  return data || {
    id: userId,
    genz_id: "",
    full_name: "",
    avatar_url: null,
    role: "member"
  };
}

export async function getAuthState() {
  if (!isSupabaseConfigured || !supabase) {
    return { authenticated: false, configured: false, user: null };
  }

  const { data: { session }, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (!session?.user) {
    return { authenticated: false, configured: true, user: null };
  }

  const profile = await loadProfile(session.user.id);
  return {
    authenticated: true,
    configured: true,
    user: {
      id: session.user.id,
      email: session.user.email,
      genz_id: profile.genz_id,
      full_name: profile.full_name || session.user.email,
      avatar_url: profile.avatar_url,
      role: profile.role || "member"
    }
  };
}

export async function signOut() {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function initializeAuth() {
  const publish = (state) => {
    window.GENZ_AUTH_STATE = state;
    window.dispatchEvent(new CustomEvent("genz:auth-state", { detail: state }));
  };

  let initialState;
  try {
    initialState = await getAuthState();
    publish(initialState);
  } catch (error) {
    console.error("Không thể tải trạng thái đăng nhập:", error);
    initialState = { authenticated: false, configured: isSupabaseConfigured, user: null, error: true };
    publish(initialState);
  }

  if (supabase) {
    supabase.auth.onAuthStateChange((_event, session) => {
      // Defer profile query until Supabase finishes its auth event callback.
      window.setTimeout(async () => {
        try {
          if (!session?.user) {
            publish({ authenticated: false, configured: true, user: null });
            return;
          }
          const profile = await loadProfile(session.user.id);
          publish({
            authenticated: true,
            configured: true,
            user: {
              id: session.user.id,
              email: session.user.email,
              genz_id: profile.genz_id,
              full_name: profile.full_name || session.user.email,
              avatar_url: profile.avatar_url,
              role: profile.role || "member"
            }
          });
        } catch (error) {
          console.error("Không thể tải hồ sơ tài khoản:", error);
          publish({ authenticated: false, configured: true, user: null, error: true });
        }
      }, 0);
    });
  }
  return initialState;
}
