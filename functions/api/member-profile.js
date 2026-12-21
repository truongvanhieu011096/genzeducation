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
async function getUser(request, env) {
  const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const response = await sb(env, "/auth/v1/user", { headers: { authorization: "Bearer " + token } });
  return response.ok ? response.json() : null;
}
async function getProfile(env, id) {
  const response = await sb(env, "/rest/v1/profiles?id=eq." + encodeURIComponent(id) +
    "&select=id,genz_id,full_name,role,birth_date,phone_number", {}, true);
  if (!response.ok) return null;
  const rows = await response.json();
  return rows[0] || null;
}
export async function onRequest({ request, env }) {
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY || !env.SUPABASE_SERVICE_ROLE_KEY)
    return json({ error: "API chưa được cấu hình đủ biến môi trường Supabase." }, 503);
  if (!["GET", "PATCH"].includes(request.method)) return json({ error: "Method not allowed." }, 405);
  const user = await getUser(request, env);
  if (!user) return json({ error: "Phiên đăng nhập không hợp lệ. Hãy đăng nhập lại." }, 401);
  const profile = await getProfile(env, user.id);
  if (!profile) return json({ error: "Không tìm thấy hồ sơ thành viên. Hãy kiểm tra cấu trúc bảng profiles." }, 404);
  if (request.method === "GET") return json({ profile });

  let body;
  try { body = await request.json(); } catch { return json({ error: "Dữ liệu gửi lên không hợp lệ." }, 400); }
  const fullName = String(body.full_name || "").trim().replace(/\s+/g, " ");
  const birthDate = String(body.birth_date || "").trim();
  const phone = String(body.phone_number || "").trim();
  if (!fullName || fullName.length > 120) return json({ error: "Họ và tên phải có từ 1 đến 120 ký tự." }, 400);
  if (birthDate && !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return json({ error: "Ngày sinh không hợp lệ." }, 400);
  if (birthDate) {
    const parsedDate = new Date(birthDate + "T00:00:00Z");
    if (!Number.isFinite(parsedDate.getTime()) || parsedDate.toISOString().slice(0,10) !== birthDate)
      return json({ error: "Ngày sinh không tồn tại." }, 400);
    if (birthDate > new Date().toISOString().slice(0,10))
      return json({ error: "Ngày sinh không thể nằm trong tương lai." }, 400);
  }
  if (phone && !/^[+0-9() .-]{8,20}$/.test(phone)) return json({ error: "Số điện thoại không hợp lệ." }, 400);

  const response = await sb(env, "/rest/v1/profiles?id=eq." + encodeURIComponent(user.id), {
    method: "PATCH", headers: { Prefer: "return=representation" },
    body: JSON.stringify({ full_name: fullName, birth_date: birthDate || null, phone_number: phone || null })
  }, true);
  if (!response.ok) return json({ error: "Không lưu được hồ sơ. Hãy chạy migration hồ sơ cá nhân trong Supabase." }, 502);
  const rows = await response.json();
  return json({ success: true, profile: rows[0] || { ...profile, full_name: fullName, birth_date: birthDate || null, phone_number: phone || null } });
}
