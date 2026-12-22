const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});
const normalizeId = value => String(value || "").trim().toLowerCase().normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]/g, "");

export async function onRequest({ request, env }) {
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY || !env.SUPABASE_SERVICE_ROLE_KEY)
    return json({ error: "API chưa được cấu hình đủ biến môi trường Supabase." }, 503);
  let payload;
  try { payload = await request.json(); } catch { return json({ error: "Dữ liệu đăng nhập không hợp lệ." }, 400); }
  const genzId = normalizeId(payload.identifier);
  const password = String(payload.password || "");
  if (genzId.length < 3 || genzId.length > 64 || !password) return json({ error: "ID hoặc mật khẩu không hợp lệ." }, 400);

  const adminKey = env.SUPABASE_SERVICE_ROLE_KEY;
  const profileResponse = await fetch(env.SUPABASE_URL +
    "/rest/v1/profiles?genz_id=eq." + encodeURIComponent(genzId) + "&select=id,role&limit=1", {
      headers: { apikey: adminKey, authorization: "Bearer " + adminKey }
    });
  if (!profileResponse.ok) return json({ error: "Không thể xác minh thông tin đăng nhập." }, 502);
  const profiles = await profileResponse.json();
  if (!profiles.length) return json({ error: "Tên đăng nhập hoặc mật khẩu không chính xác." }, 401);

  // Founder account has a stable, explicitly configured GenZ ID/email mapping.
  // This avoids depending on the Auth Admin user-lookup endpoint for the founder
  // while still validating the password through Supabase Auth itself.
  const founderEmails = Object.freeze({
    genzedu: "thayhieugenz@gmail.com"
  });
  let loginEmail = founderEmails[genzId] || "";

  // All other accounts resolve their email from the matching Supabase Auth user.
  if (!loginEmail) {
    const userResponse = await fetch(env.SUPABASE_URL + "/auth/v1/admin/users/" + encodeURIComponent(profiles[0].id), {
      headers: { apikey: adminKey, authorization: "Bearer " + adminKey }
    });
    if (!userResponse.ok) {
      let authError = {};
      try { authError = await userResponse.json(); } catch {}
      // Return only the upstream HTTP status and a short error code. Never expose
      // request headers, API keys, tokens, or raw provider response bodies.
      const code = String(authError.code || authError.error_code || "AUTH_ADMIN_LOOKUP_FAILED")
        .replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
      return json({
        error: "Không thể xác minh tài khoản (Supabase Auth HTTP " +
          userResponse.status + ", mã " + code + ")."
      }, 502);
    }
    const user = await userResponse.json();
    loginEmail = user.email || "";
  }
  if (!loginEmail) return json({ error: "Tài khoản chưa có email đăng nhập." }, 400);

  const tokenResponse = await fetch(env.SUPABASE_URL + "/auth/v1/token?grant_type=password", {
    method: "POST",
    headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, "content-type": "application/json" },
    body: JSON.stringify({ email: loginEmail, password })
  });
  const tokenData = await tokenResponse.json();
  if (!tokenResponse.ok) return json({ error: "Tên đăng nhập hoặc mật khẩu không chính xác." }, 401);
  return json(tokenData);
}
