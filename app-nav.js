/* 管理アプリ（ホーム画面から開いたとき）で、ほかの管理ページから「管理」に戻るボタン */
(function () {
  var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone;
  var flag = false; try { flag = sessionStorage.getItem("srAdminApp") === "1"; } catch (e) {}
  if (!standalone || !flag) return;
  var a = document.createElement("a");
  a.href = "https://sereness25-cyber.github.io/Cafe-Bar-Sereness/admin.html";
  a.textContent = "← 管理";
  a.setAttribute("aria-label", "管理のトップに戻る");
  a.style.cssText = "position:fixed;left:10px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:99999;background:rgba(62,74,92,.92);color:#fff;text-decoration:none;font:bold 13px/1 -apple-system,sans-serif;padding:10px 14px;border-radius:999px;box-shadow:0 4px 12px rgba(0,0,0,.25)";
  (document.body ? Promise.resolve() : new Promise(function (r) { document.addEventListener("DOMContentLoaded", r); })).then(function () { document.body.appendChild(a); });
})();
