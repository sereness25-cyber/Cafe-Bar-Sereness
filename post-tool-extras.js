/* 投稿づくりツールの追加機能
   ① リールの台本・ストーリーズの一言・おすすめの形
   ② （ブログの写真は post-tool.html の投稿ボタンの中）
   ③ 投稿用の画像を自動で作る（料金・メニュー・営業日）
   ④ 効果の記録（この端末に保存） */

/* ===================== ① リール・ストーリーズ・おすすめの形 ===================== */
const HOOKS = {
  price:  ["秋田の夜カフェ、いくらで遊べる？", "女性は時間無制限550円☕️", "仕事帰りに30分だけ寄れる店", "90分でこんなに遊べる⏰", "飲む人も、飲まない人も一緒に🥂", "はじめての人の質問に答えます"],
  sweets: ["夜に食べたい、ご褒美スイーツ🍓", "今だけの限定スイーツ✨", "焼きたて、ザクッ🥪", "スイーツ×コーヒーの組み合わせ☕️", "お酒のおともは、これ🍸", "迷ったら、まずはこれ✨"],
  style:  ["ひとりの夜も、ここなら大丈夫", "女子会するなら、夜カフェで🥂", "カフェで、遊ぶ夜🎲", "まっすぐ帰るの、もったいない夜に", "誕生日は、ここでお祝い🎂", "みんなで観て、みんなで応援📺"],
  notice: ["今月の営業日まとめ🗓", "保存して！営業カレンダー📌", "来店前にチェック☕️", "新メニュー出ました✨", "イベントのお知らせ🎉", "うれしいお声をいただきました☺️"]
};
const SHOTS = {
  price:  ["入口からお店に入る（手持ちで歩く）", "ロゴ入りのコーヒーカップのアップ", "ソフトドリンクを注ぐ手元", "カクテルを作る手元", "カラオケ→ボードゲーム→ダーツを1秒ずつ"],
  sweets: ["スイーツを置く手元", "フルーツサンドの断面のアップ", "スプーンやフォークで食べる瞬間", "コーヒーの湯気", "テーブルに並んだメニューを真上から"],
  style:  ["店内の灯りを引きで", "コーヒーを淹れる手元", "ボードゲームで笑う手元", "マイクやカラオケの画面", "グラスで乾杯する手元"],
  notice: ["お店の入口の灯り", "カレンダーやメモを書く手元", "コーヒーとスイーツ", "店内の様子", "カウンターの灯り"]
};
const FORMAT = {
  price:  ["スライド投稿（保存されやすい）＋同じ内容の短いリール", "リール", "リール", "リール", "リール", "スライド投稿（質問を1枚ずつ）"],
  sweets: ["リール", "リール＋ストーリーズ（残りの数をお知らせ）", "リール", "スライド投稿（組み合わせを1枚ずつ）", "リール", "スライド投稿＋リール"],
  style:  ["リール", "リール", "リール", "リール", "リール", "リール＋試合の日のストーリーズ"],
  notice: ["スライド投稿＋ストーリーズ", "スライド投稿（保存用）＋ストーリーズ", "スライド投稿＋ストーリーズ", "リール＋ストーリーズ", "スライド投稿＋ストーリーズ", "投稿（写真1枚）＋ストーリーズ"]
};

function todayLine() {
  const cal = (DATA && DATA.calendar) || [];
  const d = new Date(), e = cal.find(x => x.date === ymd(d));
  const normal = (d.getDay() === 5 || d.getDay() === 6) ? "19:00〜3:00" : "19:00〜1:00";
  if (e && e.type === "休業日") return "本日はお休みです🙇";
  if (!e && d.getDay() === 3) return "本日は定休日です🙇";
  const h = e && /\d/.test(e.note || "") ? String(e.note).replace(/~/g, "〜") : normal;
  return "今夜は " + h + " 営業です☕️";
}

function reelAndStory(id, o) {
  if (!HOOKS[id]) return null;
  const v = angleOf(id), hook = HOOKS[id][v], shots = SHOTS[id];
  // Instagram の文から、画面に出す短い文を拾う（題名・ハッシュタグ・季節の一文は除く）
  const lines = o.ig.split("\n").map(s => s.trim())
    .filter(s => s && !/^#/.test(s) && s !== season().invite && s.length <= 26).slice(1, 4);
  const scenes = [["0〜2秒", shots[0], hook]];
  const names = ((DATA && DATA.menu) || []).map(m => m.name).filter(Boolean);
  lines.forEach((l, i) => {
    const hit = names.find(nm => l.indexOf(nm) >= 0);
    scenes.push([(2 + i * 3) + "〜" + (5 + i * 3) + "秒", hit ? "「" + hit + "」のアップ（湯気・断面・切る瞬間など）" : shots[(i + 1) % shots.length], l]);
  });
  const end = 2 + lines.length * 3;
  scenes.push([end + "〜" + (end + 3) + "秒", "お店の灯りを引きで", "秋田市大町の夜カフェ｜19:00〜"]);
  const reel = scenes.map(s => "【" + s[0] + "】\n映すもの：" + s[1] + "\n画面の文字：" + s[2]).join("\n\n") +
    "\n\n※1カットは1〜2秒。音なしでも伝わるように、文字は大きく真ん中に。";
  const story = [
    "【当日の朝・夕方】\n" + todayLine() + "\n" + hook,
    "【投稿をシェアするとき】\n新しい投稿をアップしました👆\n" + hook,
    "【アンケートのスタンプ】\n" + ({ price: "はじめてならどっち？\nカフェプラン ／ バープラン", sweets: "今夜はどっち？\nスイーツ ／ ホットサンド", style: "今夜の過ごし方は？\nのんびり ／ わいわい", notice: "今週、来れそう？\n行きたい！ ／ また今度" })[id]
  ].join("\n\n");
  return { reel, story, format: FORMAT[id][v] };
}

/* ===================== ③ 投稿用の画像 ===================== */
const SERIF = '"Hiragino Mincho ProN","Noto Serif JP","Noto Serif CJK JP","Yu Mincho",serif';
const SANS = '"Hiragino Sans","Noto Sans JP","Noto Sans CJK JP","Yu Gothic",sans-serif';
const C = { bg1: "#FBF4EC", bg2: "#F4E6D6", text: "#4A3226", accent: "#A0652B", gold: "#B98543", line: "#EAD9C2", card: "#FFFFFF", cardLine: "#E6CFAE", male: "#6F8FB5", female: "#D07A88", cocoa: "#5E4A42" };
let cafePhoto = null;
function loadCafePhoto() {
  if (cafePhoto) return Promise.resolve(cafePhoto);
  return new Promise(res => { const im = new Image(); im.onload = () => { cafePhoto = im; res(im); }; im.onerror = () => res(null); im.src = "img/cafe.webp"; });
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function wrap(ctx, text, maxW) {
  const out = []; let cur = "";
  for (const ch of String(text)) { if (ctx.measureText(cur + ch).width > maxW && cur) { out.push(cur); cur = ch; } else cur += ch; }
  if (cur) out.push(cur); return out;
}
function newCanvas(w, h) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const ctx = cv.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, C.bg1); g.addColorStop(1, C.bg2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.textBaseline = "alphabetic";
  return [cv, ctx];
}
function heading(ctx, en, ja, y) {
  ctx.fillStyle = C.gold; ctx.font = "italic 46px Georgia," + SERIF; ctx.fillText(en, 80, y);
  ctx.fillStyle = C.text; ctx.font = "bold 76px " + SERIF; ctx.fillText(ja, 80, y + 92);
  ctx.fillStyle = "#C9A468"; rr(ctx, 80, y + 128, 120, 6, 3); ctx.fill();
  return y + 180;
}
function footer(ctx, w, h, page, total) {
  ctx.fillStyle = "#8A6A50"; ctx.font = "italic 36px Georgia," + SERIF; ctx.fillText("Café & Bar Sereness", 80, h - 70);
  if (total > 1) { ctx.font = "30px " + SANS; ctx.textAlign = "right"; ctx.fillText(page + "/" + total + " ▶", w - 80, h - 70); ctx.textAlign = "left"; }
}
function card(ctx, x, y, w, h, fill) {
  ctx.save(); ctx.shadowColor = "rgba(120,80,40,.10)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  ctx.fillStyle = fill || C.card; rr(ctx, x, y, w, h, 34); ctx.fill(); ctx.restore();
  ctx.strokeStyle = C.cardLine; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 34); ctx.stroke();
}
function pill(ctx, x, y, text, color) {
  ctx.font = "bold 32px " + SANS; const w = ctx.measureText(text).width + 44;
  ctx.fillStyle = color; rr(ctx, x, y - 36, w, 48, 24); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.fillText(text, x + 22, y); return w;
}
function priceRow(ctx, x, y, w, who, color, label, price, priceColor) {
  const pw = pill(ctx, x, y, who, color);
  ctx.fillStyle = C.text; ctx.font = "44px " + SERIF; ctx.fillText(label, x + pw + 18, y);
  ctx.textAlign = "right"; ctx.fillStyle = priceColor || C.text; ctx.font = "bold 72px " + SERIF;
  const num = price.replace("円", ""); ctx.fillText(num, x + w - 46, y + 6);
  ctx.font = "bold 36px " + SERIF; ctx.fillText("円", x + w, y + 6); ctx.textAlign = "left";
}
function cover(ctx, w, h, en, title, sub, page, total) {
  ctx.fillStyle = "#3E2E27"; ctx.fillRect(0, 0, w, h);
  if (cafePhoto) {
    const s = Math.max(w / cafePhoto.width, h / cafePhoto.height), iw = cafePhoto.width * s, ih = cafePhoto.height * s;
    ctx.globalAlpha = 0.62; ctx.drawImage(cafePhoto, (w - iw) / 2, (h - ih) / 2, iw, ih); ctx.globalAlpha = 1;
  }
  const g = ctx.createLinearGradient(0, h, 0, 0); g.addColorStop(0, "rgba(50,34,26,.95)"); g.addColorStop(0.55, "rgba(50,34,26,.35)"); g.addColorStop(1, "rgba(50,34,26,.1)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const nl = title.split("\n").length;
  let y = h - 250 - nl * 118 - 90;
  ctx.fillStyle = "#EBCB92"; ctx.font = "italic 54px Georgia," + SERIF; ctx.fillText(en, 80, y);
  ctx.fillStyle = "#FFF7EE"; ctx.font = "bold 92px " + SERIF;
  title.split("\n").forEach((t, i) => ctx.fillText(t, 80, y + 120 + i * 118));
  ctx.fillStyle = "#F3DFC6"; ctx.font = "40px " + SANS; ctx.fillText(sub, 80, y + 120 + title.split("\n").length * 118 + 20);
  ctx.fillStyle = "#E8D3BA"; ctx.font = "italic 36px Georgia," + SERIF; ctx.fillText("Café & Bar Sereness", 80, h - 70);
  if (total > 1) { ctx.font = "30px " + SANS; ctx.textAlign = "right"; ctx.fillText(page + "/" + total + " ▶", w - 80, h - 70); ctx.textAlign = "left"; }
}
function infoCard(ctx, x, y, w) {
  card(ctx, x, y, w, 330);
  ctx.fillStyle = C.text; ctx.font = "42px " + SANS;
  ["🕖 月〜木・日　19:00〜1:00", "🌙 金・土・祝前日　19:00〜3:00", "🗓 定休日　水曜日", "📍 " + SHOP.address].forEach((t, i) => ctx.fillText(t, x + 46, y + 80 + i * 68));
  return y + 330;
}

function slidesPrice() {
  const W = 1080, H = 1350, S = SHOP, out = [], T = 5;
  let [cv, ctx] = newCanvas(W, H); cover(ctx, W, H, "Price Guide", "秋田の夜カフェ\nいくらで遊べる？", "料金まとめ｜保存して来店前にチェック📌", 1, T); out.push(cv);
  [cv, ctx] = newCanvas(W, H); let y = heading(ctx, "Café Plan", "カフェプラン", 130);
  card(ctx, 80, y, 920, 250); ctx.fillStyle = C.accent; ctx.font = "bold 40px " + SANS; ctx.fillText("☕ ワンドリンク制", 126, y + 70);
  priceRow(ctx, 126, y + 160, 828, "男性", C.male, "30分", "330円");
  ctx.fillStyle = "#7A5A44"; ctx.font = "30px " + SANS; ctx.fillText("＋ドリンク1杯", 126, y + 220);
  y += 290; card(ctx, 80, y, 920, 380); ctx.fillStyle = C.accent; ctx.font = "bold 40px " + SANS; ctx.fillText("🥤 ソフトドリンク飲み放題", 126, y + 70);
  priceRow(ctx, 126, y + 165, 828, "男性", C.male, "90分", "1,100円");
  ctx.strokeStyle = C.line; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(126, y + 205); ctx.lineTo(954, y + 205); ctx.stroke(); ctx.setLineDash([]);
  priceRow(ctx, 126, y + 270, 828, "女性", C.female, "時間無制限", "550円", "#C0506A");
  ctx.fillStyle = "#7A5A44"; ctx.font = "30px " + SANS; ctx.fillText(S.extend, 126, y + 340);
  footer(ctx, W, H, 2, T); out.push(cv);
  [cv, ctx] = newCanvas(W, H); y = heading(ctx, "Bar Plan", "バープラン", 130);
  card(ctx, 80, y, 920, 380); ctx.fillStyle = C.accent; ctx.font = "bold 40px " + SANS; ctx.fillText("🍸 お酒の飲み放題", 126, y + 70);
  priceRow(ctx, 126, y + 165, 828, "男性", C.male, "90分", "2,650円");
  ctx.strokeStyle = C.line; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(126, y + 205); ctx.lineTo(954, y + 205); ctx.stroke(); ctx.setLineDash([]);
  priceRow(ctx, 126, y + 270, 828, "女性", C.female, "時間無制限", "1,100円", "#C0506A");
  ctx.fillStyle = "#7A5A44"; ctx.font = "30px " + SANS; ctx.fillText(S.extend, 126, y + 340);
  y += 420; card(ctx, 80, y, 920, 250, "#FFF9F2"); ctx.fillStyle = C.text; ctx.font = "40px " + SANS;
  ["カクテル・サワー・ハイボールなど", "お酒を飲む人と飲まない人が", "一緒に過ごせるお店です。"].forEach((t, i) => { ctx.fillStyle = i === 2 ? C.accent : C.text; ctx.fillText(t, 126, y + 80 + i * 64); });
  footer(ctx, W, H, 3, T); out.push(cv);
  [cv, ctx] = newCanvas(W, H); y = heading(ctx, "Free Play", "料金の中で遊べること", 130);
  [["🎤", "カラオケ", "歌い放題"], ["🎲", "ボードゲーム", "遊び放題"], ["🎯", "ダーツ", "無料"], ["📺", "スポーツ観戦", "OK"]].forEach((it, i) => {
    const x = 80 + (i % 2) * 474, yy = y + Math.floor(i / 2) * 400; card(ctx, x, yy, 446, 370);
    ctx.textAlign = "center"; ctx.font = "96px " + SANS; ctx.fillText(it[0], x + 223, yy + 150);
    ctx.fillStyle = C.text; ctx.font = "bold 44px " + SANS; ctx.fillText(it[1], x + 223, yy + 240);
    ctx.fillStyle = C.accent; ctx.font = "bold 38px " + SANS; ctx.fillText(it[2], x + 223, yy + 300); ctx.textAlign = "left"; ctx.fillStyle = C.text;
  });
  ctx.fillStyle = "#7A5A44"; ctx.font = "34px " + SANS; ctx.fillText("🎮 テレビゲームは 30分100円", 80, y + 850);
  footer(ctx, W, H, 4, T); out.push(cv);
  [cv, ctx] = newCanvas(W, H); y = heading(ctx, "Information", "お店の情報", 130);
  y = infoCard(ctx, 80, y, 920) + 40;
  ctx.fillStyle = C.cocoa; rr(ctx, 80, y, 920, 210, 34); ctx.fill();
  ctx.textAlign = "center"; ctx.fillStyle = "#FFF7EE"; ctx.font = "44px " + SANS; ctx.fillText("おひとり様・女性も大歓迎", 540, y + 90);
  ctx.fillStyle = "#EBCB92"; ctx.font = "bold 44px " + SANS; ctx.fillText("ご予約はプロフィールのリンクから", 540, y + 160); ctx.textAlign = "left";
  footer(ctx, W, H, 5, T); out.push(cv);
  return out;
}

function slidesMenu() {
  const W = 1080, H = 1350, out = [];
  const groups = [
    ["限定メニュー", menuOf(i => i.timeMode === "sweets" && /限定/.test(i.category))],
    ["フルーツサンド", menuOf(i => i.timeMode === "sweets" && i.category === "フルーツサンド")],
    ["スイーツ", menuOf(i => i.timeMode === "sweets" && i.category === "スイーツ")],
    ["焼きたてホットサンド", menuOf(i => i.category === "ホットサンド")],
    ["フード", menuOf(i => i.timeMode === "food" && i.category === "フード")],
    ["コーヒー", menuOf(i => i.timeMode === "premium" && i.category === "コーヒー")]
  ].filter(g => g[1].length);
  // 1枚に入るだけ見出しを詰める（1行 76px、見出し 120px）
  const pages = []; let cur = [], used = 0;
  groups.forEach(g => { const need = 104 + g[1].length * 64 + 28; if (used + need > 950 && cur.length) { pages.push(cur); cur = []; used = 0; } cur.push(g); used += need; });
  if (cur.length) pages.push(cur);
  const T = pages.length + 1;
  let [cv, ctx] = newCanvas(W, H); cover(ctx, W, H, "Food & Sweets", "夜カフェの\nスイーツ＆フード", "秋田市大町｜19:00〜", 1, T); out.push(cv);
  pages.forEach((pg, pi) => {
    [cv, ctx] = newCanvas(W, H); let y = heading(ctx, "Menu", pi === 0 ? "メニュー" : "メニュー（つづき）", 130);
    pg.forEach(([name, items]) => {
      const hh = 104 + items.length * 64; card(ctx, 80, y, 920, hh);
      ctx.fillStyle = C.accent; ctx.font = "bold 40px " + SANS; ctx.fillText(name, 126, y + 64);
      items.forEach((it, k) => {
        const yy = y + 126 + k * 64;
        ctx.fillStyle = C.text; ctx.font = "40px " + SERIF;
        let nm = it.name; while (ctx.measureText(nm).width > 600 && nm.length > 2) nm = nm.slice(0, -1);
        ctx.fillText(nm + (nm !== it.name ? "…" : ""), 126, yy);
        ctx.textAlign = "right"; ctx.font = "bold 42px " + SERIF; ctx.fillText(it.price || "", 954, yy); ctx.textAlign = "left";
      });
      y += hh + 28;
    });
    footer(ctx, W, H, pi + 2, T); out.push(cv);
  });
  return out;
}

function slidesSchedule(story) {
  const W = 1080, H = story ? 1920 : 1350;
  const [cv, ctx] = newCanvas(W, H);
  let y = heading(ctx, "Schedule", "営業日のお知らせ", story ? 260 : 130);
  const rows = specialDays(45);
  const list = rows.length ? rows : ["いつもどおり営業します☕️"];
  ctx.font = "42px " + SANS;
  const lines = []; list.forEach(r => wrap(ctx, r, 820).forEach((l, i) => lines.push([l, i === 0, /お休み|休業/.test(r)])));
  const LH = (!story && lines.length > 8) ? 62 : 72;
  const ch = 80 + lines.length * LH;
  card(ctx, 80, y, 920, ch);
  lines.forEach(([l, first, closed], i) => {
    ctx.fillStyle = closed ? "#B9786F" : C.text; ctx.font = (first ? "bold " : "") + "42px " + SANS;
    ctx.fillText(l, 126, y + 80 + i * LH);
  });
  y += ch + 40;
  ctx.fillStyle = "#7A5A44"; ctx.font = "34px " + SANS; ctx.fillText("そのほかの日は、いつもどおり営業しています", 80, y + 10);
  if (y + 50 + 330 < H - 130) infoCard(ctx, 80, y + 50, 920);
  else { ctx.fillText("🕖 月〜木・日 19:00〜1:00／金・土・祝前日 〜3:00", 80, y + 64); }
  footer(ctx, W, H, 1, 1);
  return [cv];
}

async function makeImages(kind) {
  const box = $("imgOut"); box.innerHTML = '<p class="hint">画像を作っています…</p>';
  await loadCafePhoto();
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const cvs = kind === "price" ? slidesPrice() : kind === "menu" ? slidesMenu() : slidesSchedule(kind === "story");
  const blobs = await Promise.all(cvs.map(c => new Promise(r => c.toBlob(r, "image/png"))));
  const files = blobs.map((b, i) => new File([b], "sereness-" + kind + "-" + (i + 1) + ".png", { type: "image/png" }));
  box.innerHTML = "";
  const grid = document.createElement("div"); grid.className = "imgGrid";
  files.forEach(f => {
    const url = URL.createObjectURL(f);
    const a = document.createElement("a"); a.href = url; a.download = f.name; a.title = "押すと保存";
    const im = document.createElement("img"); im.src = url; im.alt = f.name; a.appendChild(im); grid.appendChild(a);
  });
  box.appendChild(grid);
  const row = document.createElement("div"); row.className = "row";
  const save = document.createElement("button"); save.className = "btn main"; save.textContent = "まとめて保存（" + files.length + "枚）";
  save.onclick = async () => {
    if (navigator.canShare && navigator.canShare({ files })) {
      try { await navigator.share({ files, title: "セレネスの投稿画像" }); return; } catch (e) { if (e && e.name === "AbortError") return; }
    }
    files.forEach((f, i) => setTimeout(() => { const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); }, i * 400));
  };
  row.appendChild(save); box.appendChild(row);
  const hint = document.createElement("p"); hint.className = "hint";
  hint.textContent = "スマホは「まとめて保存」→「画像を保存」で写真に入ります。1枚ずつなら、画像を長押しして保存できます。順番どおりに選んで投稿してください。";
  box.appendChild(hint);
}

/* ===================== ④ 効果の記録 ===================== */
const REC_KEY = "postTool_records";
const REC_FIELDS = [
  ["igReach", "Instagram 見た人の数（リーチ）"], ["igSaves", "Instagram 保存の数"], ["igFollow", "Instagram フォロワーの増えた数"],
  ["gView", "Google プロフィールが見られた数"], ["gCall", "Google 電話の数"], ["gRoute", "Google ルート検索の数"], ["gWeb", "Google ウェブサイトへのクリック"]
];
function loadRecs() { try { return JSON.parse(localStorage.getItem(REC_KEY) || "[]"); } catch (e) { return []; } }
function saveRecs(a) { try { localStorage.setItem(REC_KEY, JSON.stringify(a)); } catch (e) {} }
function monthAngles(ym) {
  const [y, m] = ym.split("-").map(Number);
  const k = (y * 12 + (m - 1)) - (2026 * 12 + 11);
  return Object.keys(ANGLES).map(id => ANGLES[id][((k % N) + N) % N]).join("／");
}
function renderRecs() {
  const recs = loadRecs().sort((a, b) => a.month < b.month ? 1 : -1);
  const t = $("recTable");
  if (!recs.length) { t.innerHTML = '<p class="hint">まだ記録がありません。月末に数字を入れてみてください。</p>'; return; }
  const best = {}; REC_FIELDS.forEach(([k]) => { best[k] = Math.max.apply(null, recs.map(r => Number(r[k]) || 0)); });
  t.innerHTML = '<div class="recWrap"><table class="rec"><thead><tr><th>月</th>' + REC_FIELDS.map(f => "<th>" + f[1].replace(/^(Instagram|Google) /, "$1<br>") + "</th>").join("") + "<th></th></tr></thead><tbody>" +
    recs.map(r => "<tr><td><b>" + r.month.replace("-", "/") + "</b><br><small>" + (r.angles || "") + "</small></td>" +
      REC_FIELDS.map(([k]) => { const v = r[k]; return "<td" + (v !== "" && v != null && Number(v) === best[k] && best[k] > 0 ? ' class="best"' : "") + ">" + (v === "" || v == null ? "－" : Number(v).toLocaleString()) + "</td>"; }).join("") +
      '<td><button class="btn" style="padding:4px 10px" data-del="' + r.month + '">消す</button></td></tr>').join("") + "</tbody></table></div>" +
    '<p class="hint">★ いちばんよかった数字に色がつきます。その月の切り口を、次も使ってみてください。</p>';
  t.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { if (confirm(b.dataset.del + " の記録を消しますか？")) { saveRecs(loadRecs().filter(r => r.month !== b.dataset.del)); renderRecs(); } });
}
function setupRecs() {
  const now = new Date(), def = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");
  $("recMonth").value = def;
  $("recFields").innerHTML = REC_FIELDS.map(([k, l]) => '<label class="recF"><span>' + l + '</span><input type="number" inputmode="numeric" min="0" id="rec_' + k + '"></label>').join("");
  const fill = () => {
    const r = loadRecs().find(x => x.month === $("recMonth").value) || {};
    REC_FIELDS.forEach(([k]) => { $("rec_" + k).value = r[k] == null ? "" : r[k]; });
    $("recAngles").textContent = "この月の切り口：" + monthAngles($("recMonth").value);
  };
  $("recMonth").addEventListener("change", fill); fill();
  $("recSave").onclick = () => {
    const m = $("recMonth").value; if (!m) return;
    const r = { month: m, angles: monthAngles(m) };
    REC_FIELDS.forEach(([k]) => { r[k] = $("rec_" + k).value === "" ? "" : Number($("rec_" + k).value); });
    saveRecs(loadRecs().filter(x => x.month !== m).concat([r])); renderRecs(); toast("記録しました");
  };
  $("recCsv").onclick = () => {
    const recs = loadRecs().sort((a, b) => a.month < b.month ? -1 : 1);
    const csv = ["月,切り口," + REC_FIELDS.map(f => f[1]).join(",")].concat(recs.map(r => [r.month, '"' + (r.angles || "") + '"'].concat(REC_FIELDS.map(([k]) => r[k] === "" || r[k] == null ? "" : r[k])).join(","))).join("\n");
    (navigator.clipboard ? navigator.clipboard.writeText(csv) : Promise.reject()).then(() => toast("表をコピーしました（スプレッドシートに貼れます）"), () => alert(csv));
  };
  renderRecs();
}

/* ===================== つなぎこみ ===================== */
const IMG_FOR = { price: "price", sweets: "menu", style: "price", notice: "post", free: "menu" };
const _render = render;
render = function () {
  _render();
  const o = build(current), x = reelAndStory(current, o);
  $("extraIg").style.display = x ? "" : "none";
  if (x) { $("reelBody").value = x.reel; $("storyBody").value = x.story; $("formatLabel").textContent = "おすすめの形：" + x.format; }
  document.querySelectorAll("#imgKinds button").forEach(b => b.classList.toggle("on", b.dataset.kind === IMG_FOR[current]));
};
document.querySelectorAll("#imgKinds button").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll("#imgKinds button").forEach(x => x.classList.toggle("on", x === b));
  makeImages(b.dataset.kind);
}));
setupRecs();
render();
