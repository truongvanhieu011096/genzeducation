/* Shared bootstrap: one Supabase client and one verified auth state for all pages. */
import { supabase, isSupabaseConfigured } from "./core/supabase-client.js";
import { initializeAuth, signOut } from "./modules/auth.js";

(() => {
  "use strict";
  window.genzSupabase = supabase;
  window.genzSupabaseConfigured = isSupabaseConfigured;

  document.querySelectorAll(".current-year, #current-year").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  // Prefetch internal tool pages when a visitor points to or focuses a navigation link.
  // This keeps normal document navigation and authentication intact while warming the cache.
  const prefetchedPages = new Set();
  const prefetchPage = (link) => {
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
    let url;
    try { url = new URL(link.href, window.location.href); } catch { return; }
    if (url.origin !== window.location.origin || !/\\.html?$/i.test(url.pathname)) return;
    if (url.pathname === window.location.pathname || prefetchedPages.has(url.href)) return;
    prefetchedPages.add(url.href);
    const hint = document.createElement("link");
    hint.rel = "prefetch";
    hint.href = url.href;
    document.head.appendChild(hint);
  };
  document.addEventListener("pointerover", (event) => {
    const link = event.target.closest?.(".primary-navigation a[href]");
    if (link) prefetchPage(link);
  }, { passive: true });
  document.addEventListener("focusin", (event) => {
    const link = event.target.closest?.(".primary-navigation a[href]");
    if (link) prefetchPage(link);
  });

  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#primary-navigation");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  const logoutButton = document.getElementById("logout-button");
  if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
      logoutButton.disabled = true;
      try {
        await signOut();
        window.location.href = "index.html";
      } catch (error) {
        console.error(error);
        logoutButton.disabled = false;
        alert("Đăng xuất chưa thành công. Vui lòng thử lại.");
      }
    });
  }

  window.dispatchEvent(new CustomEvent("genz:app-ready", {
    detail: { supabaseConfigured: isSupabaseConfigured }
  }));

  initializeAuth().then((state) => {
    const updateRoleLinks = (authState) => {
      const role = String(authState.user?.role || "").toLowerCase();
      const loggedIn = Boolean(authState.authenticated && authState.user);
      document.querySelectorAll(".login-link").forEach((el) => { el.hidden = loggedIn; });
      document.querySelectorAll("#account-button").forEach((el) => { el.hidden = !loggedIn; });
      document.querySelectorAll("#logout-button").forEach((el) => { el.hidden = !loggedIn; });
      const name = authState.user?.full_name || authState.user?.genz_id || "Tài khoản";
      document.querySelectorAll("#header-user-name").forEach((el) => { el.textContent = name; });
      document.querySelectorAll(".account-avatar").forEach((el) => { el.textContent = name.trim().charAt(0).toUpperCase() || "G"; });
      document.querySelectorAll("[data-admin-only]").forEach((el) => {
        el.hidden = !["admin", "founder"].includes(role);
      });
      // Founder workspace is a private tool: show its navigation item only to the Founder.
      document.querySelectorAll(".founder-only").forEach((el) => {
        el.hidden = !(loggedIn && role === "founder");
      });
    };
    updateRoleLinks(state);
    window.addEventListener("genz:auth-state", (event) => updateRoleLinks(event.detail || {}));

    const protectedArea = document.querySelector("[data-require-role]");
    if (!protectedArea) return;

    const allowedRoles = String(protectedArea.dataset.requireRole || "")
      .split(",").map((role) => role.trim().toLowerCase()).filter(Boolean);

    if (!state.authenticated) {
      window.location.replace("dang-nhap.html");
      return;
    }
    if (!allowedRoles.includes(String(state.user?.role || "").toLowerCase())) {
      window.location.replace("index.html");
    }
  });
})();
