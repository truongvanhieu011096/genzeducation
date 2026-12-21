/**
 * Trang chủ GenZ Education.
 * Lõi xác thực phải phát sự kiện genz:auth-state sau khi xác minh phiên
 * và hồ sơ từ backend. Không đọc quyền từ localStorage/query string.
 * Việc ẩn/hiện thẻ chỉ là UI; trang đích/API vẫn phải tự kiểm tra quyền.
 */
(() => {
  "use strict";
  const card = document.getElementById("management-access");
  const badge = document.getElementById("management-access-role");
  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("primary-navigation");
  const year = document.getElementById("current-year");
  if (year) year.textContent = String(new Date().getFullYear());

  function normalizeRole(role) {
    const r = String(role || "").trim().toLowerCase();
    if (["founder", "founder_admin", "founder-admin"].includes(r)) return "founder";
    if (["admin", "administrator", "quản trị viên", "quan tri vien"].includes(r)) return "admin";
    return r;
  }
  function applyAuthState(state = {}) {
    const user = state.user || {};
    const role = normalizeRole(user.role || user.accountRole || user.system_role);
    const signedIn = state.authenticated === true || state.sessionActive === true;
    const canSeeCard = signedIn && (role === "admin" || role === "founder");
    if (card) card.hidden = !canSeeCard;
    if (badge && canSeeCard) badge.textContent = role === "founder" ? "FOUNDER" : "ADMIN";
    document.querySelectorAll(".founder-only").forEach((link) => { link.hidden = !(signedIn && role === "founder"); });
    const login = document.getElementById("login-link");
    const account = document.getElementById("account-button");
    const logout = document.getElementById("logout-button");
    if (login) login.hidden = signedIn;
    if (account) account.hidden = !signedIn;
    if (logout) logout.hidden = !signedIn;
    const name = user.full_name || user.fullName || user.name;
    if (name) {
      ["header-user-name", "member-card-name", "profile-full-name", "profile-name-value"].forEach((id) => {
        const el = document.getElementById(id); if (el) el.textContent = name;
      });
    }
  }
  window.addEventListener("genz:auth-state", (event) => applyAuthState(event.detail || {}));
  if (window.GENZ_AUTH_STATE && typeof window.GENZ_AUTH_STATE === "object") applyAuthState(window.GENZ_AUTH_STATE);

  const memberCard = document.getElementById("member-card");
  const dialog = document.getElementById("member-profile-dialog");
  const close = document.getElementById("profile-close");
  if (memberCard && dialog) memberCard.addEventListener("click", () => dialog.showModal?.());
  if (close && dialog) close.addEventListener("click", () => dialog.close());
  if (dialog) dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  if (navToggle && nav) navToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open"); navToggle.setAttribute("aria-expanded", String(open));
  });

  // Adapter công khai để lõi xác thực gọi sau khi đã xác minh thông tin tài khoản.
  window.GenzHome = Object.freeze({ applyAuthState });
})();
