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
  const literatureQuote = document.getElementById("literature-quote");
  const literatureSource = document.getElementById("literature-source");
  const literatureNext = document.getElementById("literature-next");
  const literatureQuotes = [
    { quote: "Thiện căn ở tại lòng ta,<br>Chữ tâm kia mới bằng ba chữ tài.", source: "Nguyễn Du · Truyện Kiều" },
    { quote: "Người buồn cảnh có vui đâu bao giờ.", source: "Nguyễn Du · Truyện Kiều" },
    { quote: "Việc nhân nghĩa cốt ở yên dân.", source: "Nguyễn Trãi · Bình Ngô đại cáo" },
    { quote: "Đem đại nghĩa để thắng hung tàn,<br>Lấy chí nhân để thay cường bạo.", source: "Nguyễn Trãi · Bình Ngô đại cáo" },
    { quote: "Nam quốc sơn hà Nam đế cư,<br>Tiệt nhiên định phận tại thiên thư.", source: "Tương truyền Lý Thường Kiệt · Nam quốc sơn hà" },
    { quote: "Đau đớn thay phận đàn bà,<br>Lời rằng bạc mệnh cũng là lời chung.", source: "Nguyễn Du · Truyện Kiều" },
    { quote: "Sống đã rồi hãy viết, hãy hòa mình vào cuộc sống vĩ đại của nhân dân.", source: "Nam Cao · Trích dẫn về quan niệm sáng tác" }
  ];
  let literatureIndex = 0;
  function showLiteratureQuote(next = false) {
    if (!literatureQuote || !literatureSource) return;
    if (next) literatureIndex = (literatureIndex + 1) % literatureQuotes.length;
    const item = literatureQuotes[literatureIndex];
    literatureQuote.innerHTML = item.quote;
    literatureSource.textContent = item.source;
  }
  if (literatureNext) literatureNext.addEventListener("click", () => showLiteratureQuote(true));
  showLiteratureQuote();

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

  const profilePanel = document.getElementById("member-profile-panel");
  const profileView = document.getElementById("member-profile-view");
  const profileForm = document.getElementById("member-profile-form");
  const profileEdit = document.getElementById("member-profile-edit");
  const profileCancel = document.getElementById("member-profile-cancel");
  const profileSave = document.getElementById("member-profile-save");
  const profileMessage = document.getElementById("member-profile-message");
  const profileStatus = document.getElementById("member-profile-status");
  let activeProfile = null;
  let activeUserId = null;

  const roleLabels = {
    founder: "Founder", admin: "Quản trị viên", moderator: "Kiểm duyệt viên",
    teacher: "Giáo viên", student: "Học sinh", member: "Thành viên"
  };
  function formatBirthday(value) {
    if (!value) return "Chưa cập nhật";
    const parts = String(value).split("-");
    if (parts.length !== 3) return "Chưa cập nhật";
    return parts[2] + "/" + parts[1] + "/" + parts[0];
  }
  function renderProfile(profile, user) {
    activeProfile = profile;
    activeUserId = user?.id || null;
    const signedIn = Boolean(activeUserId);
    const set = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value || "—"; };
    set("member-profile-name", profile?.full_name || user?.full_name || "—");
    set("member-profile-birthday", formatBirthday(profile?.birth_date));
    set("member-profile-phone", profile?.phone_number || "Chưa cập nhật");
    set("member-profile-role", roleLabels[normalizeRole(profile?.role || user?.role)] || "Thành viên");
    if (profileStatus) profileStatus.textContent = signedIn ? "THÀNH VIÊN" : "CHƯA ĐĂNG NHẬP";
    if (profileEdit) profileEdit.hidden = !signedIn;
    if (profileForm) profileForm.hidden = true;
    if (profileView) profileView.hidden = false;
    const hint = document.getElementById("member-profile-hint");
    if (hint) hint.hidden = signedIn;
    const greeting = document.getElementById("birthday-greeting");
    if (greeting) {
      const birthday = profile?.birth_date ? String(profile.birth_date).slice(5) : "";
      const today = new Date();
      const todayKey = String(today.getMonth()+1).padStart(2,"0")+"-"+String(today.getDate()).padStart(2,"0");
      greeting.hidden = !(signedIn && birthday && birthday === todayKey);
      if (!greeting.hidden) greeting.textContent = "🎉 Chúc mừng sinh nhật " + (profile?.full_name || user?.full_name || "bạn") + "! GenZ Education chúc bạn tuổi mới thật nhiều niềm vui, sức khỏe và thành công!";
    }
  }
  async function loadMemberProfile(state) {
    const user = state.user || {};
    if (!state.authenticated || !user.id) {
      renderProfile(null, null);
      setProfileSignedOut();
      return;
    }
    // Hiển thị ngay dữ liệu đã được lõi xác thực xác minh, không chờ API hồ sơ.
    // Nhờ vậy tên và chức vụ vẫn xuất hiện kể cả khi API bổ sung ngày sinh/điện thoại gặp lỗi.
    setProfileSignedInPreview(user);
    if (profileStatus) profileStatus.textContent = "ĐANG TẢI…";
    try {
      if (!window.genzSupabase?.auth) throw new Error("Chưa khởi tạo kết nối Supabase trên trang.");
      const { data, error: sessionError } = await window.genzSupabase.auth.getSession();
      if (sessionError) throw sessionError;
      const accessToken = data.session?.access_token;
      if (!accessToken) throw new Error("Không tìm thấy phiên truy cập hợp lệ. Thầy hãy đăng xuất rồi đăng nhập lại.");
      const response = await fetch("/api/member-profile", {
        headers: { authorization: "Bearer " + accessToken },
        cache: "no-store"
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Không tải được hồ sơ.");
      renderProfile(result.profile, user);
    } catch (error) {
      console.error("Không tải được hồ sơ thành viên:", error);
      if (profileStatus) profileStatus.textContent = "ĐÃ ĐĂNG NHẬP";
      const hint = document.getElementById("member-profile-hint");
      if (hint) { hint.hidden = false; hint.textContent = "Tên và chức vụ đã được xác minh. Chưa đồng bộ được ngày sinh/số điện thoại: " + (error.message || "Lỗi kết nối API."); }
    }
  }
  function setProfileSignedInPreview(user = {}) {
    const set = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value || "Chưa cập nhật"; };
    set("member-profile-name", user.full_name || user.fullName || user.genz_id || "Thành viên GenZ");
    set("member-profile-role", roleLabels[normalizeRole(user.role)] || "Thành viên");
    set("member-profile-birthday", "Chưa cập nhật");
    set("member-profile-phone", "Chưa cập nhật");
    if (profileStatus) profileStatus.textContent = "ĐÃ ĐĂNG NHẬP";
    if (profileEdit) profileEdit.hidden = true;
    if (profileView) profileView.hidden = false;
    const hint = document.getElementById("member-profile-hint");
    if (hint) { hint.hidden = false; hint.textContent = "Đang đồng bộ ngày sinh và số điện thoại…"; }
  }
  function setProfileSignedOut() {
    if (profileStatus) profileStatus.textContent = "CHƯA ĐĂNG NHẬP";
    if (profileEdit) profileEdit.hidden = true;
    const hint = document.getElementById("member-profile-hint");
    if (hint) { hint.hidden = false; hint.textContent = "Đăng nhập để xem và cập nhật hồ sơ cá nhân."; }
    const greeting = document.getElementById("birthday-greeting");
    if (greeting) greeting.hidden = true;
  }
  function openProfileEditor() {
    if (!activeProfile || !profileForm) return;
    document.getElementById("member-edit-name").value = activeProfile.full_name || "";
    document.getElementById("member-edit-birthday").value = activeProfile.birth_date || "";
    document.getElementById("member-edit-phone").value = activeProfile.phone_number || "";
    if (profileMessage) profileMessage.textContent = "";
    profileView.hidden = true;
    profileForm.hidden = false;
  }
  if (profileEdit) profileEdit.addEventListener("click", openProfileEditor);
  if (profileCancel) profileCancel.addEventListener("click", () => { profileForm.hidden = true; profileView.hidden = false; });
  if (profileForm) profileForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (!activeUserId) return;
    profileSave.disabled = true;
    profileSave.textContent = "Đang lưu…";
    if (profileMessage) profileMessage.textContent = "";
    try {
      const { data } = await window.genzSupabase.auth.getSession();
      const response = await fetch("/api/member-profile", {
        method: "PATCH",
        headers: { "content-type": "application/json", authorization: "Bearer " + data.session?.access_token },
        body: JSON.stringify({
          full_name: document.getElementById("member-edit-name").value,
          birth_date: document.getElementById("member-edit-birthday").value,
          phone_number: document.getElementById("member-edit-phone").value
        })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Không lưu được hồ sơ.");
      const state = window.GENZ_AUTH_STATE || {};
      renderProfile(result.profile, state.user || {});
      if (memberName) memberName.textContent = result.profile.full_name || "";
      const hint = document.getElementById("member-profile-hint");
      if (hint) { hint.hidden = false; hint.textContent = "Đã cập nhật thông tin cá nhân."; }
    } catch (error) {
      if (profileMessage) profileMessage.textContent = error.message;
    } finally {
      profileSave.disabled = false;
      profileSave.textContent = "Lưu thay đổi";
    }
  });
  // Đồng bộ hồ sơ theo trạng thái xác thực thật từ app.js.
  // Trước đây khu vực hồ sơ chưa đăng ký lắng nghe sự kiện này nên luôn giữ nhãn mặc định "CHƯA ĐĂNG NHẬP".
  window.addEventListener("genz:auth-state", event => {
    loadMemberProfile(event.detail || {});
  });
  if (window.GENZ_AUTH_STATE) {
    loadMemberProfile(window.GENZ_AUTH_STATE);
  }

  function driveImageUrl(value) {
    const raw = String(value || "").trim();
    const match = raw.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([a-zA-Z0-9_-]+)/);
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
