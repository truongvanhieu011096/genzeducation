import { supabase } from "../core/supabase-client.js";

const form = document.getElementById("welcome-settings-form");
if (form) {
  const enabled = document.getElementById("welcome-enabled");
  const title = document.getElementById("welcome-title-input");
  const message = document.getElementById("welcome-message-input");
  const imageUrl = document.getElementById("welcome-image-url");
  const preview = document.getElementById("welcome-image-preview");
  const previewImg = document.getElementById("welcome-image-preview-img");
  const status = document.getElementById("welcome-settings-status");
  const save = document.getElementById("welcome-save");
  let loaded = false;

  function driveImageUrl(value) {
    const raw = String(value || "").trim();
    const match = raw.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([a-zA-Z0-9_-]+)/);
    return match ? "https://drive.google.com/uc?export=view&id=" + match[1] : raw;
  }
  function setPreview(value) {
    const url = driveImageUrl(value);
    preview.hidden = !url;
    if (url) {
      previewImg.src = url;
      previewImg.onerror = () => { preview.hidden = true; };
    } else previewImg.removeAttribute("src");
  }
  imageUrl.addEventListener("input", () => setPreview(imageUrl.value));

  async function api(method, body) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) throw new Error("Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.");
    const response = await fetch("/api/welcome-settings", {
      method,
      headers: { "content-type": "application/json", authorization: "Bearer " + token },
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Yêu cầu chưa thành công.");
    return result;
  }

  async function load() {
    status.textContent = "Đang tải cấu hình…";
    try {
      const config = await api("GET");
      enabled.checked = config.enabled;
      title.value = config.title || "";
      message.value = config.message || "";
      imageUrl.value = config.image_url || "";
      setPreview(imageUrl.value);
      status.textContent = "Đã tải cấu hình pop-up.";
      loaded = true;
    } catch (error) {
      status.textContent = error.message;
    }
  }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    save.disabled = true;
    save.textContent = "Đang lưu…";
    status.textContent = "";
    try {
      await api("PUT", {
        enabled: enabled.checked,
        title: title.value,
        message: message.value,
        image_url: imageUrl.value
      });
      status.textContent = "Đã lưu cấu hình. Pop-up sẽ hiển thị theo thiết lập mới ở lượt truy cập tiếp theo.";
    } catch (error) {
      status.textContent = error.message;
    } finally {
      save.disabled = false;
      save.textContent = "Lưu cấu hình pop-up";
    }
  });

  function applyPermissions(state = {}) {
    const role = String(state.user?.role || "").toLowerCase();
    const allowed = state.authenticated && ["admin", "founder"].includes(role);
    form.hidden = !allowed;
    if (allowed && !loaded) load();
  }
  window.addEventListener("genz:auth-state", event => applyPermissions(event.detail || {}));
  applyPermissions(window.GENZ_AUTH_STATE || {});
}
