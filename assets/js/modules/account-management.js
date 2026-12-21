import { supabase } from "../core/supabase-client.js";

const form = document.getElementById("bulk-account-form");
const rows = document.getElementById("account-list");
const status = document.getElementById("account-status");
const roleFilter = document.getElementById("account-role-filter");
const classFilter = document.getElementById("account-class-filter");

const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[c]));

async function api(path, options = {}) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.");
  const response = await fetch(path, {
    ...options,
    headers: {
      "content-type": "application/json",
      authorization: "Bearer " + token,
      ...(options.headers || {})
    }
  });
  const result = await response.json();
  if (!response.ok && response.status !== 207) throw new Error(result.error || "Yêu cầu chưa thành công.");
  return result;
}

let accounts = [];
function render() {
  const role = roleFilter.value;
  const cls = classFilter.value;
  const filtered = accounts.filter(account =>
    (role === "all" || (role === "management" ? ["founder","admin","moderator"].includes(account.role) : account.role === role)) &&
    (cls === "all" || account.class_name === cls)
  );
  rows.innerHTML = filtered.map(account => `
    <tr>
      <td><strong>${escapeHtml(account.full_name)}</strong><small>${escapeHtml(account.genz_id || "")}</small></td>
      <td>${escapeHtml(account.class_name || "—")}</td>
      <td>${escapeHtml(({founder:"Founder",admin:"Quản trị viên",moderator:"Kiểm duyệt viên",teacher:"Giáo viên",student:"Học sinh",member:"Thành viên"})[account.role] || account.role)}</td>
      <td>${account.must_change_password ? "Chưa đổi mật khẩu" : "Đang hoạt động"}</td>
    </tr>`).join("") || '<tr><td colspan="4">Không có tài khoản phù hợp.</td></tr>';
}

async function loadAccounts() {
  status.textContent = "Đang tải danh sách tài khoản…";
  const result = await api("/api/admin/accounts");
  accounts = result.accounts || [];
  const classes = [...new Set(accounts.map(a => a.class_name).filter(Boolean))].sort();
  classFilter.innerHTML = '<option value="all">Tất cả lớp</option>' +
    classes.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
  render();
  status.textContent = "Đã tải " + accounts.length + " tài khoản.";
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const password = document.getElementById("default-password").value;
  const lines = document.getElementById("student-lines").value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const entries = lines.map(line => {
    const parts = line.split("|").map(s => s.trim());
    return { fullName: parts[0], className: parts[1] || document.getElementById("bulk-class").value, role: document.getElementById("account-role").value };
  });
  if (!entries.length) { status.textContent = "Hãy nhập danh sách học sinh."; return; }
  if (entries.some(e => !e.fullName || (e.role === "student" && !e.className))) {
    status.textContent = "Học sinh cần có Họ tên và Lớp; tài khoản Quản lý chỉ cần Họ tên."; return;
  }
  const button = form.querySelector("button[type=submit]");
  button.disabled = true;
  status.textContent = "Đang tạo " + entries.length + " tài khoản…";
  try {
    const result = await api("/api/admin/accounts", {
      method: "POST",
      body: JSON.stringify({ defaultPassword: password, accounts: entries })
    });
    const createdText = (result.created || []).map(a => a.full_name + " — " + a.genz_id).join("\n");
    const failedText = (result.failed || []).map(a => a.full_name + ": " + a.error).join("\n");
    status.textContent = "Tạo thành công " + (result.created || []).length + "/" + entries.length +
      (failedText ? ". Có dòng chưa tạo được: " + failedText : ".");
    if (createdText) {
      const blob = new Blob(["Họ tên\tGenZ ID\tLớp\n" + result.created.map(a =>
        [a.full_name,a.genz_id,a.class_name].join("\t")).join("\n")], {type:"text/tab-separated-values;charset=utf-8"});
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url; link.download = "danh-sach-genz-id.tsv"; link.click();
      URL.revokeObjectURL(url);
    }
    await loadAccounts();
  } catch (error) {
    status.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

roleFilter.addEventListener("change", render);
classFilter.addEventListener("change", render);
function applyAccountPermissions(state = {}) {
  const role = String(state.user?.role || "").toLowerCase();
  const moderator = role === "moderator";
  form.hidden = moderator;
  document.getElementById("account-role-wrap").hidden = role !== "founder";
  if (moderator) status.textContent = "Chế độ Kiểm duyệt viên: chỉ xem danh sách tài khoản.";
}
window.addEventListener("genz:auth-state", event => applyAccountPermissions(event.detail || {}));
applyAccountPermissions(window.GENZ_AUTH_STATE || {});
loadAccounts().catch(error => { status.textContent = error.message; });
