/* 店内メニュー（テーブルのQR）：メニューのページの上にタブを出して、切りかえられるようにする
   ・?t=1 がついているときだけ動く（ホームページから開いたメニューは、今までどおり） */
(function () {
  var q = location.search;
  if (!/[?&]t=(1|price)/.test(q)) return;
  var TABS = [["drink", "Bar Plan", "menu_drink.html?t=1"], ["cafe", "Cafe Plan", "menu_cafe.html?t=1"], ["premium", "単品ドリンク", "menu_drink_premium.html?t=1"], ["food", "フード＆スイーツ", "menu_food.html?t=1"], ["price", "料金", "table.html?t=price"]];
  var file = location.pathname.split("/").pop() || "table.html", cur = "price";
  TABS.forEach(function (t) { if (t[2].split("?")[0] === file && file !== "table.html") cur = t[0]; });
  try { sessionStorage.setItem("tableTab", cur); } catch (e) {}
  document.documentElement.classList.add("tabbed");
  var st = document.createElement("style");
  st.textContent = "html.tabbed{overflow-x:hidden!important}html.tabbed body{overflow-x:clip!important;max-width:100%}" +
    "html.tabbed body{background:#fff!important;padding:0 0 30px!important}" +
    "html.tabbed .back-link,html.tabbed .print-btn-container{display:none!important}" +
    "html.tabbed .menu-paper{margin:10px auto 0!important;box-shadow:none!important}" +
    ".tt-head{background:#3E2A20;color:#FFF7EE;text-align:center;padding:12px 16px 10px;font-family:'Hiragino Sans','Noto Sans JP',sans-serif}" +
    ".tt-head b{display:block;font-family:Georgia,serif;font-style:italic;font-weight:normal;font-size:19px;letter-spacing:.06em}" +
    ".tt-head small{display:block;font-size:11.5px;color:#E0C99A;margin-top:2px;letter-spacing:.1em}" +
    ".tt-nav{position:sticky;top:0;z-index:50;background:#fff;border-bottom:1px solid #E4DCCF;padding:9px 10px;display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;box-shadow:0 2px 8px rgba(0,0,0,.05);font-family:'Hiragino Sans','Noto Sans JP',sans-serif;overscroll-behavior-x:contain}" +
    ".tt-nav::-webkit-scrollbar{display:none}" +
    ".tt-nav a{flex:none;padding:9px 14px;border:1px solid #E4DCCF;border-radius:999px;background:#fff;font-size:13.5px;font-weight:700;color:#3E2A20;text-decoration:none;white-space:nowrap}" +
    ".tt-nav a.on{background:#3E2A20;color:#FFF7EE;border-color:#3E2A20}" +
    ".tt-foot{text-align:center;font-size:12px;color:#8A6A55;padding:18px 16px 0;font-family:'Hiragino Sans','Noto Sans JP',sans-serif;line-height:1.8}.tt-foot a{color:#A0652B}";
  (document.head || document.documentElement).appendChild(st);
  function build() {
    var head = document.createElement("header"); head.className = "tt-head";
    head.innerHTML = "<b>Café &amp; Bar Sereness</b><small>店内メニュー</small>";
    var nav = document.createElement("nav"); nav.className = "tt-nav";
    nav.innerHTML = TABS.map(function (t) { return '<a href="' + t[2] + '"' + (t[0] === cur ? ' class="on"' : "") + ">" + t[1] + "</a>"; }).join("");
    document.body.insertBefore(nav, document.body.firstChild);
    document.body.insertBefore(head, nav);
    var foot = document.createElement("p"); foot.className = "tt-foot";
    foot.innerHTML = 'ご注文は、スタッフにお声がけください。<br><a href="index.html">ホームページを見る</a>';
    document.body.appendChild(foot);
    var on = nav.querySelector(".on"); if (on) nav.scrollLeft = on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2;
  }
  if (document.body) build(); else document.addEventListener("DOMContentLoaded", build);
})();
