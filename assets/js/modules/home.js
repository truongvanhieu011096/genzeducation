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

  const memberName = document.getElementById("member-card-name");
  const memberId = document.getElementById("member-card-id");
  const memberRole = document.getElementById("member-card-role");
  const memberLevel = document.getElementById("member-card-level");
  const memberCard = document.getElementById("member-bank-card");
  const memberNote = document.getElementById("member-card-note");
  const welcomeDialog = document.getElementById("welcome-popup");
  const welcomeClose = document.getElementById("welcome-popup-close");

  function applyMemberCard(state = {}) {
    const user = state.user || {};
    const signedIn = Boolean(state.authenticated && user.id);
    const role = normalizeRole(user.role);
    const tier = ({
      founder: ["FOUNDER", "FOUNDER / BLACK", "tier-founder"],
      admin: ["PLATINUM", "ADMIN / PLATINUM", "tier-admin"],
      teacher: ["GOLD", "TEACHER / GOLD", "tier-teacher"],
      student: ["SILVER", "STUDENT / SILVER", "tier-student"],
      moderator: ["PLATINUM", "MODERATOR / PLATINUM", "tier-admin"],
      member: ["MEMBER", "STANDARD MEMBER", "tier-member"]
    })[role] || ["GUEST", "GUEST", "tier-guest"];
    const name = signedIn ? (user.full_name || user.genz_id || "Thành viên GenZ") : "Khách truy cập";
    if (memberName) memberName.textContent = name;
    if (memberId) memberId.textContent = signedIn ? (user.genz_id || "GENZ MEMBER") : "GUEST";
    if (memberRole) memberRole.textContent = tier[1];
    if (memberLevel) memberLevel.textContent = tier[0];
    if (memberCard) memberCard.className = "member-bank-card " + tier[2];
    if (memberNote) memberNote.textContent = signedIn ? "Thẻ định danh điện tử của thành viên GenZ Education." : "Đăng nhập để kích hoạt thẻ thành viên và hiển thị cấp bậc tài khoản.";
  }
  window.addEventListener("genz:auth-state", event => applyMemberCard(event.detail || {}));
  applyMemberCard(window.GENZ_AUTH_STATE || {});

  function driveImageUrl(value) {
    const raw = String(value || "").trim();
    const match = raw.match(/drive\\.google\\.com\\/(?:file\\/d\\/|open\\?id=|uc\\?id=)([a-zA-Z0-9_-]+)/);
    return match ? "https://drive.google.com/uc?export=view&id=" + match[1] : raw;
  }
  async function loadWelcomePopup() {
    if (!welcomeDialog || sessionStorage.getItem("genz-welcome-seen")) return;
    try {
      const response = await fetch("/api/welcome-settings", { cache: "no-store" });
      if (!response.ok) return;
      const config = await response.json();
      if (!config.enabled) return;
      const title = document.getElementById("welcome-popup-title");
      const message = document.getElementById("welcome-popup-message");
      const image = document.getElementById("welcome-popup-image");
      if (title) title.textContent = config.title || "Chào mừng bạn!";
      if (message) message.textContent = config.message || "";
      if (image && config.image_url) { image.src = driveImageUrl(config.image_url); image.hidden = false; image.onerror = () => { image.hidden = true; }; }
      sessionStorage.setItem("genz-welcome-seen", "1");
      welcomeDialog.showModal?.();
    } catch (error) { console.warn("Không tải được thông điệp chào mừng:", error); }
  }
  if (welcomeClose && welcomeDialog) welcomeClose.addEventListener("click", () => welcomeDialog.close());
  if (welcomeDialog) welcomeDialog.addEventListener("click", event => { if (event.target === welcomeDialog) welcomeDialog.close(); });
  loadWelcomePopup();
  if (navToggle && nav) navToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open"); navToggle.setAttribute("aria-expanded", String(open));
  });

  // Adapter công khai để lõi xác thực gọi sau khi đã xác minh thông tin tài khoản.
  window.GenzHome = Object.freeze({ applyAuthState });
})();
