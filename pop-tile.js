/* A3のPOPを、A4の紙を何枚かに分けて大きく印刷する（貼り合わせて1枚にする）
   ・A4横 1×2枚 → 約28×39cm（ほぼA3）
   ・A4縦 3×3枚 → 約58×82cm（大きいポスター）
   ・プリンターの白いふちで切れないように、紙のまわり5mmには印刷しない
   ・右と下のとなりの紙に「のりしろ」をつけるので、点線で切って重ねて貼る */
(function () {
  const OVER = 10, M = 5;     // のりしろ（mm）、紙のふち（mm）
  const PW = 297, PH = 420;   // もとのPOPの大きさ（A3縦）
  const css = `
  @page a4l { size: A4 landscape; margin: 0; }
  @page a4p { size: A4 portrait; margin: 0; }
  .tile-wrap { display: none; }
  @media print {
    body.tiling > :not(.tile-wrap) { display: none !important; }
    body.tiling .tile-wrap { display: block; }
    .tile-sheet { position: relative; overflow: hidden; break-after: page; break-inside: avoid; contain: strict; background: #fff; }
    .tile-sheet.l { page: a4l; width: 297mm; height: 209mm; }
    .tile-sheet.p { page: a4p; width: 210mm; height: 296mm; }
    .tile-sheet:last-child { break-after: auto; }
    .tile-win { position: absolute; overflow: clip; contain: strict; }
    .tile-win .page { --w: ${PW}mm; width: ${PW}mm !important; height: ${PH}mm !important; aspect-ratio: auto !important; margin: 0 !important; box-shadow: none !important; transform-origin: 0 0; position: absolute; left: 0; top: 0; }
    .tile-cut { position: absolute; z-index: 5; border: 0 dashed #8a6a55; }
    .tile-cut.h { height: 0; border-top-width: .35mm; }
    .tile-cut.v { width: 0; border-left-width: .35mm; }
    .tile-glue { position: absolute; z-index: 4; background: repeating-linear-gradient(45deg, rgba(138,106,85,.18) 0 1.2mm, transparent 1.2mm 3mm); }
    .tile-no { position: absolute; right: 2mm; bottom: .6mm; font: 700 2.6mm/1 "Noto Sans JP", sans-serif; color: #999; white-space: nowrap; }
  }`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function build(cols, rows, land) {
    const src = document.querySelector(".page"); if (!src) return;
    let wrap = document.querySelector(".tile-wrap"); if (wrap) wrap.remove();
    wrap = document.createElement("div"); wrap.className = "tile-wrap";
    const W = land ? 297 : 210, H = land ? 209 : 296, ww = W - 2 * M, wh = H - 2 * M;
    const TW = cols * ww - (cols - 1) * OVER, TH = rows * wh - (rows - 1) * OVER;
    const s = Math.min(TW / PW, TH / PH), ox = (TW - PW * s) / 2, oy = (TH - PH * s) / 2;
    const ROW = rows === 3 ? ["上", "中", "下"] : rows === 2 ? ["上", "下"] : [""];
    const COL = cols === 3 ? ["左", "中", "右"] : cols === 2 ? ["左", "右"] : [""];
    let n = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      n++;
      const sh = document.createElement("div"); sh.className = "tile-sheet " + (land ? "l" : "p");
      const win = document.createElement("div"); win.className = "tile-win";
      Object.assign(win.style, { left: M + "mm", top: M + "mm", width: ww + "mm", height: wh + "mm" });
      const pg = src.cloneNode(true);
      const x = c * (ww - OVER) - ox, y = r * (wh - OVER) - oy;
      pg.style.transform = `translate(${-x}mm, ${-y}mm) scale(${s})`;
      win.appendChild(pg); sh.appendChild(win);
      let h = "";
      // のりしろ（左・上のとなりの紙を、ここに重ねる）
      if (c > 0) h += `<div class="tile-glue" style="left:${M}mm;top:${M}mm;width:${OVER}mm;height:${wh}mm"></div>`;
      if (r > 0) h += `<div class="tile-glue" style="left:${M}mm;top:${M}mm;width:${ww}mm;height:${OVER}mm"></div>`;
      // 切り取り線（右・下のふちを切ってから、となりの紙ののりしろに重ねる）
      if (c < cols - 1) h += `<div class="tile-cut v" style="left:${M + ww}mm;top:0;height:${H}mm"></div>`;
      if (r < rows - 1) h += `<div class="tile-cut h" style="top:${M + wh}mm;left:0;width:${W}mm"></div>`;
      const pos = (ROW[r] + (COL[c] ? (ROW[r] ? "・" : "") + COL[c] : "")) || "";
      h += `<div class="tile-no">${pos}（${n}/${cols * rows}）${c < cols - 1 || r < rows - 1 ? "　✂ 点線で切る" : ""}${c > 0 || r > 0 ? "　しま模様＝のりしろ" : ""}</div>`;
      sh.insertAdjacentHTML("beforeend", h);
      wrap.appendChild(sh);
    }
    document.body.appendChild(wrap);
  }
  window.printTiles = function (cols, rows, land) {
    build(cols || 1, rows || 2, land == null ? true : land); document.body.classList.add("tiling");
    const done = () => { document.body.classList.remove("tiling"); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done);
    setTimeout(() => window.print(), 50);
  };
  // 上の帯にボタンを足す
  const first = document.querySelector(".bar button");
  if (first) {
    const b2 = document.createElement("button"); b2.textContent = "🖨 A4 2枚（貼ってA3）"; b2.onclick = () => window.printTiles(1, 2, true);
    const b9 = document.createElement("button"); b9.textContent = "🖨 A4 9枚（3×3の大きいポスター）"; b9.onclick = () => window.printTiles(3, 3, false);
    first.after(b2, b9);
  }
})();
