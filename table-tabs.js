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
  // ?embed=1：タブの1つとして、1つの画面の中に読みこまれたページ（上の店名・タブは出さない）
  var EMBED = /[?&]embed=1/.test(q) && window.parent !== window;
  if (EMBED) document.documentElement.classList.add("tt-embed");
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
    // となりのタブへ、すべるように切りかえる（対応しているブラウザは、ページ全体を画面ごとスライド。上の店名とタブの列は動かさない）
    "@view-transition{navigation:auto}" +
    ".tt-page{view-transition-name:tt-page}" +
    "::view-transition-old(root){display:none}::view-transition-new(root){animation:none}::view-transition-group(tt-page){animation:none;overflow:hidden}" +
    "::view-transition-old(tt-page){animation:.3s cubic-bezier(.2,.8,.2,1) both ttOutL}::view-transition-new(tt-page){animation:.3s cubic-bezier(.2,.8,.2,1) both ttInR}" +
    "html.tt-back::view-transition-old(tt-page){animation-name:ttOutR}html.tt-back::view-transition-new(tt-page){animation-name:ttInL}" +
    "@keyframes ttOutL{to{transform:translateX(-35%);opacity:0}}@keyframes ttOutR{to{transform:translateX(35%);opacity:0}}" +
    "@keyframes ttInR{from{transform:translateX(35%);opacity:0}}@keyframes ttInL{from{transform:translateX(-35%);opacity:0}}" +
    // 対応していないブラウザ：中身だけを、出るときと入るときに短くスライド
    "html.tt-out-next .tt-body{transition:transform .16s ease-in,opacity .16s ease-in;transform:translateX(-22%);opacity:0}" +
    "html.tt-out-prev .tt-body{transition:transform .16s ease-in,opacity .16s ease-in;transform:translateX(22%);opacity:0}" +
    "html.tt-in-next .tt-body{animation:ttInR .26s cubic-bezier(.2,.8,.2,1) both}html.tt-in-prev .tt-body{animation:ttInL .26s cubic-bezier(.2,.8,.2,1) both}" +
    // 1つの画面：店名とタブは上に固定、下の中身を横に並べてスライドで切りかえる（ページを読みこみ直さない）
    ".tt-view{overflow:hidden;position:relative;transition:height .32s ease}" +
    ".tt-track{display:flex;align-items:flex-start;transition:transform .32s cubic-bezier(.2,.8,.2,1);will-change:transform}" +
    ".tt-slot{flex:0 0 100%;width:100%;min-width:0}" +
    ".tt-slot iframe{display:block;width:100%;height:70vh;border:0;background:#fff}" +
    "html.tt-embed body{min-height:0!important}html.tt-embed .tt-head,html.tt-embed .tt-nav{display:none!important}html.tt-embed .tt-pickfull{height:var(--ph,560px)}" +
    // アプリにする（ホーム画面に追加）
    ".tt-head{position:relative}.tt-app{position:absolute;right:8px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;align-items:center;gap:1px;background:rgba(255,247,238,.12);border:1px solid rgba(224,201,154,.55);color:#F3DDB0;border-radius:10px;padding:4px 6px;font:700 9.5px/1.1 'Hiragino Sans','Noto Sans JP',sans-serif;cursor:pointer}.tt-app i{font-style:normal;font-size:15px;line-height:1}" +
    ".tt-sheet{position:fixed;inset:0;z-index:120;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center}" +
    ".tt-sheet>div{background:#FFF9F1;color:#3E2A20;width:100%;max-width:520px;border-radius:18px 18px 0 0;padding:20px 18px calc(22px + env(safe-area-inset-bottom));font:14px/1.75 'Hiragino Sans','Noto Sans JP',sans-serif;box-sizing:border-box}" +
    ".tt-sheet h3{margin:0 0 4px;font-size:17px;display:flex;align-items:center;gap:10px}.tt-sheet h3 img{width:44px;height:44px;border-radius:10px}" +
    ".tt-sheet ol{margin:10px 0 6px;padding-left:1.4em}.tt-sheet li{margin:4px 0}.tt-sheet b{color:#A0652B}.tt-sheet p{margin:6px 0;color:#7a604c;font-size:12.5px}" +
    ".tt-sheet button{display:block;width:100%;margin-top:12px;border:0;border-radius:12px;padding:13px;font:700 15px 'Hiragino Sans','Noto Sans JP',sans-serif;background:#3E2A20;color:#FFF7EE}.tt-sheet button.sub{background:#efe6da;color:#3E2A20}" +
    ".tt-foot{text-align:center;font-size:12px;color:#8A6A55;padding:18px 16px 0;font-family:'Hiragino Sans','Noto Sans JP',sans-serif;line-height:1.8}.tt-foot a{color:#A0652B}";
  (document.head || document.documentElement).appendChild(st);
  var VT = "PageRevealEvent" in window;   // ページをまたぐスライド（View Transitions）に対応しているか
  var inDir = ""; try { inDir = sessionStorage.getItem("ttDir") || ""; sessionStorage.removeItem("ttDir"); } catch (e) {}
  if (inDir === "prev") document.documentElement.classList.add("tt-back");
  addEventListener("pagereveal", function (e) { if (!inDir && e.viewTransition) e.viewTransition.skipTransition(); });
  // dir: "next"（右のタブへ）/ "prev"（左のタブへ）
  function go(href, dir) {
    try { sessionStorage.setItem("ttDir", dir); } catch (e) {}
    if (VT) { location.assign(href); return; }
    document.documentElement.classList.add(dir === "next" ? "tt-out-next" : "tt-out-prev");
    setTimeout(function () { location.assign(href); }, 140);
  }
  function build() {
    var head = document.createElement("header"); head.className = "tt-head";
    head.innerHTML = "<b>Café &amp; Bar Sereness</b><small>" + (web ? "メニュー" : "店内メニュー") + "</small>";
    var nav = document.createElement("nav"); nav.className = "tt-nav";
    nav.innerHTML = TABS.map(function (t) { return '<a href="' + t[2] + '" class="' + (t[0] === "pick" ? "pk " : "") + (t[0] === cur ? "on" : "") + '">' + t[1] + "</a>"; }).join("");
    var pkTab = nav.querySelector("a.pk");
    document.body.insertBefore(nav, document.body.firstChild);
    document.body.insertBefore(head, nav);
    if (!EMBED) appButton(head);
    var foot = document.createElement("p"); foot.className = "tt-foot";
    foot.innerHTML = web ? '<a href="reserve.html">WEB予約はこちら</a>　｜　<a href="menu.html">料金システム</a><br><a href="index.html">ホームページを見る</a>' : 'ご注文は、スタッフにお声がけください。<br><a href="index.html">ホームページを見る</a>';
    document.body.appendChild(foot);
    // タブの下の中身を1つにまとめる（切りかえのとき、ここだけをスライドさせる）
    var page = document.createElement("div"); page.className = "tt-page tt-body";
    [].slice.call(document.body.childNodes).forEach(function (el) { if (el !== head && el !== nav && el.tagName !== "SCRIPT") page.appendChild(el); });
    document.body.insertBefore(page, nav.nextSibling);
    if (!VT && inDir) { document.documentElement.classList.add(inDir === "prev" ? "tt-in-prev" : "tt-in-next"); setTimeout(function () { document.documentElement.classList.remove("tt-in-prev", "tt-in-next"); }, 400); }
    nav.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a"); if (!a || a.classList.contains("on") || e.metaKey || e.ctrlKey) return;
      var list = [].slice.call(nav.querySelectorAll("a")), i = list.indexOf(a), c = list.indexOf(nav.querySelector("a.on"));
      e.preventDefault(); go(a.href, i < c ? "prev" : "next");
    });
    var on = nav.querySelector(".on"); if (on) nav.scrollLeft = on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2;
    var full = null;
    if (cur === "pick") { full = document.createElement("section"); full.className = "tt-pickfull"; page.insertBefore(full, page.firstChild); }
    function fit() {
      if (full) full.style.setProperty("--top", (head.offsetHeight + nav.offsetHeight) + "px");
    }
    var lastImages, currentSrc;
    function apply(p, first) {
      pkTab.style.display = p.length ? "" : "none";
      if (!full) return;
      if (!p.length) { if (!first) location.replace("menu_drink.html?t=1" + wq + (EMBED ? "&embed=1" : "")); return; }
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
      fit();
    }
    apply(cachedPick(), true);
    addEventListener("resize", fit);
    if (!EMBED) shell(head, nav, page); else embedded();
    (window.srMenuHooks = window.srMenuHooks || []).push(function (data) {
      var p = pickOf(data);
      try { if (p.length) localStorage.setItem(PK, JSON.stringify(p)); else localStorage.removeItem(PK); } catch (e) {}
      apply(p);
    });
  }
  // アプリにする：ホーム画面に追加すると、URLの欄やブラウザのボタンのない、アプリの画面で開ける
  var installEv = null;
  addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); installEv = e; });
  function standalone() { return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; }
  function appButton(head) {
    if (standalone()) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "tt-app"; b.innerHTML = "<i>📲</i>アプリ"; b.setAttribute("aria-label", "アプリにする（ホーム画面に追加）");
    b.onclick = appSheet; head.appendChild(b);
  }
  function appSheet() {
    var ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    var inApp = /Line\/|Instagram|FBAN|FBAV|FB_IAB|Twitter|MicroMessenger/i.test(ua);
    var steps;
    if (installEv) steps = "<p>下のボタンを押して「インストール（追加）」を選ぶと、ホーム画面にアイコンができます。</p>";
    else if (ios && inApp) steps = "<ol><li>まず画面の下の <b>コンパスのボタン</b>（または右上の「…」→「ブラウザで開く」）で、<b>Safariで開きます</b></li><li>Safariで、<b>共有ボタン</b>（四角に↑）を押します（見つからないときは「…」の中）</li><li><b>「ホーム画面に追加」</b>→<b>「追加」</b>を押します</li></ol>";
    else if (ios) steps = "<ol><li>画面の下の <b>共有ボタン</b>（四角に↑）を押します（見つからないときは「…」の中）</li><li><b>「ホーム画面に追加」</b>を押します</li><li>右上の <b>「追加」</b>を押します</li></ol>";
    else if (inApp) steps = "<ol><li>右上のメニュー（⋮ や …）から <b>「ブラウザで開く」</b>を選びます</li><li>Chromeのメニュー（⋮）→ <b>「ホーム画面に追加」</b>を押します</li></ol>";
    else steps = "<ol><li>ブラウザのメニュー（⋮）を押します</li><li><b>「ホーム画面に追加」</b>（または「アプリをインストール」）を押します</li></ol>";
    var sh = document.createElement("div"); sh.className = "tt-sheet";
    sh.innerHTML = '<div role="dialog" aria-label="アプリにする"><h3><img src="img/app-menu-180.png" alt="">セレネスのメニューをアプリに</h3>' +
      "<p>ホーム画面に追加すると、アイコンからすぐ開けて、URLの欄のない全画面のメニューになります。</p>" + steps +
      (installEv ? '<button type="button" class="go">ホーム画面に追加する</button>' : "") + '<button type="button" class="sub">閉じる</button></div>';
    sh.onclick = function (e) { if (e.target === sh || e.target.classList.contains("sub")) sh.remove(); };
    var go = sh.querySelector(".go");
    if (go) go.onclick = function () { installEv.prompt(); installEv.userChoice.then(function () { installEv = null; sh.remove(); }); };
    document.body.appendChild(sh);
  }
  // 1つの画面にする：今のページの中身を1枚目に置き、ほかのタブは横に並べて（必要になったら）中に読みこむ
  var shellGo = null;
  function shell(head, nav, page) {
    var links = [].slice.call(nav.querySelectorAll("a")), idx = links.indexOf(nav.querySelector("a.on"));
    if (idx < 0) return;
    document.documentElement.classList.add("tt-shell");
    // ページはふつうに縦スクロール（スマホのURLの欄がいつもどおりに動くように）。中身だけ横に並べて、見えている1枚の高さに合わせる
    var view = document.createElement("div"); view.className = "tt-view";
    var track = document.createElement("div"); track.className = "tt-track"; view.appendChild(track);
    var hs = [];
    var slots = links.map(function (a, i) {
      var sl = document.createElement("div"); sl.className = "tt-slot";
      if (i === idx) sl.appendChild(page);
      track.appendChild(sl); return sl;
    });
    var idx0 = idx;
    document.body.insertBefore(view, nav.nextSibling);
    function frameOf(i) { return slots[i] && slots[i].querySelector("iframe"); }
    function ph() { return Math.max(300, innerHeight - nav.offsetHeight - 4); }
    function load(i) {
      var sl = slots[i]; if (!sl || i === idx0 || sl.firstChild) return;
      var f = document.createElement("iframe"); f.title = links[i].textContent; f.setAttribute("scrolling", "no");
      f.src = links[i].getAttribute("href") + "&embed=1";
      f.onload = function () { try { f.contentWindow.postMessage({ tt: "ph", h: ph() }, location.origin); } catch (e) {} };
      sl.appendChild(f);
    }
    function hOf(i) { return i === idx0 ? page.offsetHeight : (hs[i] || (frameOf(i) ? frameOf(i).offsetHeight : 0)); }
    function fitH() { view.style.height = hOf(idx) + "px"; }
    function vis(i) { return links[i] && links[i].style.display !== "none"; }
    function place(anim) {
      track.style.transition = anim ? "" : "none";
      track.style.transform = "translateX(" + (-idx * 100) + "%)";
      if (!anim) { void track.offsetWidth; track.style.transition = ""; }
    }
    function goTo(i) {
      if (i === idx || !vis(i)) return;
      load(i);
      var from = idx; idx = i; cur = TABS[i][0];
      links.forEach(function (a, k) { a.classList.toggle("on", k === i); });
      var on = links[i]; nav.scrollTo({ left: on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2, behavior: "smooth" });
      // 下までスクロールしていたら、新しいタブは上（タブの列のすぐ下）から見せる
      if (scrollY > head.offsetHeight) scrollTo(0, head.offsetHeight);
      view.style.height = Math.max(hOf(from), hOf(i)) + "px";
      place(true);
      setTimeout(fitH, 340);
      try { history.replaceState(null, "", links[i].getAttribute("href")); sessionStorage.setItem("tableTab", cur); } catch (e) {}
      setTimeout(near, 400);
    }
    function step(dir) { for (var k = idx + dir; k >= 0 && k < links.length; k += dir) if (vis(k)) return goTo(k), true; return false; }
    function near() { for (var d = -1; d <= 1; d += 2) for (var k = idx + d; k >= 0 && k < links.length; k += d) if (vis(k)) { load(k); break; } }
    place(false); fitH();
    if (window.ResizeObserver) new ResizeObserver(function () { if (idx === idx0) fitH(); }).observe(page);
    setTimeout(near, 600);
    nav.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a"); if (!a) return;
      e.preventDefault(); e.stopImmediatePropagation(); goTo(links.indexOf(a));
    }, true);
    addEventListener("message", function (e) {
      if (e.origin !== location.origin || !e.data) return;
      if (e.data.tt === "swipe") step(e.data.dir);
      if (e.data.tt === "zoom" && /^https?:/.test(e.data.src)) {
        var z = document.createElement("div"); z.className = "tt-zoom"; var im = document.createElement("img"); im.src = e.data.src; im.alt = "";
        z.appendChild(im); z.onclick = function () { z.remove(); }; document.body.appendChild(z);
      }
      if (e.data.tt === "h") {
        slots.forEach(function (sl, i) { var f = frameOf(i); if (f && f.contentWindow === e.source) { hs[i] = e.data.h; f.style.height = e.data.h + "px"; if (i === idx) fitH(); } });
      }
    });
    addEventListener("resize", function () { place(false); fitH(); slots.forEach(function (sl, i) { var f = frameOf(i); if (f) try { f.contentWindow.postMessage({ tt: "ph", h: ph() }, location.origin); } catch (e) {} }); });
    shellGo = step;
  }
  // 中に読みこまれたタブ：自分の高さを外の画面に知らせる（外の画面がその高さで表示する）
  function embedded() {
    function send() {
      var pg = document.querySelector(".tt-page"); if (!pg) return;
      var h = Math.ceil(pg.getBoundingClientRect().bottom + scrollY + 30);
      try { parent.postMessage({ tt: "h", h: h }, location.origin); } catch (e) {}
    }
    addEventListener("message", function (e) {
      if (e.origin !== location.origin || !e.data || e.data.tt !== "ph") return;
      document.documentElement.style.setProperty("--ph", e.data.h + "px"); send();
    });
    if (window.ResizeObserver) new ResizeObserver(send).observe(document.querySelector(".tt-page"));
    addEventListener("load", send); setTimeout(send, 300);
    // 画像を押して大きくするときは、外の画面いっぱいに出す（中だと画面の外に出てしまうことがある）
    document.addEventListener("click", function (e) {
      var im = e.target.closest && e.target.closest("img.pimg, .tt-pickfull img"); if (!im) return;
      e.preventDefault(); e.stopImmediatePropagation();
      try { parent.postMessage({ tt: "zoom", src: im.src }, location.origin); } catch (er) {}
    }, true);
  }
  // 左右にスワイプしても、となりのタブに切りかえられるようにする
  function swipe() {
    var start = null, going = false;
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
    function neighbor(dir) { var list = tabs(), i = list.indexOf(document.querySelector(".tt-nav a.on")); return i < 0 ? null : list[i + dir] || null; }
    // となりのページを先に読みこんでおく（切りかえが速くなる）
    function prefetch() {
      [neighbor(-1), neighbor(1)].forEach(function (a) {
        if (!a || document.querySelector('link[rel=prefetch][href="' + a.getAttribute("href") + '"]')) return;
        var l = document.createElement("link"); l.rel = "prefetch"; l.href = a.getAttribute("href"); document.head.appendChild(l);
      });
    }
    if (!EMBED && !document.documentElement.classList.contains("tt-shell")) setTimeout(prefetch, 800);
    // 全タブで、指を置いた位置と離した位置だけから方向を判定する。
    document.addEventListener("touchstart", function (e) {
      start = null;
      if (going || e.touches.length !== 1 || document.querySelector(".tt-zoom") || blocked(e.target)) return;
      start = e.touches[0];
    }, { passive: true });
    document.addEventListener("touchcancel", function () { start = null; }, { passive: true });
    document.addEventListener("touchend", function (e) {
      if (!start || going) return;
      var end = e.changedTouches[0];
      var dx = end.clientX - start.clientX, dy = end.clientY - start.clientY;
      start = null;
      if (Math.abs(dx) < 64 || Math.abs(dx) <= Math.abs(dy) * 1.5) return;
      var dir = dx < 0 ? 1 : -1;
      // 1つの画面のときは、スライドで切りかえる（中に読みこまれたタブは、外の画面に知らせる）
      if (EMBED || shellGo) {
        if (cur === "pick" && dx > 0 && document.querySelector(".tt-pager button") && !document.querySelector(".tt-pager button").disabled) { document.querySelector(".tt-pager button").click(); return; }
        if (EMBED) { try { parent.postMessage({ tt: "swipe", dir: dir }, location.origin); } catch (er) {} }
        else shellGo(dir);
        return;
      }
      var next = neighbor(dir);
      if (next) {
        going = true;
        go(next.href, dx < 0 ? "next" : "prev");
      } else if (cur === "pick" && dx > 0) {
        var prev = document.querySelector(".tt-pager button");
        if (prev) prev.click();
      }
    }, { passive: true });
    addEventListener("pageshow", function () { start = null; going = false; document.documentElement.classList.remove("tt-out-next", "tt-out-prev"); });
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
