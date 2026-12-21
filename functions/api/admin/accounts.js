const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

const normalizeId = (value) => String(value || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");

async function supabaseFetch(env, path, options = {}, admin = false) {
  const key = admin ? env.SUPABASE_SERVICE_ROLE_KEY : env.SUPABASE_PUBLISHABLE_KEY;
  return fetch(env.SUPABASE_URL + path, {
    ...options,
    headers: {
      apikey: key,
      authorization: options.headers?.authorization || (admin ? "Bearer " + key : "Bearer " + key),
      "content-type": "application/json",
      ...options.headers
    }
  });
}

async function authorize(request, env) {
  const token = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return { error: "Bạn cần đăng nhập." };
  const userResponse = await supabaseFetch(env, "/auth/v1/user", {
    headers: { authorization: "Bearer " + token }
  });
  if (!userResponse.ok) return { error: "Phiên đăng nhập không hợp lệ." };
  const authUser = await userResponse.json();
  const profileResponse = await supabaseFetch(
    env,
    "/rest/v1/profiles?id=eq." + encodeURIComponent(authUser.id) + "&select=id,role",
    {},
    true
  );
  if (!profileResponse.ok) return { error: "Không xác minh được quyền tài khoản." };
  const rows = await profileResponse.json();
  const role = rows[0]?.role;
  if (!["founder", "admin", "moderator"].includes(role)) return { error: "Bạn không có quyền quản lý tài khoản." };
  return { user: authUser, role };
}

function makeGenZId(fullName, className, role) {
  const words = String(fullName).normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d").toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) throw new Error("Họ tên phải có ít nhất hai thành phần.");
  const first = words[0][0];
  const middle = words.slice(1, -1).map(word => word[0]).join("");
  const last = words[words.length - 1].replace(/[^a-z0-9]/g, "");
  let classCode = "";
  if (role === "student") {
    if (!/^([1-9]|1[0-2])\/[0-9]{1,2}$/.test(String(className).trim())) {
      throw new Error("Lớp phải có dạng khối/lớp, ví dụ 6/10.");
    }
    classCode = String(className).replace(/\s+/g, "").replace("/", "");
  }
  return normalizeId(first + middle + last + classCode);
}

export async function onRequest({ request, env }) {
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return json({ error: "API chưa được cấu hình đủ biến môi trường Supabase." }, 503);
  }
  if (!["GET", "POST"].includes(request.method)) return json({ error: "Method not allowed." }, 405);

  const access = await authorize(request, env);
  if (access.error) return json({ error: access.error }, 403);

  if (request.method === "GET") {
    const response = await supabaseFetch(
      env,
      "/rest/v1/profiles?select=id,genz_id,full_name,role,class_name,must_change_password,created_at&order=role.asc,full_name.asc",
      {},
      true
    );
    const body = await response.json();
    return response.ok ? json({ accounts: body }) : json({ error: "Không tải được danh sách tài khoản." }, 502);
  }

  if (access.role === "moderator") return json({ error: "Kiểm duyệt viên chỉ được xem danh sách tài khoản." }, 403);

  let payload;
  try { payload = await request.json(); } catch { return json({ error: "Dữ liệu gửi lên không hợp lệ." }, 400); }
  const defaultPassword = String(payload.defaultPassword || "");
  const entries = Array.isArray(payload.accounts) ? payload.accounts : [];
  if (entries.length < 1 || entries.length > 100) return json({ error: "Mỗi lần tạo từ 1 đến 100 tài khoản." }, 400);
  if (defaultPassword.length < 8) return json({ error: "Mật khẩu mặc định phải có ít nhất 8 ký tự." }, 400);

  const created = [];
  const failed = [];
  for (const entry of entries) {
    let authUserId = null;
    try {
      const fullName = String(entry.fullName || "").trim().replace(/\s+/g, " ");
      const className = String(entry.className || "").trim();
      const requestedRole = String(entry.role || "student");
      const role = ["founder", "admin"].includes(access.role) && access.role === "founder"
        ? (["admin", "moderator", "student"].includes(requestedRole) ? requestedRole : "student")
        : "student";
      if (!fullName || fullName.length > 120) throw new Error("Họ tên không hợp lệ.");
      if (role === "student" && !className) throw new Error("Học sinh cần có lớp.");
      const genzId = makeGenZId(fullName, className, role);
      const email = genzId + "@accounts.genzeducation.com";

      const existing = await supabaseFetch(
        env,
        "/rest/v1/profiles?genz_id=eq." + encodeURIComponent(genzId) + "&select=id",
        {},
        true
      );
      if (!existing.ok) throw new Error("Không kiểm tra được GenZ ID.");
      if ((await existing.json()).length) throw new Error("GenZ ID đã tồn tại: " + genzId);

      const createResponse = await supabaseFetch(env, "/auth/v1/admin/users", {
        method: "POST",
        body: JSON.stringify({
          email,
          password: defaultPassword,
          email_confirm: true,
          user_metadata: { full_name: fullName, genz_id: genzId }
        })
      }, true);
      const createdUser = await createResponse.json();
      if (!createResponse.ok) throw new Error(createdUser.message || createdUser.msg || "Không tạo được tài khoản xác thực.");
      authUserId = createdUser.id;

      const profileResponse = await supabaseFetch(env, "/rest/v1/profiles", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({
          id: authUserId,
          genz_id: genzId,
          full_name: fullName,
          role,
          class_name: className || null,
          must_change_password: true
        })
      }, true);
      if (!profileResponse.ok) {
        await supabaseFetch(env, "/auth/v1/admin/users/" + authUserId, { method: "DELETE" }, true);
        const errorBody = await profileResponse.json();
        throw new Error(errorBody.message || "Không lưu được hồ sơ tài khoản.");
      }
      created.push({ full_name: fullName, genz_id: genzId, class_name: className, role });
    } catch (error) {
      failed.push({ full_name: String(entry.fullName || ""), error: error.message || "Lỗi không xác định." });
    }
  }
  return json({ created, failed }, failed.length ? 207 : 201);
}
