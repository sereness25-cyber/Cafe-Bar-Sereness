/* 店内メニュー（テーブルのQR）：メニューのページの上にタブを出して、切りかえられるようにする
   ・?t=1 がついているときだけ動く（ホームページから開いたメニューは、今までどおり） */
(function () {
  // おすすめ（POPの画像）：あるときだけタブを出す。前に見た内容をこのスマホに覚えておき、すぐ出す
  var PK = "srPick";
  function active(p) { return p && p.src && (!p.until || Date.now() < Date.parse(p.until)); }
  function pickOf(data) {
    var rows = (data && data.menu) || [];
    return ["今日のおすすめ", "今日のおすすめ2", "今日のおすすめ3"].map(function (name) {
      var it = rows.filter(function (i) { return i.timeMode === "today" && i.name === name; }).pop();
      if (!it || !it.image) return null;
      var u = /until:(\S+)/.exec(it.description || "");
      return { src: String(it.image).replace(/sz=w\d+/, "sz=w1600"), until: u ? u[1] : "" };
    }).filter(active);
  }
  function cachedPick() {
    try { return [].concat(JSON.parse(localStorage.getItem(PK))).filter(active); }
    catch (e) { return []; }
  }
  window.srPickOf = pickOf; window.srCachedPick = cachedPick;
  var q = location.search;
  if (!/[?&]t=(1|price|pick)/.test(q)) return;
  var TABS = [["pick", "おすすめ", "table.html?t=pick"], ["drink", "Bar Plan", "menu_drink.html?t=1"], ["cafe", "Cafe Plan", "menu_cafe.html?t=1"], ["premium", "単品ドリンク", "menu_drink_premium.html?t=1"], ["food", "フード＆スイーツ", "menu_food.html?t=1"], ["price", "料金", "table.html?t=price"]];
  // ?w=1：SNSやホームページから開いたとき（店の外）。タブはそのまま、下の案内を予約向けにする
  var web = /[?&]w=1/.test(q), wq = web ? "&w=1" : "";
  if (web) TABS.forEach(function (t) { t[2] += wq; });
  var file = location.pathname.split("/").pop() || "table.html", cur = "price";
  TABS.forEach(function (t) { if (t[2].split("?")[0] === file && file !== "table.html") cur = t[0]; });
  if (file === "table.html" && /[?&]t=pick/.test(q)) cur = "pick";

  try { sessionStorage.setItem("tableTab", cur); } catch (e) {}
  document.documentElement.classList.add("tabbed");
  var st = document.createElement("style");
  // 横にずれないように：ページは縦のスクロールだけ（タブの列だけは横に動かせる）。拡大もしない
  try { var vp = document.querySelector('meta[name="viewport"]'); if (vp) vp.setAttribute("content", "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"); } catch (e) {}
  st.textContent = "html.tabbed{background:#fff!important;touch-action:pan-y;overscroll-behavior-x:none}" +
    "html.tabbed body{touch-action:pan-y;overscroll-behavior-x:none;max-width:100vw}" +
    "html.tabbed .tt-nav{touch-action:pan-x}" +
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
    ".tt-nav a.pk{border-color:#C9A468;color:#A0652B}.tt-nav a.pk.on{background:#A0652B;border-color:#A0652B;color:#fff}" +
    ".tt-pickfull{display:flex;flex-direction:column;box-sizing:border-box;height:max(240px,calc(100vh - var(--top,110px)));height:max(240px,calc(100svh - var(--top,110px)));padding:8px;gap:6px}" +
    ".tt-pages{display:flex;flex:1;min-height:0;overflow:hidden;touch-action:pan-y pinch-zoom}" +
    ".tt-pager{display:flex;justify-content:center;align-items:center;gap:16px;color:#70431d;font-size:14px}" +
    ".tt-pager button{background:#fff8ec;border:1px solid #c9a468;color:#70431d;border-radius:24px;padding:0 18px;height:44px;font-weight:bold}.tt-pager button:disabled{opacity:.4}" +
    ".tt-pickfull img{display:block;flex:0 0 100%;min-width:0;width:100%;height:100%;object-fit:contain;cursor:zoom-in}" +
    ".tt-pages img[hidden]{display:none}" +
    ".tt-zoom{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;padding:14px}" +
    ".tt-zoom img{max-width:100%;max-height:100%;border-radius:8px}" +
    ".tt-foot{text-align:center;font-size:12px;color:#8A6A55;padding:18px 16px 0;font-family:'Hiragino Sans','Noto Sans JP',sans-serif;line-height:1.8}.tt-foot a{color:#A0652B}";
  (document.head || document.documentElement).appendChild(st);
  function build() {
    var head = document.createElement("header"); head.className = "tt-head";
    head.innerHTML = "<b>Café &amp; Bar Sereness</b><small>" + (web ? "メニュー" : "店内メニュー") + "</small>";
    var nav = document.createElement("nav"); nav.className = "tt-nav";
    nav.innerHTML = TABS.map(function (t) { return '<a href="' + t[2] + '" class="' + (t[0] === "pick" ? "pk " : "") + (t[0] === cur ? "on" : "") + '">' + t[1] + "</a>"; }).join("");
    var pkTab = nav.querySelector("a.pk");
    document.body.insertBefore(nav, document.body.firstChild);
    document.body.insertBefore(head, nav);
    var foot = document.createElement("p"); foot.className = "tt-foot";
    foot.innerHTML = web ? '<a href="reserve.html">WEB予約はこちら</a>　｜　<a href="menu.html">料金システム</a><br><a href="index.html">ホームページを見る</a>' : 'ご注文は、スタッフにお声がけください。<br><a href="index.html">ホームページを見る</a>';
    document.body.appendChild(foot);
    var on = nav.querySelector(".on"); if (on) nav.scrollLeft = on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2;
    var full = null;
    if (cur === "pick") { full = document.createElement("section"); full.className = "tt-pickfull"; nav.parentNode.insertBefore(full, nav.nextSibling); }
    function fit() {
      if (full) full.style.setProperty("--top", (head.offsetHeight + nav.offsetHeight) + "px");
    }
    var lastImages, currentSrc;
    function apply(p, first) {
      pkTab.style.display = p.length ? "" : "none";
      if (!full) return;
      if (!p.length) { if (!first) location.replace("menu_drink.html?t=1" + wq); return; }
      var key = JSON.stringify(p.map(function (item) { return item.src; }));
      if (key === lastImages) return;
      lastImages = key;
      full.innerHTML = '<div class="tt-pages"></div>';
      var pages = full.firstChild;
      var index = Math.max(0, p.findIndex(function (item) { return item.src === currentSrc; }));
      currentSrc = p[index].src;
      p.forEach(function (item, i) {
        var img = document.createElement("img");
        img.alt = "今日のおすすめ " + (i + 1) + "枚目";
        img.hidden = i !== index;
        img.draggable = false;
        img.src = item.src;
        img.onclick = function () {
          var z = document.createElement("div");
          z.className = "tt-zoom";
          z.appendChild(img.cloneNode());
          z.onclick = function () { z.remove(); };
          document.body.appendChild(z);
        };
        pages.appendChild(img);
      });
      if (p.length > 1) {
        var bar = document.createElement("div");
        bar.className = "tt-pager";
        bar.innerHTML = '<button type="button">‹ 前へ</button><span aria-live="polite"></span><button type="button">次へ ›</button>';
        full.appendChild(bar);
        function show(i) {
          if (i < 0 || i >= p.length) return;
          pages.children[index].hidden = true;
          index = i;
          currentSrc = p[i].src;
          pages.children[i].hidden = false;
          bar.firstChild.disabled = i === 0;
          bar.lastChild.disabled = i === p.length - 1;
          bar.querySelector("span").textContent = (i + 1) + " / " + p.length;
        }
        bar.firstChild.onclick = function () { show(index - 1); };
        bar.lastChild.onclick = function () { show(index + 1); };
        show(index);
      }
      // 左は常に隣のタブへ。右は前の画像へ。短い動きや縦スクロールは無視する。
      var start;
      full.ontouchstart = function (e) { start = e.touches.length === 1 ? e.touches[0] : null; };
      full.ontouchcancel = function () { start = null; };
      full.ontouchend = function (e) {
        if (!start) return;
        var end = e.changedTouches[0];
        var dx = end.clientX - start.clientX, dy = end.clientY - start.clientY;
        start = null;
        if (Math.abs(dx) < 64 || Math.abs(dx) <= Math.abs(dy) * 1.5) return;
        if (dx < 0) {
          var next = pkTab.nextElementSibling;
          if (next) location.assign(next.href);
        } else if (bar) {
          bar.firstChild.click();
        }
      };
      fit();
    }
    apply(cachedPick(), true);
    addEventListener("resize", fit);
    (window.srMenuHooks = window.srMenuHooks || []).push(function (data) {
      var p = pickOf(data);
      try { if (p.length) localStorage.setItem(PK, JSON.stringify(p)); else localStorage.removeItem(PK); } catch (e) {}
      apply(p);
    });
  }
  // 左右にスワイプしても、となりのタブに切りかえられるようにする
  function swipe() {
    var sx = 0, sy = 0, st = 0, ok = false;
    function blocked(el) {
      for (; el && el !== document.body; el = el.parentElement) {
        if (el.classList && (el.classList.contains("tt-nav") || el.classList.contains("tt-zoom"))) return true;
        var cs = getComputedStyle(el);
        if (/(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 2) return true;
        if (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return true;
      }
      return false;
    }
    function tabs() {
      return [].slice.call(document.querySelectorAll(".tt-nav a")).filter(function (a) { return a.style.display !== "none"; });
    }
    // 指に合わせて中身が横に動き、はなすと となりのタブへすべって切りかわる
    var parts = [], lock = 0, dx = 0, lastX = 0, lastT = 0, vx = 0, going = false;
    function content() {
      return [].slice.call(document.body.children).filter(function (el) {
        if (/^(SCRIPT|STYLE|LINK)$/.test(el.tagName) || el.classList.contains("tt-head") || el.classList.contains("tt-nav") || el.classList.contains("tt-zoom")) return false;
        var p = getComputedStyle(el).position; return p !== "fixed";
      });
    }
    function setX(x, anim) {
      parts.forEach(function (el) {
        el.style.transition = anim ? "transform " + anim + "ms cubic-bezier(.2,.7,.3,1), opacity " + anim + "ms" : "none";
        el.style.transform = x ? "translate3d(" + x + "px,0,0)" : "";
        el.style.opacity = x ? String(Math.max(.35, 1 - Math.abs(x) / (innerWidth * 1.2))) : "";
      });
    }
    function neighbor(dir) { var list = tabs(), i = list.indexOf(document.querySelector(".tt-nav a.on")); return i < 0 ? null : list[i + dir] || null; }
    // となりのページを先に読みこんでおく（切りかえが速くなる）
    function prefetch() {
      [neighbor(-1), neighbor(1)].forEach(function (a) {
        if (!a || document.querySelector('link[rel=prefetch][href="' + a.getAttribute("href") + '"]')) return;
        var l = document.createElement("link"); l.rel = "prefetch"; l.href = a.getAttribute("href"); document.head.appendChild(l);
      });
    }
    setTimeout(prefetch, 800);
    document.addEventListener("touchstart", function (e) {
      if (going) return;
      ok = e.touches.length === 1 && !document.querySelector(".tt-zoom") && !e.target.closest(".tt-pickfull") && !blocked(e.target);
      if (!ok) return;
      sx = lastX = e.touches[0].clientX; sy = e.touches[0].clientY; st = lastT = Date.now(); lock = 0; dx = 0; vx = 0;
    }, { passive: true });
    document.addEventListener("touchmove", function (e) {
      if (!ok || going) return;
      var t = e.touches[0], mx = t.clientX - sx, my = t.clientY - sy;
      if (!lock) {
        if (Math.abs(mx) < 8 && Math.abs(my) < 8) return;
        lock = Math.abs(mx) > Math.abs(my) * 1.2 ? 1 : -1;   // 1：横に動かす　-1：たてのスクロール
        if (lock === 1) parts = content();
      }
      if (lock !== 1) return;
      var now = Date.now(); if (now > lastT) { vx = (t.clientX - lastX) / (now - lastT); lastX = t.clientX; lastT = now; }
      dx = mx;
      if (!neighbor(dx < 0 ? 1 : -1)) dx = mx * 0.25;   // はしのタブでは、少しだけ動いてもどる
      setX(dx);
    }, { passive: true });
    function end() {
      if (!ok) return; ok = false;
      if (lock !== 1) return;
      var dir = dx < 0 ? 1 : -1, next = neighbor(dir);
      var far = Math.abs(dx) > Math.min(90, innerWidth * 0.22), flick = Math.abs(vx) > 0.4 && Math.abs(dx) > 40 && (vx < 0) === (dx < 0);
      if (!next || !(far || flick)) { setX(0, 220); return; }
      going = true;
      try { sessionStorage.setItem("ttIn", dir > 0 ? "r" : "l"); } catch (err) {}
      [].forEach.call(document.querySelectorAll(".tt-nav a.on"), function (x) { x.classList.remove("on"); }); next.classList.add("on");
      setX(-dir * innerWidth, 200);
      setTimeout(function () { location.href = next.href; }, 150);
    }
    document.addEventListener("touchend", end, { passive: true });
    document.addEventListener("touchcancel", function () { if (ok && lock === 1) setX(0, 220); ok = false; }, { passive: true });
    // 新しいページ：入ってきた向きから、すっとすべりこむ
    try {
      var come = sessionStorage.getItem("ttIn"); sessionStorage.removeItem("ttIn");
      if (come && cur !== "pick") {
        parts = content(); setX(come === "r" ? innerWidth * 0.35 : -innerWidth * 0.35);
        requestAnimationFrame(function () { requestAnimationFrame(function () { setX(0, 260); }); });
      }
    } catch (e) {}
    // 戻るボタンで戻ったとき、すべらせた見た目を元にもどす
    var origOn = document.querySelector(".tt-nav a.on");
    addEventListener("pageshow", function () {
      going = false; parts = content(); setX(0);
      if (origOn) { [].forEach.call(document.querySelectorAll(".tt-nav a.on"), function (x) { x.classList.remove("on"); }); origOn.classList.add("on"); }
    });
    // はじめての人に、1回だけ教える
    try {
      if (!localStorage.getItem("srSwipeHint")) {
        localStorage.setItem("srSwipeHint", "1");
        var h = document.createElement("div");
        h.textContent = "← 左右にスワイプでも切りかえられます →";
        h.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:60;background:rgba(62,42,32,.92);color:#FFF7EE;padding:10px 16px;border-radius:999px;font:13px 'Hiragino Sans','Noto Sans JP',sans-serif;white-space:nowrap;transition:opacity .4s;pointer-events:none";
        document.body.appendChild(h);
        setTimeout(function () { h.style.opacity = "0"; }, 3200);
        setTimeout(function () { h.remove(); }, 3700);
      }
    } catch (e) {}
  }
  if (document.body) { build(); swipe(); } else document.addEventListener("DOMContentLoaded", function () { build(); swipe(); });
})();
