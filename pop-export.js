/* POP・ポスターを「画像」にして、共有（プリント・写真に保存）できるようにする
   ホーム画面のアプリ（iPhone）では window.print() が動かないため、こちらを使う */
(function () {
  const isStandalone = () => (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  function loadH2C() {
    if (window.html2canvas) return Promise.resolve();
    return new Promise((res, rej) => { const s = document.createElement("script"); s.src = "vendor/html2canvas.min.js"; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  const css = `
  #srx { position:fixed; inset:0; z-index:100000; background:rgba(30,20,15,.82); display:flex; flex-direction:column; align-items:center; padding:calc(14px + env(safe-area-inset-top)) 14px calc(14px + env(safe-area-inset-bottom)); gap:10px; font-family:"Hiragino Sans",sans-serif; }
  #srx .box { background:#fff; border-radius:14px; width:100%; max-width:520px; padding:14px; display:flex; flex-direction:column; gap:10px; max-height:100%; }
  #srx p { margin:0; font-size:13px; color:#5E4A42; line-height:1.6; }
  #srx .imgs { overflow:auto; display:grid; grid-template-columns:repeat(auto-fill, minmax(120px, 1fr)); gap:8px; min-height:0; }
  #srx .imgs img { width:100%; border:1px solid #E8D9C6; border-radius:6px; display:block; background:#f4f4f4; }
  #srx button { padding:13px; border:none; border-radius:999px; font:inherit; font-size:15px; font-weight:700; cursor:pointer; }
  #srx .go { background:#5E4A42; color:#FFF7EE; } #srx .no { background:#fff; color:#5E4A42; border:1px solid #5E4A42; }`;
  function overlay() {
    let o = document.getElementById("srx");
    if (!o) { const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st); o = document.createElement("div"); o.id = "srx"; document.body.appendChild(o); }
    return o;
  }
  // nodes: 印刷する紙（1枚ずつ）の要素、mmw: 紙の横幅（mm）
  async function exportImages(nodes, mmw, baseName, extra) {
    const o = overlay();
    o.innerHTML = '<div class="box"><p>画像を作っています…（数秒かかります）</p></div>';
    try { await loadH2C(); } catch (e) { o.innerHTML = '<div class="box"><p>画像を作る部品を読み込めませんでした。電波のよい所で、もう一度お試しください。</p><button class="no">閉じる</button></div>'; o.querySelector(".no").onclick = () => o.remove(); return; }
    const files = [];
    const holder = document.createElement("div");
    holder.style.cssText = "position:fixed;left:0;top:0;z-index:-1;";
    document.body.appendChild(holder);
    for (let i = 0; i < nodes.length; i++) {
      const c = nodes[i].cloneNode(true);
      c.style.transform = "none"; c.style.position = "relative"; c.style.boxShadow = "none";
      holder.innerHTML = ""; holder.appendChild(c);
      await Promise.all([...c.querySelectorAll("img")].map(im => im.complete ? 0 : new Promise(r => { im.onload = im.onerror = r; })));
      // html2canvas は object-fit（写真を切り取って合わせる）に対応していないので、写真を背景に置きかえる
      c.querySelectorAll("img").forEach(im => {
        const cs = getComputedStyle(im), fit = cs.objectFit;
        if (!fit || fit === "fill" || fit === "none") return;
        const d = document.createElement("div");
        d.className = im.className;
        d.style.cssText = im.style.cssText;
        d.style.width = im.offsetWidth + "px"; d.style.height = im.offsetHeight + "px";
        d.style.flex = "none"; d.style.minHeight = "0"; d.style.maxHeight = "none";
        d.style.backgroundImage = `url("${im.currentSrc || im.src}")`;
        d.style.backgroundSize = fit === "contain" ? "contain" : "cover";
        d.style.backgroundPosition = cs.objectPosition || "50% 50%";
        d.style.backgroundRepeat = "no-repeat";
        im.replaceWith(d);
      });
      const px = c.offsetWidth || 800, scale = Math.min(4, (mmw / 25.4 * 200) / px);   // 約200dpi
      const cv = await window.html2canvas(c, { scale, useCORS: true, backgroundColor: "#ffffff", logging: false });
      const blob = await new Promise(r => cv.toBlob(r, "image/png"));
      files.push(new File([blob], `${baseName}${nodes.length > 1 ? "-" + (i + 1) : ""}.png`, { type: "image/png" }));
    }
    holder.remove();
    const urls = files.map(f => URL.createObjectURL(f));
    const canShare = navigator.canShare && navigator.canShare({ files });
    o.innerHTML = `<div class="box">
      <p><b>画像ができました（${files.length}枚）</b><br>${canShare ? "「共有する」を押して、<b>プリント</b>（印刷）か<b>画像を保存</b>を選んでください。" : "画像を長押しして保存してから、写真アプリで印刷してください。"}<br>印刷するときは、用紙サイズを紙に合わせてください。</p>
      <div class="imgs">${urls.map(u => `<img src="${u}" alt="">`).join("")}</div>
      ${canShare ? '<button class="go">📤 共有する（プリント・保存）</button>' : ""}
      ${extra ? '<div class="ex">' + extra.html + '</div>' : ""}
      <button class="no">閉じる</button></div>`;
    if (extra && extra.bind) extra.bind(o, files);
    const close = () => { urls.forEach(u => URL.revokeObjectURL(u)); o.remove(); };
    o.querySelector(".no").onclick = close;
    const go = o.querySelector(".go");
    if (go) go.onclick = async () => { try { await navigator.share({ files }); } catch (e) { if (e && e.name !== "AbortError") alert("共有できませんでした。画像を長押しして保存してください。"); } };
  }
  window.SrExport = { isStandalone, exportImages };
})();
