const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

async function sb(env, path, options = {}, service = false) {
  const key = service ? env.SUPABASE_SERVICE_ROLE_KEY : env.SUPABASE_PUBLISHABLE_KEY;
  return fetch(env.SUPABASE_URL + path, {
    ...options,
    headers: { apikey: key, authorization: options.headers?.authorization || "Bearer " + key,
      "content-type": "application/json", ...options.headers }
  });
}
async function authorize(request, env) {
  const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return { error: "Bạn cần đăng nhập." };
  const userResponse = await sb(env, "/auth/v1/user", { headers: { authorization: "Bearer " + token } });
  if (!userResponse.ok) return { error: "Phiên đăng nhập không hợp lệ." };
  const user = await userResponse.json();
  const profileResponse = await sb(env, "/rest/v1/profiles?id=eq." + encodeURIComponent(user.id) + "&select=role", {}, true);
  if (!profileResponse.ok) return { error: "Không xác minh được quyền tài khoản." };
  const rows = await profileResponse.json();
  const role = rows[0]?.role;
  if (!["founder", "admin"].includes(role)) return { error: "Chỉ Founder và Quản trị viên được thay đổi pop-up." };
  return { user, role };
}

export async function onRequest({ request, env }) {
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY || !env.SUPABASE_SERVICE_ROLE_KEY)
    return json({ error: "API chưa được cấu hình đủ biến môi trường Supabase." }, 503);
  if (!["GET", "PUT"].includes(request.method)) return json({ error: "Method not allowed." }, 405);
  const path = "/rest/v1/genz_site_settings?id=eq.welcome&select=id,welcome_enabled,welcome_title,welcome_message,welcome_image_url,updated_at";
  if (request.method === "GET") {
    const response = await sb(env, path, {}, true);
    if (!response.ok) return json({ error: "Không tải được cấu hình. Hãy kiểm tra migration cài đặt pop-up trong Supabase." }, 502);
    const rows = await response.json();
    const row = rows[0] || {};
    return json({
      enabled: Boolean(row.welcome_enabled),
      title: row.welcome_title || "Chào mừng bạn đến với GenZ Education!",
      message: row.welcome_message || "",
      image_url: row.welcome_image_url || ""
    });
  }

  const access = await authorize(request, env);
  if (access.error) return json({ error: access.error }, 403);

  let body;
  try { body = await request.json(); } catch { return json({ error: "Dữ liệu gửi lên không hợp lệ." }, 400); }
  const title = String(body.title || "").trim().slice(0, 120);
  const message = String(body.message || "").trim().slice(0, 1000);
  const imageUrl = String(body.image_url || "").trim();
  if (imageUrl && (!/^https:\/\//i.test(imageUrl) || imageUrl.length > 2000))
    return json({ error: "Đường dẫn ảnh phải là URL HTTPS hợp lệ." }, 400);

  const response = await sb(env, "/rest/v1/genz_site_settings?on_conflict=id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=representation" },
    body: JSON.stringify({
      id: "welcome",
      welcome_enabled: body.enabled === true,
      welcome_title: title || "Chào mừng bạn đến với GenZ Education!",
      welcome_message: message,
      welcome_image_url: imageUrl || null,
      updated_at: new Date().toISOString()
    })
  }, true);
  if (!response.ok) return json({ error: "Không lưu được cấu hình pop-up. Hãy kiểm tra bảng cấu hình trong Supabase." }, 502);
  return json({ success: true });
}
