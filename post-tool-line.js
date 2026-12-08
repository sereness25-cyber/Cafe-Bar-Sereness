/* ===================== LINE 配信用（正方形 1040×1040 の画像と、配信文） =====================
   LINE公式アカウントの「メッセージ配信」に、画像1枚＋テキストで送る用。
   キャンペーン：管理画面「🎁 キャンペーン」で登録したもの（選ぶ欄は Instagram 用と同じ）
   イベント　　：管理画面のカレンダーの「イベント」 */
(function () {
  const SITE = "https://sereness25-cyber.github.io/Cafe-Bar-Sereness/";
  const W = 1040;
  const mid = (ctx, t, y, font, color) => { ctx.font = font; ctx.fillStyle = color; ctx.textAlign = "center"; ctx.fillText(t, W / 2, y); ctx.textAlign = "left"; };
  function upcoming() {
    const today = ymd(new Date());
    return ((DATA && DATA.calendar) || []).filter(e => e.type === "イベント" && e.date >= today).sort((a, b) => a.date < b.date ? -1 : 1);
  }
  const dlabel = s => { const d = new Date(s + "T00:00:00"); return (d.getMonth() + 1) + "/" + d.getDate() + "（" + WD[d.getDay()] + "）"; };
  const note = e => String(e.note || "イベント").replace(/~/g, "〜");

  // いちばん下の帯（LINEで送った画像は押しても大きくなるだけなので、下の文のリンクへ案内する）
  function band(ctx, text) {
    ctx.fillStyle = "#2E1F18"; ctx.fillRect(0, W - 150, W, 150);
    ctx.fillStyle = "#C9A468"; ctx.fillRect(0, W - 150, W, 4);
    ctx.fillStyle = "#F3DDB3"; ctx.font = "italic 34px Georgia," + SERIF; ctx.fillText("Café & Bar Sereness", 60, W - 62);
    ctx.font = "bold 34px " + SANS; const tw = ctx.measureText(text).width;
    ctx.fillStyle = "#C9A468"; rr(ctx, W - 60 - tw - 60, W - 112, tw + 60, 72, 36); ctx.fill();
    ctx.fillStyle = "#2E1F18"; ctx.textAlign = "right"; ctx.fillText(text, W - 90, W - 64); ctx.textAlign = "left";
  }

  window.slidesLineCp = async function () {
    const [cv, ctx] = newCanvas(W, W), P = window.PT_CP, c = P && P.current();
    cv.dataset.label = "LINE配信";
    if (!c) { mid(ctx, "キャンペーンが登録されていません", W / 2, "bold 48px " + SANS, C.text); return [cv]; }
    const im = (await P.loadPhoto(c.image)) || cafePhoto, ph = 560;
    ctx.fillStyle = "#3E2E27"; ctx.fillRect(0, 0, W, ph);
    if (im) P.cover(ctx, im, 0, 0, W, ph);
    const g = ctx.createLinearGradient(0, ph * 0.3, 0, ph); g.addColorStop(0, "rgba(40,24,16,0)"); g.addColorStop(1, "rgba(40,24,16,.9)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, ph);
    if (c.tag) {
      ctx.font = "bold 32px " + SANS; const tw = ctx.measureText(c.tag).width;
      ctx.fillStyle = "#FFF7EE"; rr(ctx, 50, 46, tw + 48, 58, 29); ctx.fill();
      ctx.fillStyle = "#9E2A2F"; ctx.fillText(c.tag, 74, 87);
    }
    // 題名（写真の下の方）
    let fs = 70; ctx.font = "bold " + fs + "px " + SERIF; let tl = wrap(ctx, c.title, 930);
    while (tl.length > 2 && fs > 48) { fs -= 4; ctx.font = "bold " + fs + "px " + SERIF; tl = wrap(ctx, c.title, 930); }
    tl = tl.slice(0, 2);
    const lh = fs * 1.3, ty = ph - 44 - (tl.length - 1) * lh;
    ctx.fillStyle = "#FFF7EE"; tl.forEach((l, i) => ctx.fillText(l, 55, ty + i * lh));
    const p = P.period(c);
    if (p) { ctx.font = "bold 36px " + SANS; ctx.fillStyle = "#E3C68E"; ctx.fillText(p, 55, ty - fs - 16); }
    // 特典（最大3つ）。なければ説明文
    let y = ph + 80;
    const pts = c.points.slice(0, 3);
    if (pts.length) {
      pts.forEach((t, i) => {
        const yy = y + i * 66;
        ctx.fillStyle = C.gold; ctx.font = "bold 38px " + SANS; ctx.fillText("✓", 60, yy);
        ctx.fillStyle = C.text; ctx.font = "bold 38px " + SANS;
        let s = t; while (ctx.measureText(s).width > 860 && s.length > 2) s = s.slice(0, -1);
        ctx.fillText(s === t ? s : s.slice(0, -1) + "…", 114, yy);
      });
    } else if (c.text) {
      ctx.font = "38px " + SANS; ctx.fillStyle = C.text;
      wrap(ctx, c.text, 920).slice(0, 3).forEach((l, i) => ctx.fillText(l, 60, y + i * 58));
    }
    band(ctx, "くわしくは下のリンクで");
    return [cv];
  };

  window.slidesLineEv = function () {
    const [cv, ctx] = newCanvas(W, W), evs = upcoming().slice(0, 4);
    cv.dataset.label = "LINE配信";
    ctx.fillStyle = C.gold; ctx.font = "italic 44px Georgia," + SERIF; ctx.fillText("Event", 60, 110);
    ctx.fillStyle = C.text; ctx.font = "bold 68px " + SERIF; ctx.fillText("イベントのお知らせ", 60, 196);
    ctx.fillStyle = "#C9A468"; rr(ctx, 60, 226, 110, 6, 3); ctx.fill();
    let y = 276;
    if (!evs.length) {
      card(ctx, 60, y, 920, 220); ctx.fillStyle = C.text; ctx.font = "42px " + SANS; ctx.fillText("イベントの予定は、準備中です。", 104, y + 100);
      ctx.fillStyle = "#7A5A44"; ctx.font = "32px " + SANS; ctx.fillText("カレンダーで「イベント」を登録すると入ります。", 104, y + 160);
    } else {
      const rowH = evs.length > 3 ? 132 : 160;
      evs.forEach(e => {
        card(ctx, 60, y, 920, rowH - 22);
        ctx.fillStyle = C.accent; ctx.font = "bold 46px " + SERIF; ctx.fillText(dlabel(e.date), 100, y + (rowH - 22) / 2 + 16);
        ctx.fillStyle = C.text; ctx.font = "bold 40px " + SANS;
        let nt = note(e); while (ctx.measureText(nt).width > 520 && nt.length > 2) nt = nt.slice(0, -1);
        ctx.fillText(nt, 400, y + (rowH - 22) / 2 + 14); y += rowH;
      });
    }
    mid(ctx, "ご予約・お問い合わせは、このトークでも受付中", W - 210, "32px " + SANS, "#8A6A50");
    band(ctx, "くわしくは下のリンクで");
    return [cv];
  };

  // 配信文（LINEはリンクがそのまま押せるので、URLを入れる）
  CAPTIONS.lineCp = function () {
    const P = window.PT_CP, c = P && P.current(); if (!c) return "";
    const L = ["🌙 " + c.title];
    const p = P.period(c); if (p) L.push("📅 " + p);
    L.push("");
    if (c.text) L.push(c.text, "");
    if (c.points.length) { c.points.forEach(t => L.push("✓ " + t)); L.push(""); }
    L.push("▼くわしくはこちら", SITE + "campaign.html#campaign", "", "▼ご予約", SITE + "reserve.html", "", "このトークへのメッセージでも受け付けています。");
    return L.join("\n");
  };
  CAPTIONS.lineEv = function () {
    const evs = upcoming().slice(0, 6);
    const L = ["🌙 イベントのお知らせ", ""];
    if (evs.length) { evs.forEach(e => L.push("・" + dlabel(e.date) + " " + note(e))); L.push(""); }
    else L.push("イベントの予定は準備中です。", "");
    L.push("▼スケジュール・くわしくはこちら", SITE + "campaign.html#events", "", "▼ご予約", SITE + "reserve.html", "", "みなさまのお越しをお待ちしています。");
    return L.join("\n");
  };
})();
