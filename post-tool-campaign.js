/* ===================== キャンペーン → 投稿画像・投稿文 =====================
   管理画面「🎁 キャンペーン」で登録したものを選んで、投稿（1080×1350）とストーリーズ（1080×1920）の画像と、投稿文を作る。
   キャンペーンは、メニューの表に、ジャンル「campaign」として保存されている（post-tool.html が window.PT_CAMPAIGNS に入れる） */
(function () {
  const pad = n => String(n).padStart(2, "0");
  const todayYmd = () => { const d = new Date(Date.now() - 5 * 3600e3); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  const wk = s => "日月火水木金土".charAt(new Date(s + "T12:00:00").getDay());
  const md = s => (+s.slice(5, 7)) + "/" + (+s.slice(8, 10));
  function list() {
    const t = todayYmd();
    return (window.PT_CAMPAIGNS || []).map(m => {
      let o = {}; try { o = JSON.parse(m.description || "{}") || {}; } catch (e) { o = { text: m.description || "" }; }
      return { title: m.name, tag: m.category || "", s: o.s || "", e: o.e || "", text: o.text || "", points: o.points || [], pub: o.pub !== false, image: m.image && m.image !== "pending" ? m.image : "" };
    }).filter(c => c.title && !(c.e && c.e < t));   // 終わったものは出さない（非公開の下書きは選べる）
  }
  function period(c) {
    return c.s && c.e ? md(c.s) + "（" + wk(c.s) + "）〜" + md(c.e) + "（" + wk(c.e) + "）"
      : c.e ? md(c.e) + "（" + wk(c.e) + "）まで" : c.s ? md(c.s) + "（" + wk(c.s) + "）から" : "";
  }
  function current() { const l = list(), sel = $("cpSel"); return l.find(c => c.title === (sel && sel.value)) || l[0] || null; }

  // 選ぶ欄（データが届くたびに作り直す）
  window.fillCampaignSel = function () {
    const sel = $("cpSel"), hint = $("cpHint"); if (!sel) return;
    const l = list(), keep = sel.value;
    sel.innerHTML = l.map(c => '<option value="' + c.title.replace(/"/g, "&quot;") + '">' + c.title.replace(/</g, "&lt;") + (c.pub ? "" : "（非公開）") + "</option>").join("");
    if (l.some(c => c.title === keep)) sel.value = keep;
    const has = l.length > 0;
    sel.style.display = has ? "" : "none";
    document.querySelectorAll('#imgKinds button[data-kind^="cp"]').forEach(b => b.disabled = !has);
    if (hint) hint.textContent = has ? "管理画面の「🎁 キャンペーン」で登録した写真と文で作ります。" : "管理画面の「🎁 キャンペーン」で登録すると、ここで投稿画像が作れます。";
  };

  // キャンペーンの写真（Google ドライブ）を、画像として描ける形で読み込む。だめなら素材写真
  const cache = {};
  function loadPhoto(url) {
    if (!url) return Promise.resolve(null);
    if (cache[url]) return Promise.resolve(cache[url]);
    const m = url.match(/drive\.google\.com.*?[?&/](?:id=|d\/)([-\w]{20,})/) || url.match(/googleusercontent\.com\/d\/([-\w]{20,})/);
    const src = m ? "https://lh3.googleusercontent.com/d/" + m[1] + "=w1600" : url;
    return new Promise(res => {
      const im = new Image(); im.crossOrigin = "anonymous";
      const t = setTimeout(() => res(null), 8000);
      im.onload = () => { clearTimeout(t); cache[url] = im; res(im); };
      im.onerror = () => { clearTimeout(t); res(null); };
      im.src = src;
    });
  }
  function cover(ctx, im, x, y, w, h) {
    const s = Math.max(w / im.width, h / im.height), iw = im.width * s, ih = im.height * s;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.drawImage(im, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); ctx.restore();
  }

  window.slidesCampaign = async function (story) {
    const c = current();
    const W = 1080, H = story ? 1920 : 1350, [cv, ctx] = newCanvas(W, H);
    if (!c) { centerText(ctx, "キャンペーンが登録されていません", H / 2, "bold 52px " + SANS, C.text); return [cv]; }
    const im = (await loadPhoto(c.image)) || cafePhoto;
    const ph = story ? 1060 : 760;                         // 写真の高さ
    ctx.fillStyle = "#3E2E27"; ctx.fillRect(0, 0, W, ph);
    if (im) cover(ctx, im, 0, 0, W, ph);
    const g = ctx.createLinearGradient(0, ph * 0.35, 0, ph); g.addColorStop(0, "rgba(40,24,16,0)"); g.addColorStop(1, "rgba(40,24,16,.88)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, ph);
    const g2 = ctx.createLinearGradient(0, 0, 0, 220); g2.addColorStop(0, "rgba(40,24,16,.45)"); g2.addColorStop(1, "rgba(40,24,16,0)");
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, 220);
    // 上：ロゴと札
    const top = story ? 150 : 70;
    ctx.fillStyle = "#F3DDB3"; ctx.font = "italic 40px Georgia," + SERIF; ctx.fillText("Café & Bar Sereness", 70, top + 10);
    if (c.tag) {
      ctx.font = "bold 36px " + SANS; const tw = ctx.measureText(c.tag).width;
      ctx.fillStyle = "#FFF7EE"; rr(ctx, W - 70 - tw - 52, top - 34, tw + 52, 62, 31); ctx.fill();
      ctx.fillStyle = "#9E2A2F"; ctx.textAlign = "right"; ctx.fillText(c.tag, W - 96, top + 9); ctx.textAlign = "left";
    }
    // 写真の下の方：期間と題名
    let fs = 80; ctx.font = "bold " + fs + "px " + SERIF;
    let tl = wrap(ctx, c.title, 940);
    while ((tl.length > 3 || tl.some(l => ctx.measureText(l).width > 940)) && fs > 52) { fs -= 4; ctx.font = "bold " + fs + "px " + SERIF; tl = wrap(ctx, c.title, 940); }
    tl = tl.slice(0, 3);
    const lh = fs * 1.32, ty = ph - 60 - (tl.length - 1) * lh;
    ctx.fillStyle = "#FFF7EE"; tl.forEach((l, i) => { ctx.font = "bold " + fs + "px " + SERIF; ctx.fillText(l, 70, ty + i * lh); });
    const p = period(c);
    if (p) { ctx.font = "bold 40px " + SANS; ctx.fillStyle = "#E3C68E"; ctx.fillText(p, 70, ty - fs - 22); }
    // 下：説明と特典
    let y = ph + (story ? 90 : 70);
    if (c.text) {
      ctx.font = "40px " + SANS; const bl = wrap(ctx, c.text, 940).slice(0, story ? 5 : 3);
      ctx.fillStyle = C.text; bl.forEach((l, i) => ctx.fillText(l, 70, y + i * 60)); y += bl.length * 60 + 30;
    }
    const pts = c.points.slice(0, story ? 5 : 3);
    if (pts.length) {
      const rowH = 70, ch = pts.length * rowH + 50;
      card(ctx, 60, y - 20, 960, ch, "#FFFDF9");
      pts.forEach((t, i) => {
        const yy = y + 42 + i * rowH;
        ctx.fillStyle = C.gold; ctx.font = "bold 40px " + SANS; ctx.fillText("✓", 100, yy);
        ctx.fillStyle = C.text; ctx.font = "bold 38px " + SANS;
        let s = t; while (ctx.measureText(s).width > 830 && s.length > 2) s = s.slice(0, -1);
        ctx.fillText(s === t ? s : s.slice(0, -1) + "…", 158, yy);
      });
      y += ch + 10;
    }
    // いちばん下：案内
    ctx.textAlign = "center"; ctx.fillStyle = "#8A6A50"; ctx.font = "34px " + SANS;
    ctx.fillText("くわしくはプロフィールのリンクから", W / 2, H - (story ? 230 : 70));
    ctx.textAlign = "left";
    cv.dataset.label = story ? "ストーリーズ" : "投稿";
    return [cv];
  };

  // 投稿文
  CAPTIONS.cp = CAPTIONS.cpStory = function () {
    const c = current(); if (!c) return "";
    const L = ["🎁 " + c.title];
    const p = period(c); if (p) L.push("📅 " + p);
    L.push("");
    if (c.text) L.push(c.text, "");
    if (c.points.length) { c.points.forEach(t => L.push("✓ " + t)); L.push(""); }
    L.push("くわしくはプロフィールのリンク「イベント・キャンペーン」から👀", "", "🕖 " + SHOP.hours, "📍 " + SHOP.address, "", SHOP.tags + " #キャンペーン " + season().tags);
    return L.join("\n");
  };

  // 選びなおしたら、作った画像も作り直す
  document.addEventListener("change", e => {
    if (e.target && e.target.id === "cpSel") { const on = document.querySelector('#imgKinds button.on[data-kind^="cp"], #imgKinds button.on[data-kind="lineCp"]'); if (on) on.click(); }
  });
  window.PT_CP = { current, loadPhoto, period, cover };
  fillCampaignSel();
})();
