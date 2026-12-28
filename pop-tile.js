/* A3のPOPを、A4（横）2枚に分けて印刷する。上と下を貼り合わせると、ほぼA3の1枚になる
   ・プリンターの白いふちで切れないように、少し小さく（93%）して印刷する
   ・2枚目の上に「のりしろ」をつけるので、1枚目を点線で切って重ねて貼る */
(function () {
  const S = 0.928;            // 縮める割合（A3 297×420mm → 約276×390mm）
  const WIN_H = 200;          // 1枚に印刷する高さ（mm）
  const OVER = 10;            // のりしろ（mm）
  const css = `
  @page a4tile { size: A4 landscape; margin: 0; }
  .tile-wrap { display: none; }
  @media print {
    body.tiling > :not(.tile-wrap) { display: none !important; }
    body.tiling .tile-wrap { display: block; }
    .tile-sheet { page: a4tile; position: relative; width: 297mm; height: 209mm; overflow: hidden; break-after: page; background: #fff; }
    .tile-sheet:last-child { break-after: auto; }
    .tile-win { position: absolute; left: ${(297 - 297 * S) / 2}mm; top: 5mm; width: ${297 * S}mm; height: ${WIN_H}mm; overflow: hidden; }
    .tile-win .page { --w: 297mm; width: 297mm !important; height: 420mm !important; aspect-ratio: auto !important; margin: 0 !important; box-shadow: none !important; transform-origin: 0 0; position: absolute; left: 0; top: 0; }
    .tile-line { position: absolute; left: 6mm; right: 6mm; height: 0; border-top: .35mm dashed #8a6a55; z-index: 5; }
    .tile-line em { position: absolute; left: 50%; transform: translate(-50%, -50%); background: #fff; padding: 0 2mm; font: 700 3.2mm/1 "Noto Sans JP", sans-serif; font-style: normal; color: #8a6a55; white-space: nowrap; }
    .tile-no { position: absolute; right: 4mm; bottom: 1mm; font: 700 2.6mm/1 sans-serif; color: #aaa; }
  }`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function build() {
    const src = document.querySelector(".page"); if (!src) return;
    let wrap = document.querySelector(".tile-wrap"); if (wrap) wrap.remove();
    wrap = document.createElement("div"); wrap.className = "tile-wrap";
    [0, WIN_H - OVER].forEach((off, i) => {
      const sh = document.createElement("div"); sh.className = "tile-sheet";
      const win = document.createElement("div"); win.className = "tile-win";
      const pg = src.cloneNode(true);
      pg.style.transform = `translateY(-${off}mm) scale(${S})`;
      win.appendChild(pg); sh.appendChild(win);
      if (i === 0) sh.insertAdjacentHTML("beforeend", `<div class="tile-line" style="top:${5 + WIN_H}mm"><em>✂ 点線で切って、2枚目の「のりしろ」に重ねて貼る</em></div><div class="tile-no">1枚目（上）</div>`);
      else sh.insertAdjacentHTML("beforeend", `<div class="tile-line" style="top:${5 + OVER}mm"><em>▲ のりしろ：ここまで1枚目を重ねる（絵がつながるように）</em></div><div class="tile-no">2枚目（下）</div>`);
      wrap.appendChild(sh);
    });
    document.body.appendChild(wrap);
  }
  window.printTiles = function () {
    build(); document.body.classList.add("tiling");
    const done = () => { document.body.classList.remove("tiling"); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    setTimeout(() => window.print(), 50);
  };
  // 上の帯に「A4 2枚で印刷」ボタンを足す
  const bar = document.querySelector(".bar button");
  if (bar) { const b = document.createElement("button"); b.textContent = "🖨 A4 2枚に分けて印刷（貼ってA3に）"; b.onclick = window.printTiles; bar.after(b); }
})();
