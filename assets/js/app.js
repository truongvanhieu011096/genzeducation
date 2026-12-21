/* Shared bootstrap. Authentication and authorization must come from a verified backend session. */
(() => {"use strict";
document.querySelectorAll(".current-year").forEach(el => el.textContent = new Date().getFullYear());
const toggle=document.querySelector(".nav-toggle"), nav=document.querySelector("#primary-navigation");
if(toggle&&nav) toggle.addEventListener("click",()=>{const open=nav.classList.toggle("is-open");toggle.setAttribute("aria-expanded",String(open));});
window.dispatchEvent(new CustomEvent("genz:app-ready"));
})();