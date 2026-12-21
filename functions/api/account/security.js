const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});
const normalizeId = value => String(value || "").trim().toLowerCase().normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]/g, "");

async function sb(env, path, options = {}, admin = false) {
  const key = admin ? env.SUPABASE_SERVICE_ROLE_KEY : env.SUPABASE_PUBLISHABLE_KEY;
  return fetch(env.SUPABASE_URL + path, {
    ...options,
    headers: { apikey: key, authorization: options.headers?.authorization || "Bearer " + key,
      "content-type": "application/json", ...options.headers }
  });
}

export async function onRequest({ request, env }) {
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY || !env.SUPABASE_SERVICE_ROLE_KEY)
    return json({ error: "API chưa được cấu hình đủ biến môi trường Supabase." }, 503);

  const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "Bạn cần đăng nhập lại." }, 401);
  const authResponse = await sb(env, "/auth/v1/user", { headers: { authorization: "Bearer " + token } });
  if (!authResponse.ok) return json({ error: "Phiên đăng nhập không hợp lệ." }, 401);
  const authUser = await authResponse.json();

  let payload;
  try { payload = await request.json(); } catch { return json({ error: "Dữ liệu không hợp lệ." }, 400); }
  if (payload.action !== "change-genz-id") return json({ error: "Thao tác không được hỗ trợ." }, 400);

  const profileResponse = await sb(env,
    "/rest/v1/profiles?id=eq." + encodeURIComponent(authUser.id) + "&select=id,role,genz_id", {}, true);
  if (!profileResponse.ok) return json({ error: "Không xác minh được hồ sơ." }, 502);
  const profiles = await profileResponse.json();
  const profile = profiles[0];
  if (!profile || profile.role !== "founder") return json({ error: "Chỉ Founder mới được đổi GenZ ID." }, 403);

  const genzId = normalizeId(payload.genzId);
  if (genzId.length < 3 || genzId.length > 30) return json({ error: "GenZ ID phải dài từ 3 đến 30 ký tự." }, 400);
  if (genzId === profile.genz_id) return json({ genz_id: genzId, unchanged: true });

  const duplicateResponse = await sb(env,
    "/rest/v1/profiles?genz_id=eq." + encodeURIComponent(genzId) + "&id=neq." + encodeURIComponent(authUser.id) + "&select=id",
    {}, true);
  if (!duplicateResponse.ok) return json({ error: "Không kiểm tra được GenZ ID." }, 502);
  if ((await duplicateResponse.json()).length) return json({ error: "GenZ ID này đã có người sử dụng." }, 409);

  const updateResponse = await sb(env,
    "/rest/v1/profiles?id=eq." + encodeURIComponent(authUser.id),
    { method: "PATCH", headers: { Prefer: "return=representation" },
      body: JSON.stringify({ genz_id: genzId }) }, true);
  if (!updateResponse.ok) return json({ error: "Không cập nhật được GenZ ID." }, 502);
  return json({ genz_id: genzId, email_unchanged: true });
}
