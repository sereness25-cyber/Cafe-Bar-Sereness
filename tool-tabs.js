/* 管理ツールの上に出す切り替えタブ（同じ仲間のページを行き来する）
   使い方：<script src="tool-tabs.js?v=1" data-group="line"></script> を </body> の前に置く */
(function () {
  const GROUPS = {
    line: [
      ["line-richmenu.html#img", "メニュー画像"],
      ["line-richmenu.html#text", "文章・クーポン"],
      ["line-card.html", "友だちカード"],
      ["line-shopcard.html", "ショップカード"]
    ],
    print: [
      ["entrance-pop.html", "POP"],
      ["review-pop.html", "口コミPOP"],
      ["poster.html", "ポスター"]
    ],
    resv: [
      ["bill.html", "伝票"],
      ["reserve-note.html", "予約ノート"],
      ["estimate.html", "見積もり"]
    ]
  };
  const me = document.currentScript, list = GROUPS[me && me.dataset.group];
  if (!list) return;
  const css = document.createElement("style");
  css.textContent =
    ".tool-tabs{position:sticky;top:0;z-index:50;display:flex;gap:6px;overflow-x:auto;padding:8px 12px;background:#fff;border-bottom:1px solid #eadfcf;-webkit-overflow-scrolling:touch;scrollbar-width:none}" +
    ".tool-tabs::-webkit-scrollbar{display:none}" +
    ".tool-tabs a{flex:0 0 auto;font:bold 13px/1 'Hiragino Sans','Noto Sans JP',sans-serif;padding:8px 14px;border-radius:999px;border:1px solid #e3d5bf;color:#6b5a48;text-decoration:none;background:#fff;-webkit-tap-highlight-color:transparent}" +
    ".tool-tabs a.on{background:#A68B5B;border-color:#A68B5B;color:#fff}" +
    "@media print{.tool-tabs{display:none!important}}";
  document.head.appendChild(css);
  const nav = document.createElement("nav"); nav.className = "tool-tabs"; nav.setAttribute("aria-label", "切り替え");
  nav.innerHTML = list.map(([h, t]) => '<a href="' + h + '">' + t + "</a>").join("");
  const head = document.querySelector("body > header");
  if (head) head.after(nav); else document.body.prepend(nav);
  const page = location.pathname.split("/").pop() || "index.html";
  function mark() {
    const links = [...nav.querySelectorAll("a")];
    const exact = links.find(a => a.getAttribute("href") === page + location.hash);
    const same = links.find(a => a.getAttribute("href").split("#")[0] === page);
    links.forEach(a => a.classList.toggle("on", a === (exact || same)));
    const on = nav.querySelector(".on"); if (on) on.scrollIntoView({ block: "nearest", inline: "center" });
  }
  mark(); addEventListener("hashchange", mark);
})();
