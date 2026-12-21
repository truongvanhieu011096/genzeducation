import { supabase, isSupabaseConfigured } from "../core/supabase-client.js";

const form = document.getElementById("security-form");
const idWrap = document.getElementById("founder-id-wrap");
const idInput = document.getElementById("new-genz-id");
const message = document.getElementById("security-message");
const submit = document.getElementById("security-submit");
const loginHint = document.getElementById("security-login-hint");

function showMessage(text, error = false) {
  message.textContent = text;
  message.className = "form-message " + (error ? "is-error" : "is-success");
}
function applyState(state = {}) {
  const loggedIn = Boolean(state.authenticated && state.user);
  form.hidden = !loggedIn;
  loginHint.hidden = loggedIn;
  idWrap.hidden = !loggedIn || state.user?.role !== "founder";
  if (state.user?.role === "founder") idInput.value = state.user.genz_id || "";
}
window.addEventListener("genz:auth-state", event => applyState(event.detail || {}));
applyState(window.GENZ_AUTH_STATE || {});

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (!isSupabaseConfigured || !supabase) return showMessage("Hệ thống xác thực chưa sẵn sàng.", true);
  const state = window.GENZ_AUTH_STATE;
  const user = state?.user;
  if (!state?.authenticated || !user) return showMessage("Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.", true);

  const currentPassword = document.getElementById("current-password").value;
  const newPassword = document.getElementById("new-password").value;
  const confirmPassword = document.getElementById("confirm-password").value;
  const newId = idInput.value.trim();

  if (!currentPassword) return showMessage("Hãy nhập mật khẩu hiện tại để xác nhận.", true);
  if (newPassword && newPassword.length < 8) return showMessage("Mật khẩu mới phải có ít nhất 8 ký tự.", true);
  if (newPassword && newPassword !== confirmPassword) return showMessage("Mật khẩu xác nhận chưa khớp.", true);
  if (user.role === "founder" && newId && newId !== user.genz_id &&
      !/^[a-zA-Z0-9]{3,30}$/.test(newId)) return showMessage("GenZ ID chỉ gồm chữ cái không dấu và chữ số (3–30 ký tự).", true);
  if (!newPassword && (user.role !== "founder" || !newId || newId === user.genz_id))
    return showMessage("Hãy nhập mật khẩu mới hoặc một GenZ ID mới.", true);

  submit.disabled = true;
  submit.textContent = "Đang cập nhật…";
  try {
    // Re-authenticate with the account's existing email before sensitive changes.
    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email: user.email, password: currentPassword
    });
    if (verifyError) throw new Error("Mật khẩu hiện tại không chính xác.");

    if (newPassword) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
    }

    if (user.role === "founder" && newId && newId !== user.genz_id) {
      const { data } = await supabase.auth.getSession();
      const response = await fetch("/api/account/security", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: "Bearer " + data.session.access_token },
        body: JSON.stringify({ action: "change-genz-id", genzId: newId })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Không đổi được GenZ ID.");
    }

    showMessage("Đã cập nhật thông tin bảo mật. Email khôi phục của tài khoản vẫn được giữ nguyên.");
    form.reset();
    if (user.role === "founder") {
      const { data } = await supabase.from("profiles").select("genz_id").eq("id", user.id).single();
      idInput.value = data?.genz_id || newId;
    }
    window.setTimeout(() => window.location.reload(), 1200);
  } catch (error) {
    showMessage(error.message || "Cập nhật chưa thành công.", true);
  } finally {
    submit.disabled = false;
    submit.textContent = "Lưu thay đổi";
  }
});
