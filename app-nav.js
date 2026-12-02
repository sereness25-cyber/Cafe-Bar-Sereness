/* ホーム画面のアプリで開いたとき：左下に「← 管理」（管理のアプリから来たとき）と「↻ 最新にする」を出す */
(function () {
  var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone;
  if (!standalone) return;
  var flag = false; try { flag = sessionStorage.getItem("srAdminApp") === "1"; } catch (e) {}
  var isAdmin = /\/admin\.html$/.test(location.pathname);
  var css = "background:rgba(62,74,92,.92);color:#fff;text-decoration:none;border:0;font:bold 13px/1 -apple-system,sans-serif;padding:10px 14px;border-radius:999px;box-shadow:0 4px 12px rgba(0,0,0,.25);cursor:pointer";
  var box = document.createElement("div");
  box.style.cssText = "position:fixed;left:10px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:99999;display:flex;gap:6px";
  if (flag && !isAdmin) {
    var a = document.createElement("a");
    a.href = "https://sereness25-cyber.github.io/Cafe-Bar-Sereness/admin.html";
    a.textContent = "← 管理"; a.setAttribute("aria-label", "管理のトップに戻る"); a.style.cssText = css;
    box.appendChild(a);
  }
  var r = document.createElement("button");
  r.type = "button"; r.textContent = "↻"; r.setAttribute("aria-label", "最新の内容にする"); r.style.cssText = css + ";padding:10px 13px";
  r.onclick = function () {
    var u = new URL(location.href); u.searchParams.set("r", Date.now().toString(36));
    location.replace(u.toString());
  };
  box.appendChild(r);
  (document.body ? Promise.resolve() : new Promise(function (res) { document.addEventListener("DOMContentLoaded", res); })).then(function () { document.body.appendChild(box); });
})();
