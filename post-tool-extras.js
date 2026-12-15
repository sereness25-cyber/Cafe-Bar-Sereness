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
  notice: ["今月の営業日まとめ🗓", "保存して！営業日📌", "来店前にチェック☕️", "新メニュー出ました✨", "イベントのお知らせ🎉", "うれしいお声をいただきました☺️"]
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
  const names = ((DATA && DATA.menu) || []).filter(m => m.timeMode !== "today").map(m => m.name).filter(Boolean);
  lines.forEach((l, i) => {
    const hit = names.find(nm => l.indexOf(nm) >= 0);
    scenes.push([(2 + i * 3) + "〜" + (5 + i * 3) + "秒", hit ? "「" + hit + "」のアップ（湯気・断面・切る瞬間など）" : shots[(i + 1) % shots.length], l]);
  });
  const end = 2 + lines.length * 3;
  scenes.push([end + "〜" + (end + 3) + "秒", "お店の灯りを引きで", "秋田市川反の夜カフェ｜19:00〜"]);
  const reel = scenes.map(s => "【" + s[0] + "】\n映すもの：" + s[1] + "\n画面の文字：" + s[2]).join("\n\n") +
    "\n\n※1カットは1〜2秒。音なしでも伝わるように、文字は大きく真ん中に。";
  const story = [
    "【当日の朝・夕方】\n" + todayLine() + "\n" + hook,
    "【投稿をシェアするとき】\n新しい投稿をアップしました👆\n" + hook,
    "【アンケートのスタンプ】\n" + ({ price: "はじめてならどっち？\nCafe Plan ／ Bar Plan", sweets: "今夜はどっち？\nスイーツ ／ ホットサンド", style: "今夜の過ごし方は？\nのんびり ／ わいわい", notice: "今週、来れそう？\n行きたい！ ／ また今度" })[id]
  ].join("\n\n");
  return { reel, story, format: FORMAT[id][v] };
}

/* ===================== ③ 投稿用の画像 ===================== */
const SERIF = '"Hiragino Mincho ProN","Noto Serif JP","Noto Serif CJK JP","Yu Mincho",serif';
const SANS = '"Hiragino Sans","Noto Sans JP","Noto Sans CJK JP","Yu Gothic",sans-serif';
const C = { bg1: "#FBF4EC", bg2: "#F4E6D6", text: "#4A3226", accent: "#A0652B", gold: "#B98543", line: "#EAD9C2", card: "#FFFFFF", cardLine: "#E6CFAE", male: "#6F8FB5", female: "#D07A88", cocoa: "#5E4A42" };
// 画像の背景に使う写真（素材写真）。「おまかせ」なら、話題・切り口・画像の種類・季節に合わせて選ぶ
const SOZAI = [
  { k: "cafe",   file: "img/cafe.webp",                         label: "ロゴ入りのコーヒー" },
  { k: "drinks", file: "img/sozai/drinks-strawberry-lemon.webp", label: "ストロベリーミルクとレモンサワー" },
  { k: "toast",  file: "img/sozai/honey-cheese-toast.webp",      label: "ハニーチーズトースト" },
  { k: "play",   file: "img/sozai/play-boardgame.webp",          label: "ボードゲームで盛り上がる様子" },
  { k: "solo",   file: "img/sozai/solo-coffee-book.webp",        label: "窓辺のコーヒーと本" },
  { k: "counter",file: "img/sozai/counter-bread-soup.webp",      label: "カウンター・パンとスープ" },
  { k: "winter", file: "img/sozai/winter-oshiruko.webp",         label: "雪の夜・おしるこ" }
];
let cafePhoto = null, photoChoice = "auto";
try { photoChoice = localStorage.getItem("postTool_photo") || "auto"; } catch (e) {}
const photoCache = {};
function photoKeyFor(kind) {
  if (photoChoice !== "auto") return photoChoice;
  const id = typeof current !== "undefined" ? current : "price";
  const v = (typeof ANGLES !== "undefined" && ANGLES[id]) ? angleOf(id) : 0;
  const winter = [11, 0, 1].includes(new Date().getMonth());
  if (kind === "season") return winter ? "winter" : "counter";
  if (kind === "price" || kind === "point") return "drinks";
  if (kind === "menu" || kind === "board" || kind === "limited") return "toast";
  if (kind === "faq") return "solo";
  if (kind === "event") return "play";
  const byTopic = () => {
    if (id === "price") return v === 3 ? "play" : "drinks";
    if (id === "sweets") return v === 4 ? "counter" : "toast";
    if (id === "style") return ({ 0: "solo", 1: "play", 2: "play", 3: "counter", 4: "play", 5: "play" })[v] || "counter";
    if (id === "notice") return v === 4 ? "play" : winter ? "winter" : "cafe";
    return "cafe";
  };
  if (kind === "today") return id === "style" ? byTopic() : (winter ? "winter" : "counter");
  return byTopic();   // gbp・free など
}
function loadCafePhoto(kind) {
  const it = SOZAI.find(x => x.k === photoKeyFor(kind)) || SOZAI[0];
  if (photoCache[it.k]) { cafePhoto = photoCache[it.k]; return Promise.resolve(cafePhoto); }
  return new Promise(res => { const im = new Image(); im.onload = () => { photoCache[it.k] = im; cafePhoto = im; res(im); }; im.onerror = () => res(null); im.src = it.file; });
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
  [cv, ctx] = newCanvas(W, H); let y = heading(ctx, "Cafe Plan", "Cafe Plan", 130);
  card(ctx, 80, y, 920, 250); ctx.fillStyle = C.accent; ctx.font = "bold 40px " + SANS; ctx.fillText("☕ ワンドリンク制", 126, y + 70);
  priceRow(ctx, 126, y + 160, 828, "男性", C.male, "30分", "330円");
  ctx.fillStyle = "#7A5A44"; ctx.font = "30px " + SANS; ctx.fillText("＋ドリンク1杯", 126, y + 220);
  y += 290; card(ctx, 80, y, 920, 380); ctx.fillStyle = C.accent; ctx.font = "bold 40px " + SANS; ctx.fillText("🥤 ソフトドリンク飲み放題", 126, y + 70);
  priceRow(ctx, 126, y + 165, 828, "男性", C.male, "90分", "1,100円");
  ctx.strokeStyle = C.line; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(126, y + 205); ctx.lineTo(954, y + 205); ctx.stroke(); ctx.setLineDash([]);
  priceRow(ctx, 126, y + 270, 828, "女性", C.female, "時間無制限", "550円", "#C0506A");
  ctx.fillStyle = "#7A5A44"; ctx.font = "30px " + SANS; ctx.fillText(S.extend, 126, y + 340);
  footer(ctx, W, H, 2, T); out.push(cv);
  [cv, ctx] = newCanvas(W, H); y = heading(ctx, "Bar Plan", "Bar Plan", 130);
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
  ctx.fillStyle = "#7A5A44"; ctx.font = "34px " + SANS; ctx.fillText("🎮 レトロゲームは 30分100円", 80, y + 850);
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
  let [cv, ctx] = newCanvas(W, H); cover(ctx, W, H, "Food & Sweets", "夜カフェの\nスイーツ＆フード", "秋田市川反｜19:00〜", 1, T); out.push(cv);
  pages.forEach((pg, pi) => {
    [cv, ctx] = newCanvas(W, H); let y = heading(ctx, "Menu", "メニュー" + (pages.length > 1 ? " " + CIRCLED[pi] : ""), 130);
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


/* ---------- 追加の画像 ---------- */
// 写真を背景に敷く（上の部分だけ／全体）
function photoBg(ctx, w, h, alpha, topOnly) {
  ctx.fillStyle = "#3E2E27"; ctx.fillRect(0, 0, w, topOnly || h);
  if (cafePhoto) {
    const H = topOnly || h, s = Math.max(w / cafePhoto.width, H / cafePhoto.height), iw = cafePhoto.width * s, ih = cafePhoto.height * s;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, H); ctx.clip();
    ctx.globalAlpha = alpha; ctx.drawImage(cafePhoto, (w - iw) / 2, (H - ih) / 2, iw, ih); ctx.globalAlpha = 1; ctx.restore();
  }
}
function centerText(ctx, text, y, font, color) { ctx.font = font; ctx.fillStyle = color; ctx.textAlign = "center"; ctx.fillText(text, 540, y); ctx.textAlign = "left"; }

// 今夜の営業（ストーリーズ）
function slidesToday() {
  const W = 1080, H = 1920, [cv, ctx] = newCanvas(W, H);
  photoBg(ctx, W, H, 0.55);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(50,34,26,.35)"); g.addColorStop(0.6, "rgba(50,34,26,.7)"); g.addColorStop(1, "rgba(50,34,26,.95)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const useDh = $("dhOn") && $("dhOn").checked;   // 「日付と営業時間」で選んだ日・時間を使う
  const cal = (DATA && DATA.calendar) || [], d = useDh ? dhParse($("dhDate").value) : new Date(), e = cal.find(x => x.date === ymd(d));
  const closed = !useDh && ((e && e.type === "休業日") || (!e && d.getDay() === 3));
  const normal = (d.getDay() === 5 || d.getDay() === 6) ? "19:00〜3:00" : "19:00〜1:00";
  const hours = useDh ? $("dhFrom").value + "〜" + $("dhTo").value : e && /\d/.test(e.note || "") ? String(e.note).replace(/~/g, "〜") : normal;
  centerText(ctx, (d.getMonth() + 1) + "/" + d.getDate() + "（" + WD[d.getDay()] + "）", 700, "bold 64px " + SANS, "#EBCB92");
  if (closed) {
    centerText(ctx, "本日はお休みです", 860, "bold 104px " + SERIF, "#FFF7EE");
    centerText(ctx, (e && e.note && e.note !== "定休日") ? e.note : "またのご来店をお待ちしています", 960, "44px " + SANS, "#F3DFC6");
  } else {
    centerText(ctx, "Tonight", 840, "italic 120px Georgia," + SERIF, "#EBCB92");
    centerText(ctx, "今夜も営業します", 980, "bold 96px " + SERIF, "#FFF7EE");
    centerText(ctx, hours, 1110, "bold 110px " + SERIF, "#FFF7EE");
    if (e && e.type === "貸切") centerText(ctx, "※ " + String(e.note || "").replace(/~/g, "〜") + " は貸切です", 1200, "40px " + SANS, "#F3DFC6");
    centerText(ctx, "コーヒーとスイーツで、ほっとひと息☕️", 1300, "44px " + SANS, "#F3DFC6");
  }
  centerText(ctx, "秋田市大町5-2-7 SCビル2F", 1700, "36px " + SANS, "#E8D3BA");
  centerText(ctx, "Café & Bar Sereness", 1780, "italic 44px Georgia," + SERIF, "#EBCB92");
  return [cv];
}

// 限定メニュー（投稿＋ストーリーズ）
function slidesLimited() {
  const items = menuOf(i => i.timeMode === "sweets" && /限定/.test(i.category));
  const list = items.length ? items : menuOf(i => i.timeMode === "sweets" && i.category === "フルーツサンド");
  const out = [];
  [[1080, 1350], [1080, 1920]].forEach(([W, H]) => {
    const [cv, ctx] = newCanvas(W, H);
    const top = H === 1920 ? 760 : 560;
    photoBg(ctx, W, H, 0.6, top);
    const g = ctx.createLinearGradient(0, 0, 0, top); g.addColorStop(0, "rgba(50,34,26,.1)"); g.addColorStop(1, "rgba(50,34,26,.85)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, top);
    ctx.fillStyle = "#EBCB92"; ctx.font = "italic 54px Georgia," + SERIF; ctx.fillText("Limited", 80, top - 170);
    ctx.fillStyle = "#FFF7EE"; ctx.font = "bold 88px " + SERIF; ctx.fillText(items.length ? "今だけの限定メニュー" : "おすすめスイーツ", 80, top - 60);
    let y = top + 60;
    list.slice(0, 4).forEach(it => {
      card(ctx, 80, y, 920, 150);
      if (/限定/.test(it.category)) pill(ctx, 120, y + 62, it.category, "#B9786F");
      ctx.fillStyle = C.text; ctx.font = "bold 50px " + SERIF;
      let nm = it.name; while (ctx.measureText(nm).width > 650 && nm.length > 2) nm = nm.slice(0, -1);
      ctx.fillText(nm + (nm !== it.name ? "…" : ""), 120, y + 122);
      ctx.textAlign = "right"; ctx.font = "bold 56px " + SERIF; ctx.fillStyle = C.accent; ctx.fillText(it.price || "", 954, y + 122); ctx.textAlign = "left";
      y += 178;
    });
    ctx.fillStyle = "#7A5A44"; ctx.font = "36px " + SANS; ctx.fillText("なくなり次第終了です。お取り置きはDMでも🙆", 80, y + 30);
    footer(ctx, W, H, 1, 1); out.push(cv);
  });
  return out;
}

// よくある質問（3枚）
function slidesFaq() {
  const W = 1080, H = 1350, out = [], S = SHOP;
  const qa = [
    ["ひとりでも大丈夫？", "もちろんです。\nおひとりで来られる方も多いです。"],
    ["お酒を飲まなくてもいい？", "はい。ソフトドリンク飲み放題の\nCafe Planがあります（女性 " + S.cafe.softFemale + "）。"],
    ["予約はいる？", "なくても大丈夫です。\nグループの方は予約がおすすめです。"],
    ["いくらかかる？", "男性はワンドリンク制\n（" + S.cafe.oneDrinkMale + "）から楽しめます。"]
  ];
  let [cv, ctx] = newCanvas(W, H); cover(ctx, W, H, "Q&A", "はじめての方へ\nよくある質問", "保存して来店前にチェック📌", 1, 3); out.push(cv);
  [qa.slice(0, 2), qa.slice(2)].forEach((pair, pi) => {
    [cv, ctx] = newCanvas(W, H); let y = heading(ctx, "Q&A", "よくある質問", 130);
    pair.forEach(([q, a]) => {
      card(ctx, 80, y, 920, 420);
      ctx.fillStyle = C.accent; ctx.font = "bold 64px Georgia," + SERIF; ctx.fillText("Q.", 126, y + 100);
      ctx.fillStyle = C.text; ctx.font = "bold 50px " + SERIF; ctx.fillText(q, 220, y + 100);
      ctx.fillStyle = "#C9A468"; ctx.fillRect(126, y + 140, 828, 3);
      ctx.fillStyle = "#6F8FB5"; ctx.font = "bold 64px Georgia," + SERIF; ctx.fillText("A.", 126, y + 240);
      ctx.fillStyle = C.text; ctx.font = "42px " + SANS;
      const al = []; a.split("\n").forEach(p => wrap(ctx, p, 730).forEach(l => al.push(l)));
      al.slice(0, 3).forEach((l, i) => ctx.fillText(l, 220, y + 236 + i * 62));
      y += 460;
    });
    footer(ctx, W, H, pi + 2, 3); out.push(cv);
  });
  return out;
}

// 料金ワンポイント（女性向け・男性向けの2枚）
function slidesPoint() {
  const W = 1080, H = 1350, S = SHOP, out = [];
  [["For Ladies", "女性は", "時間無制限", "550", "円", "ソフトドリンク飲み放題", "時間を気にせず、のんびりおしゃべりや女子会を☕️", "#C0506A"],
   ["For Men", "男性は", "ワンドリンク制 30分", "330", "円＋ドリンク", "仕事帰りに、ちょっと寄り道", "もっといたい日は、飲み放題プランもあります🍸", "#4F6F95"]].forEach(([en, who, sub, num, unit, plan, msg, col]) => {
    const [cv, ctx] = newCanvas(W, H);
    photoBg(ctx, W, H, 0.5, 520);
    const g = ctx.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, "rgba(50,34,26,.2)"); g.addColorStop(1, "rgba(50,34,26,.85)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 520);
    ctx.fillStyle = "#EBCB92"; ctx.font = "italic 56px Georgia," + SERIF; ctx.fillText(en, 80, 400);
    ctx.fillStyle = "#FFF7EE"; ctx.font = "bold 60px " + SANS; ctx.fillText(plan, 80, 478);
    card(ctx, 80, 580, 920, 460);
    centerText(ctx, who + "　" + sub, 690, "bold 54px " + SANS, C.text);
    ctx.textAlign = "center"; ctx.fillStyle = col; ctx.font = "bold 220px " + SERIF;
    const nw = ctx.measureText(num).width; ctx.font = "bold 60px " + SERIF; const uw = ctx.measureText(unit).width;
    const x0 = 540 - (nw + uw + 10) / 2; ctx.textAlign = "left"; ctx.font = "bold 220px " + SERIF; ctx.fillText(num, x0, 920);
    ctx.font = "bold 60px " + SERIF; ctx.fillText(unit, x0 + nw + 10, 920);
    centerText(ctx, msg, 1120, "40px " + SANS, "#7A5A44");
    footer(ctx, W, H, 1, 1); out.push(cv);
  });
  return out;
}

// 季節のごあいさつ
function slidesSeason() {
  const W = 1080, H = 1350, se = season(), m = new Date().getMonth() + 1, [cv, ctx] = newCanvas(W, H);
  photoBg(ctx, W, H, 0.55);
  ctx.fillStyle = "rgba(50,34,26,.55)"; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(235,203,146,.7)"; ctx.lineWidth = 4; rr(ctx, 60, 60, W - 120, H - 120, 30); ctx.stroke();
  centerText(ctx, "Season's Greetings", 300, "italic 60px Georgia," + SERIF, "#EBCB92");
  centerText(ctx, m + "月のごあいさつ", 420, "bold 84px " + SERIF, "#FFF7EE");
  ctx.font = "48px " + SERIF;
  const lines = []; se.greet.split("\n").forEach(p => wrap(ctx, p, 820).forEach(l => lines.push(l)));
  lines.forEach((l, i) => centerText(ctx, l, 600 + i * 80, "48px " + SERIF, "#FFF7EE"));
  const y = 600 + lines.length * 80 + 60;
  ctx.font = "44px " + SANS; wrap(ctx, se.invite, 820).forEach((l, i) => centerText(ctx, l, y + i * 68, "44px " + SANS, "#F3DFC6"));
  centerText(ctx, "🕖 19:00〜（金・土・祝前日は3:00まで）", H - 230, "38px " + SANS, "#E8D3BA");
  centerText(ctx, "Café & Bar Sereness", H - 150, "italic 48px Georgia," + SERIF, "#EBCB92");
  return [cv];
}

// イベントのお知らせ（カレンダーの「イベント」から）
function slidesEvent() {
  const W = 1080, H = 1350, [cv, ctx] = newCanvas(W, H), today = ymd(new Date());
  const evs = ((DATA && DATA.calendar) || []).filter(e => e.type === "イベント" && e.date >= today).sort((a, b) => a.date < b.date ? -1 : 1).slice(0, 6);
  let y = heading(ctx, "Event", "イベントのお知らせ", 130);
  if (!evs.length) {
    card(ctx, 80, y, 920, 260); ctx.fillStyle = C.text; ctx.font = "44px " + SANS;
    ctx.fillText("イベントの予定は、準備中です。", 126, y + 110); ctx.fillStyle = "#7A5A44"; ctx.font = "34px " + SANS;
    ctx.fillText("管理画面のカレンダーで「イベント」を登録すると", 126, y + 180); ctx.fillText("ここに自動で入ります。", 126, y + 226);
  } else {
    evs.forEach(e => {
      const d = new Date(e.date + "T00:00:00");
      card(ctx, 80, y, 920, 150);
      ctx.fillStyle = C.accent; ctx.font = "bold 48px " + SERIF; ctx.fillText((d.getMonth() + 1) + "/" + d.getDate() + "（" + WD[d.getDay()] + "）", 120, y + 92);
      ctx.fillStyle = C.text; ctx.font = "42px " + SANS;
      let nt = String(e.note || "イベント").replace(/~/g, "〜"); while (ctx.measureText(nt).width > 560 && nt.length > 2) nt = nt.slice(0, -1);
      ctx.fillText(nt, 420, y + 92); y += 175;
    });
  }
  ctx.fillStyle = C.cocoa; rr(ctx, 80, H - 330, 920, 170, 34); ctx.fill();
  centerText(ctx, "ご予約・お問い合わせはDM・お電話で", H - 260, "40px " + SANS, "#FFF7EE");
  centerText(ctx, "📞 " + SHOP.tel, H - 196, "bold 44px " + SANS, "#EBCB92");
  footer(ctx, W, H, 1, 1);
  return [cv];
}

// 自由に作る（題名と本文を入れて）
function slidesFree(story) {
  const W = 1080, H = story ? 1920 : 1350, [cv, ctx] = newCanvas(W, H);
  const title = ($("imgFreeTitle").value.trim() || "お知らせ"), body = ($("imgFreeBody").value.trim() || "ここに伝えたいことを入れてください");
  const top = story ? 700 : 480;
  photoBg(ctx, W, H, 0.6, top);
  const g = ctx.createLinearGradient(0, 0, 0, top); g.addColorStop(0, "rgba(50,34,26,.1)"); g.addColorStop(1, "rgba(50,34,26,.85)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, top);
  ctx.font = "bold 76px " + SERIF; const tl = wrap(ctx, title, 920).slice(0, 2);
  tl.forEach((l, i) => { ctx.fillStyle = "#FFF7EE"; ctx.font = "bold 76px " + SERIF; ctx.fillText(l, 80, top - 60 - (tl.length - 1 - i) * 96); });
  ctx.font = "44px " + SANS; const bl = []; body.split("\n").forEach(p => (p ? wrap(ctx, p, 828) : [""]).forEach(l => bl.push(l)));
  const max = Math.floor((H - top - 300) / 68), show = bl.slice(0, max);
  card(ctx, 80, top + 50, 920, 80 + show.length * 68);
  show.forEach((l, i) => { ctx.fillStyle = C.text; ctx.font = "44px " + SANS; ctx.fillText(l, 126, top + 140 + i * 68); });
  footer(ctx, W, H, 1, 1);
  return [cv];
}

/* ---------- 営業日（月の表） ---------- */
function dayInfo(d) {
  const e = ((DATA && DATA.calendar) || []).find(x => x.date === ymd(d));
  const late = d.getDay() === 5 || d.getDay() === 6;
  const note = e ? String(e.note || "").replace(/~/g, "〜") : "";
  const close = s => { const m = String(s).match(/〜\s*(\d{1,2}:\d{2})/); return m ? "〜" + m[1] : ""; };
  if (!e) return d.getDay() === 3 ? { kind: "closed", label: "定休日" } : { kind: "open", label: late ? "〜3:00" : "〜1:00", late };
  if (e.type === "休業日") return { kind: "closed", label: /定休/.test(note) ? "定休日" : "お休み" };
  if (e.type === "貸切") return { kind: "special", label: "貸切", sub: note };
  if (e.type === "短縮営業") return { kind: "special", label: close(note) || "短縮", sub: "短縮営業" };
  if (e.type === "イベント") return { kind: "event", label: late ? "〜3:00" : "〜1:00", sub: "イベント", late };
  const c = close(note) || (late ? "〜3:00" : "〜1:00");
  return { kind: "open", label: c, late: c === "〜3:00" || c === "〜27:00" };
}
function slidesCalendar(offset, story) {
  const W = 1080, H = story ? 1920 : 1350, [cv, ctx] = newCanvas(W, H);
  const now = new Date(), first = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const y0 = first.getFullYear(), m0 = first.getMonth(), days = new Date(y0, m0 + 1, 0).getDate();
  let y = heading(ctx, "Schedule", (m0 + 1) + "月の営業日", story ? 360 : 120);
  const rows = Math.ceil((first.getDay() + days) / 7), cw = 920 / 7, ch = story ? 170 : (rows > 5 ? 118 : 138);
  // 曜日
  ["日", "月", "火", "水", "木", "金", "土"].forEach((w, i) => {
    ctx.fillStyle = i === 0 ? "#C0506A" : i === 6 ? "#4F6F95" : "#7A5A44"; ctx.font = "bold 34px " + SANS; ctx.textAlign = "center";
    ctx.fillText(w, 80 + cw * i + cw / 2, y + 20); ctx.textAlign = "left";
  });
  y += 44;
  card(ctx, 70, y - 10, 940, rows * ch + 20);
  for (let dnum = 1; dnum <= days; dnum++) {
    const d = new Date(y0, m0, dnum), idx = first.getDay() + dnum - 1, col = idx % 7, row = Math.floor(idx / 7);
    const x = 80 + col * cw, yy = y + row * ch, info = dayInfo(d);
    if (info.kind === "closed") { ctx.fillStyle = "#F6E3E0"; rr(ctx, x + 4, yy + 4, cw - 8, ch - 8, 14); ctx.fill(); }
    else if (info.kind === "special") { ctx.fillStyle = "#FBEBD3"; rr(ctx, x + 4, yy + 4, cw - 8, ch - 8, 14); ctx.fill(); }
    else if (info.late) { ctx.fillStyle = "#F3EDE4"; rr(ctx, x + 4, yy + 4, cw - 8, ch - 8, 14); ctx.fill(); }
    if (ymd(d) === ymd(now)) { ctx.strokeStyle = C.accent; ctx.lineWidth = 4; rr(ctx, x + 4, yy + 4, cw - 8, ch - 8, 14); ctx.stroke(); }
    ctx.fillStyle = col === 0 ? "#C0506A" : col === 6 ? "#4F6F95" : C.text; ctx.font = "bold 40px " + SERIF; ctx.textAlign = "center";
    ctx.fillText(String(dnum), x + cw / 2, yy + (story ? 62 : 52));
    ctx.font = (story ? "bold 28px " : "bold 24px ") + SANS;
    ctx.fillStyle = info.kind === "closed" ? "#B9564A" : info.kind === "special" ? "#B86E1F" : info.late ? C.accent : "#8A6A50";
    ctx.fillText(info.label, x + cw / 2, yy + (story ? 112 : 92));
    if (info.sub && info.kind !== "special") { ctx.fillStyle = "#6F8FB5"; ctx.font = "bold 20px " + SANS; ctx.fillText("★" + info.sub, x + cw / 2, yy + (story ? 146 : 112)); }
    ctx.textAlign = "left";
  }
  y += rows * ch + 50;
  // 凡例
  const legend = [["#F6E3E0", "お休み"], ["#F3EDE4", "3:00まで"], ["#FBEBD3", "貸切・短縮"]];
  let lx = 80; ctx.font = "30px " + SANS;
  legend.forEach(([c, t]) => { ctx.fillStyle = c; rr(ctx, lx, y - 28, 40, 36, 8); ctx.fill(); ctx.strokeStyle = C.cardLine; ctx.lineWidth = 2; rr(ctx, lx, y - 28, 40, 36, 8); ctx.stroke(); ctx.fillStyle = C.text; ctx.fillText(t, lx + 52, y); lx += 70 + ctx.measureText(t).width + 30; });
  ctx.fillStyle = "#7A5A44"; ctx.font = "32px " + SANS; ctx.fillText("いつも19:00オープン／" + SHOP.address, 80, y + 66);
  footer(ctx, W, H, 1, 1);
  return [cv];
}

/* ---------- メニュー表（ジャンルごと） ---------- */
const MENU_PAGES = [
  { en: "FOOD & SWEETS", ja: "フード＆スイーツ", modes: ["sweets", "food", "night"], order: ["1日数量限定", "期間限定", "フルーツサンド", "スイーツ", "ホットサンド", "フード", "缶"] },
  { en: "Cafe Plan Drink", ja: "Cafe Planのドリンク", modes: ["cafe"], order: ["ノンアルコール", "アルコール"] },
  { en: "Bar Plan Drink", ja: "飲み放題のドリンク", modes: ["drink", "day"], order: ["飲み放題（ノンアルコール）", "飲み放題（アルコール）", ""] },
  { en: "A LA CARTE", ja: "単品ドリンク", modes: ["premium"], order: ["コーヒー", "スムージー", "アルコール", "日本酒", "焼酎"] }
];
function boardBase(W, H) {
  const [cv, ctx] = newCanvas(W, H);
  ctx.fillStyle = "#5E4A42"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#FBF4EA"; rr(ctx, 40, 40, W - 80, H - 80, 28); ctx.fill();
  ctx.strokeStyle = "#C9A468"; ctx.lineWidth = 3; rr(ctx, 58, 58, W - 116, H - 116, 20); ctx.stroke();
  return [cv, ctx];
}
const CIRCLED = "①②③④⑤⑥⑦⑧⑨⑩";
function boardTitle(ctx, en, ja, idx, total) {
  centerText(ctx, en, 150, "italic 44px Georgia," + SERIF, C.gold);
  const t = ja + (total > 1 ? " " + CIRCLED[idx] : ""); let fs = 64;
  ctx.font = "bold " + fs + "px " + SERIF; while (ctx.measureText(t).width > 860 && fs > 40) { fs -= 2; ctx.font = "bold " + fs + "px " + SERIF; }
  centerText(ctx, t, 225, "bold " + fs + "px " + SERIF, C.text);
  ctx.fillStyle = "#C9A468"; rr(ctx, 480, 252, 120, 5, 3); ctx.fill();
  return 320;
}
function slidesMenuBoard() {
  const W = 1080, H = 1350, out = [], all = ((DATA && DATA.menu) || []).filter(m => m.timeMode !== "today");
  MENU_PAGES.forEach(pg => {
    const items = all.filter(i => pg.modes.includes(i.timeMode));
    if (!items.length) return;
    const cats = pg.order.filter(c => items.some(i => (i.category || "") === c));
    items.forEach(i => { const c = i.category || ""; if (!cats.includes(c)) cats.push(c); });
    // 区切り（見出し＋品）を高さで計算して、ページに分ける
    const blocks = cats.map(c0 => {
      const list = items.filter(i => (i.category || "") === c0), c = c0 || "その他";
      const twoCol = list.every(i => !i.price) && list.length > 4;
      const rowsN = twoCol ? Math.ceil(list.length / 2) : list.length;
      return { c, list, twoCol, h: (c ? 70 : 10) + rowsN * 56 + 30 };
    });
    let page = [], used = 0; const pages = [];
    blocks.forEach(b => {
      // 1つの区切りが長すぎるときは、途中で分ける
      let rest = b;
      while (used + rest.h > 900) {
        const room = Math.floor((900 - used - (rest.c ? 70 : 10) - 30) / 56) * (rest.twoCol ? 2 : 1);
        if (room >= 2) {
          page.push(Object.assign({}, rest, { list: rest.list.slice(0, room), h: 0 }));
          const left = rest.list.slice(room), rn = rest.twoCol ? Math.ceil(left.length / 2) : left.length;
          rest = Object.assign({}, rest, { list: left, h: (rest.c ? 70 : 10) + rn * 56 + 30 });
        }
        pages.push(page); page = []; used = 0;
        if (!rest.list.length) break;
      }
      if (rest.list.length) { page.push(rest); used += rest.h; }
    });
    if (page.length) pages.push(page);
    pages.forEach((p, pi) => {
      const [cv, ctx] = boardBase(W, H);
      let y = boardTitle(ctx, pg.en, pg.ja, pi, pages.length);
      p.forEach(b => {
        if (b.c) {
          ctx.fillStyle = C.accent; ctx.font = "bold 38px " + SANS; ctx.fillText(b.c.replace(/^飲み放題/, ""), 110, y + 30);
          ctx.fillStyle = C.line; ctx.fillRect(110, y + 46, 860, 2); y += 70;
        } else y += 10;
        b.list.forEach((it, k) => {
          const colX = b.twoCol ? (k % 2 ? 560 : 110) : 110, row = b.twoCol ? Math.floor(k / 2) : k, yy = y + row * 56 + 36;
          ctx.fillStyle = C.text; ctx.font = "38px " + SERIF;
          let nm = it.name; const maxW = b.twoCol ? 400 : (it.price ? 640 : 860);
          while (ctx.measureText(nm).width > maxW && nm.length > 2) nm = nm.slice(0, -1);
          ctx.fillText(nm + (nm !== it.name ? "…" : ""), colX, yy);
          if (it.price && !b.twoCol) {
            const nw = ctx.measureText(nm).width; ctx.font = "bold 38px " + SERIF; const pw = ctx.measureText(it.price).width;
            ctx.strokeStyle = "rgba(160,101,43,.45)"; ctx.setLineDash([3, 9]); ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(colX + nw + 16, yy - 10); ctx.lineTo(970 - pw - 16, yy - 10); ctx.stroke(); ctx.setLineDash([]);
            ctx.fillStyle = "#8A4B22"; ctx.textAlign = "right"; ctx.fillText(it.price, 970, yy); ctx.textAlign = "left";
          }
        });
        y += (b.twoCol ? Math.ceil(b.list.length / 2) : b.list.length) * 56 + 30;
      });
      centerText(ctx, "Café & Bar Sereness", H - 90, "italic 36px Georgia," + SERIF, "#8A6A50");
      out.push(cv);
    });
  });
  return out;
}

/* ---------- Googleの投稿用（横長 1200×900） ---------- */
const GBP_PHOTO = {
  price:  "店内やカウンターの雰囲気（ドリンクを手前に）。横長で撮るか、下の「Google用の画像を作る」を使う",
  sweets: "フルーツサンドの断面・ホットサンド・コーヒーを横長で。実際の料理の写真がいちばん反応がよいです",
  style:  "ボードゲームやグラスで乾杯する手元（お客さんの顔は写さないか、許可を取って）",
  notice: "お店の入口や灯り、コーヒー。営業日の文字は画像より文で伝えるのがおすすめ",
  free:   "伝えたいものがよく分かる写真を横長で1枚"
};
function slidesGbp() {
  const W = 1200, H = 900, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = "#3E2E27"; ctx.fillRect(0, 0, W, H);
  if (cafePhoto) { const sc = Math.max(W / cafePhoto.width, H / cafePhoto.height), iw = cafePhoto.width * sc, ih = cafePhoto.height * sc; ctx.globalAlpha = 0.85; ctx.drawImage(cafePhoto, (W - iw) / 2, (H - ih) / 2 - 40, iw, ih); ctx.globalAlpha = 1; }
  const g = ctx.createLinearGradient(0, H, 0, H * 0.35); g.addColorStop(0, "rgba(45,30,22,.94)"); g.addColorStop(1, "rgba(45,30,22,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // 今の話題の題名（場所の言葉は外して短く）
  const parts = String($("blogTitle").value || "").split("｜").map(x => x.trim()).filter(Boolean);
  let title = parts.find(x => !/^秋田(市川反)?の/.test(x)) || parts[0] || "Café & Bar Sereness";
  title = title.replace(/（.*?）$/, "");
  ctx.fillStyle = "#EBCB92"; ctx.font = "italic 44px Georgia," + SERIF; ctx.fillText("Café & Bar Sereness", 70, H - 250);
  ctx.fillStyle = "#FFF7EE"; let fs = 76; ctx.font = "bold " + fs + "px " + SERIF;
  while (ctx.measureText(title).width > W - 140 && fs > 48) { fs -= 4; ctx.font = "bold " + fs + "px " + SERIF; }
  const lines = wrap(ctx, title, W - 140).slice(0, 2);
  lines.forEach((l, i) => ctx.fillText(l, 70, H - 160 + (i - lines.length + 1) * (fs + 14)));
  ctx.fillStyle = "#F3DFC6"; ctx.font = "34px " + SANS; ctx.fillText("秋田市川反の夜カフェ｜19:00〜（金・土・祝前日は3:00まで）", 70, H - 70);
  return [cv];
}

/* ---------- Instagram ハイライトのカバー（1080×1920・まん中に丸いアイコン） ---------- */
const HL_ICONS = [
  ["店舗紹介", "M38 74l14-32h96l14 32z|M38 74c0 10 15 10 15 0c0 10 16 10 16 0c0 10 15 10 15 0c0 10 16 10 16 0c0 10 15 10 15 0c0 10 16 10 16 0c0 10 15 10 15 0|M48 84v74h104V84|M88 158v-44h24v44|M60 100h18v18H60z|M122 100h18v18h-18z|M40 158h120"],
  ["料金",   "M100 38a62 62 0 1 1 0 124a62 62 0 1 1 0-124z|M76 66l24 34 24-34M100 100v44M78 108h44M78 126h44"],
  ["メニュー", "M58 40h84a8 8 0 0 1 8 8v104a8 8 0 0 1-8 8H58a8 8 0 0 1-8-8V48a8 8 0 0 1 8-8z|M72 70h56M72 96h56M72 122h36"],
  ["営業日", "M54 52h92a10 10 0 0 1 10 10v84a10 10 0 0 1-10 10H54a10 10 0 0 1-10-10V62a10 10 0 0 1 10-10z|M44 84h112M74 38v28M126 38v28|M72 110h4M98 110h4M124 110h4M72 134h4M98 134h4"],
  ["アクセス", "M100 164s-48-50-48-86a48 48 0 0 1 96 0c0 36-48 86-48 86z|M100 61a17 17 0 1 1 0 34a17 17 0 1 1 0-34z"],
  ["楽しみ方", "M52 76h72v38a26 26 0 0 1-26 26H78a26 26 0 0 1-26-26z|M124 86h10a16 16 0 0 1 0 32h-10|M74 34c-6 8 6 14 0 24M98 34c-6 8 6 14 0 24|M46 158h96"],
  ["ボードゲーム", "M44 74h64a8 8 0 0 1 8 8v64a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8V82a8 8 0 0 1 8-8z|M58 96h2M92 96h2M75 113h2M58 130h2M92 130h2|M118 58l44 12a8 8 0 0 1 6 10l-12 44a8 8 0 0 1-10 6l-30-8|M140 84h2M150 108h2"],
  ["キャンペーン", "M46 86h108v24H46z|M54 110h92v50H54z|M100 86v74|M100 86c-10-24-40-30-40-12 0 10 22 12 40 12zM100 86c10-24 40-30 40-12 0 10-22 12-40 12z"],
  ["イベント", "M100 36l14 36 38 2-30 24 10 37-32-21-32 21 10-37-30-24 38-2z"],
  ["その他", "M60 100h4M98 100h4M136 100h4|M100 30a70 70 0 1 1 0 140a70 70 0 1 1 0-140z"]
];
function slidesHighlight(light) {
  return HL_ICONS.map(([label, d]) => {
    const W = 1080, H = 1920, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const ctx = cv.getContext("2d");
    const g = ctx.createRadialGradient(540, 860, 60, 540, 960, 1100);
    if (light) { g.addColorStop(0, "#FFF9F1"); g.addColorStop(0.6, "#F6EADB"); g.addColorStop(1, "#EAD9C2"); }
    else { g.addColorStop(0, "#7A6158"); g.addColorStop(0.55, "#5E4A42"); g.addColorStop(1, "#4E3E37"); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const line = light ? "#6A4A3A" : "#FFF7EE", ring = light ? "rgba(185,133,67,.85)" : "rgba(220,197,144,.8)";
    ctx.strokeStyle = ring; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(540, 960, 450, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = light ? "rgba(185,133,67,.15)" : "rgba(220,197,144,.12)"; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(540, 960, 425, 0, Math.PI * 2); ctx.stroke();
    ctx.save(); ctx.translate(540 - 260, 960 - 260); ctx.scale(2.6, 2.6);
    ctx.strokeStyle = line; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.lineJoin = "round";
    d.split("|").forEach(p => ctx.stroke(new Path2D(p)));
    ctx.restore();
    cv.dataset.label = label;
    return cv;
  });
}

/* ---------- 画像と一緒に投稿する文 ---------- */
function calCaption(offset, story) {
  const now = new Date(), first = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const y0 = first.getFullYear(), m0 = first.getMonth(), days = new Date(y0, m0 + 1, 0).getDate();
  const off = [], special = [], events = [];
  for (let n = 1; n <= days; n++) {
    const d = new Date(y0, m0, n), info = dayInfo(d), e = ((DATA && DATA.calendar) || []).find(x => x.date === ymd(d));
    const lab = (m0 + 1) + "/" + n + "（" + WD[d.getDay()] + "）";
    if (info.kind === "closed" && !(d.getDay() === 3 && info.label === "定休日")) {
      const note = e && e.note && !/^定休日$/.test(e.note) ? " " + e.note : "", p = off[off.length - 1];
      if (p && p.note === note && p.end === n - 1) { p.end = n; p.endLab = lab; } else off.push({ start: n, end: n, lab, endLab: lab, note });
    }
    if (info.kind === "open" && d.getDay() === 3) special.push(lab + " " + info.label.replace("〜", "19:00〜") + " 水曜ですが営業します");
    if (info.kind === "special") special.push(lab + " " + (info.label === "貸切" ? "貸切 " + (info.sub || "").replace(/~/g, "〜") : "短縮営業 " + info.label.replace("〜", "19:00〜")));
    if (info.kind === "event") events.push(lab + " " + (e && e.note ? String(e.note).replace(/~/g, "〜") : "イベント"));
  }
  // 続けてのお休みを「12/31（木）〜1/3（日）」のようにまとめる
  const m = (m0 + 1) + "月";
  const lines = [];
  lines.push(story ? "🗓 " + m + "の営業日です" : "🗓 " + m + "の営業日");
  lines.push("");
  lines.push("【定休日】毎週水曜日");
  if (off.length) lines.push("【お休み】\n" + off.map(o => (o.start === o.end ? o.lab : o.lab + "〜" + o.endLab.replace(/^\d+\//, "")) + o.note).join("\n"));
  if (special.length) lines.push("【いつもと違う日】\n" + special.join("\n"));
  if (events.length) lines.push("【イベント】\n" + events.join("\n"));
  lines.push("");
  lines.push("🕖 月〜木・日 19:00〜1:00／金・土・祝前日 19:00〜3:00");
  if (story) { lines.push("", "保存しておくと便利です📌"); return lines.join("\n"); }
  lines.push("📍 " + SHOP.address, "", "来店前に【保存】しておくと便利です📌", "ご予約はプロフィールのリンク・DMから。", "", SHOP.tags + " #営業日 #" + m + "の営業日 " + SEASON[m0].tags);
  return lines.join("\n");
}
function menuCaption(full) {
  const pick = f => menuOf(f).slice(0, 3).map(i => i.name + " " + i.price).join("\n");
  const lim = pick(i => i.timeMode === "sweets" && /限定/.test(i.category));
  const sand = pick(i => i.timeMode === "sweets" && i.category === "フルーツサンド");
  const hot = pick(i => i.category === "ホットサンド");
  const L = [full ? "📖 セレネスのメニュー表" : "🍓 夜カフェのスイーツ＆フード", "", "スライドして、メニューをチェックしてください👉", ""];
  if (lim) L.push("✨ 限定メニュー\n" + lim, "");
  if (sand) L.push("🍓 フルーツサンド\n" + sand, "");
  if (hot) L.push("🥪 焼きたてホットサンド\n" + hot, "");
  if (full) L.push("☕ Cafe Plan・🍸 飲み放題・単品ドリンクのメニューも載せています。", "");
  L.push("お酒を飲まない方も、おひとり様も大歓迎です☕️", "メニュー・料金はプロフィールのリンクからも見られます。", "", "🕖 " + SHOP.hours, "📍 " + SHOP.address, "", SHOP.tags + " #秋田スイーツ #メニュー " + season().tags);
  return L.join("\n");
}
const CAPTIONS = {
  gbp: () => $("gbpBody").value,
  cal: () => calCaption(0, false), calNext: () => calCaption(1, false), calStory: () => calCaption(0, true),
  board: () => menuCaption(true), menu: () => menuCaption(false)
};

/* ---------- メニュー表：公開しているメニューのページを「印刷と同じ形」で写して、投稿用の画像にする ---------- */
function loadH2C() {
  if (window.html2canvas) return Promise.resolve();
  return new Promise((res, rej) => { const sc = document.createElement("script"); sc.src = "vendor/html2canvas.min.js"; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); });
}
const BURST_PTS = "50,0 57.1,9.6 67.1,3 70.5,14.5 82.1,11.7 81.4,23.6 93.3,25 88.5,36 99.2,41.3 91,50 99.2,58.7 88.5,64 93.3,75 81.4,76.4 82.1,88.3 70.5,85.5 67.1,97 57.1,90.4 50,100 42.9,90.4 32.9,97 29.5,85.5 17.9,88.3 18.6,76.4 6.7,75 11.5,64 0.8,58.7 9,50 0.8,41.3 11.5,36 6.7,25 18.6,23.6 17.9,11.7 29.5,14.5 32.9,3 42.9,9.6";
async function capturePage(page, label) {
  const fr = document.createElement("iframe");
  fr.style.cssText = "position:fixed;left:-30000px;top:0;width:2100px;height:3000px;border:0;visibility:hidden";
  fr.src = page + "?hidePrint=true&cap=" + Date.now();
  document.body.appendChild(fr);
  try {
    await new Promise(r => { fr.onload = r; setTimeout(r, 8000); });
    const w = fr.contentWindow, d = fr.contentDocument;
    // メニューが表示されるまで待つ
    for (let i = 0; i < 60 && !d.querySelector(".item"); i++) await new Promise(r => setTimeout(r, 100));
    await new Promise(r => setTimeout(r, 300));
    // 写真：Google ドライブの写真を、画像として写せる形のURLにする
    const imgs = [...d.querySelectorAll("img")];
    imgs.forEach(im => {
      const m = (im.getAttribute("src") || "").match(/drive\.google\.com.*?[?&/](?:id=|d\/)([-\w]{20,})/) || (im.getAttribute("src") || "").match(/([-\w]{25,})/);
      if (m && /drive\.google|googleusercontent/.test(im.src)) { im.crossOrigin = "anonymous"; im.loading = "eager"; im.src = "https://lh3.googleusercontent.com/d/" + m[1] + "=w240"; }
    });
    await Promise.race([Promise.all(imgs.map(im => im.complete ? 0 : new Promise(r => { im.onload = r; im.onerror = r; }))), new Promise(r => setTimeout(r, 5000))]);
    // おすすめ・人気のギザギザ（clip-path）は写せないので、同じ形の絵（PNG）にかえる
    d.querySelectorAll(".mb-burst").forEach(bu => {
      const t = bu.textContent.trim(), osu = bu.classList.contains("mb-b-osusume");
      const c = document.createElement("canvas"); c.width = c.height = 200; const x = c.getContext("2d");
      const pts = BURST_PTS.split(" ").map(q => q.split(",").map(Number));
      const g = x.createRadialGradient(80, 70, 10, 100, 100, 110);
      if (osu) { g.addColorStop(0, "#ff5a4a"); g.addColorStop(0.7, "#c4170c"); } else { g.addColorStop(0, "#ffd34d"); g.addColorStop(0.7, "#e08a00"); }
      x.beginPath(); pts.forEach(([px, py], i) => i ? x.lineTo(px * 2, py * 2) : x.moveTo(px * 2, py * 2)); x.closePath(); x.fillStyle = g; x.fill();
      x.fillStyle = osu ? "#fff" : "#5a2a00"; x.font = "800 " + (t.length > 3 ? 38 : 46) + "px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, 100, 104);
      const im = d.createElement("img"); im.src = c.toDataURL("image/png"); im.style.cssText = "width:100%;height:100%;display:block";
      bu.innerHTML = ""; bu.appendChild(im);
    });
    // 印刷と同じ形にする（A4の縦横比・2列）。縮小（zoom）は外して、そのままの大きさで写す
    w.dispatchEvent(new w.Event("beforeprint"));
    const p = d.querySelector(".menu-paper");
    p.style.setProperty("--print-scale", "1"); p.style.zoom = "1";
    await new Promise(r => setTimeout(r, 200));
    // 見出しのリボン（SVG を縦横いっぱいに伸ばした背景）は、そのままだと形がくずれるので、同じ大きさの絵（PNG）にしておく
    const hd = d.querySelector(".header");
    if (hd && hd.offsetWidth) {
      const rib = await new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = "img/ribbon.svg"; });
      if (rib) {
        const c = document.createElement("canvas"), k = 2; c.width = hd.offsetWidth * k; c.height = hd.offsetHeight * k;
        c.getContext("2d").drawImage(rib, 0, 0, c.width, c.height);
        hd.style.background = "url(" + c.toDataURL("image/png") + ") center / 100% 100% no-repeat";
      }
    }
    await loadH2C();
    const shot = await window.html2canvas(p, { useCORS: true, allowTaint: false, backgroundColor: "#2b1f18", scale: Math.min(2, 2000 / p.offsetHeight), logging: false, windowWidth: 2100 });
    // 投稿の縦長（1080×1350）に、まわりを焦げ茶で囲んでおさめる
    const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const ctx = cv.getContext("2d"); ctx.fillStyle = "#2b1f18"; ctx.fillRect(0, 0, W, H);
    const sc = Math.min((W - 40) / shot.width, (H - 40) / shot.height), dw = shot.width * sc, dh = shot.height * sc;
    ctx.imageSmoothingQuality = "high"; ctx.drawImage(shot, (W - dw) / 2, (H - dh) / 2, dw, dh);
    cv.dataset.label = label;
    return cv;
  } finally { fr.remove(); }
}
async function slidesMenuBoardPrint() {
  const pages = [["menu_food.html", "フード＆スイーツ"], ["menu_cafe.html", "Cafe Plan"], ["menu_drink.html", "飲み放題"], ["menu_drink_premium.html", "単品ドリンク"]];
  const out = [];
  for (const [pg, lb] of pages) { try { out.push(await capturePage(pg, lb)); } catch (e) { console.error(e); } }
  return out.length ? out : slidesMenuBoard();
}

/* ===== 画像の文字を直す =====
   画像を作るときに描いた文字を全部ひろっておき、1行ずつ書きかえられるようにする。
   書きかえは種類ごとにこのスマホに保存して、次に同じ画像を作るときも使う。
   長くなった文字は、画像からはみ出さないように少し細くして入れる。 */
const TXT_KEY = "postTool_textEdits";
function loadTxtEdits() { try { return JSON.parse(localStorage.getItem(TXT_KEY) || "{}"); } catch (e) { return {}; } }
function saveTxtEdits(o) { try { localStorage.setItem(TXT_KEY, JSON.stringify(o)); } catch (e) {} }
async function withTextEdits(kind, make) {
  const edits = loadTxtEdits()[kind] || {}, seen = [];
  const proto = CanvasRenderingContext2D.prototype, orig = proto.fillText;
  proto.fillText = function (text, x, y, maxW) {
    const t = String(text);
    if (t.trim() && !seen.includes(t)) seen.push(t);
    if (!Object.prototype.hasOwnProperty.call(edits, t)) return maxW === undefined ? orig.call(this, text, x, y) : orig.call(this, text, x, y, maxW);
    const nt = edits[t]; if (!nt) return;   // 空にしたら消す
    const W = this.canvas.width, al = this.textAlign;
    const room = al === "center" ? 2 * Math.min(x, W - x) - 60 : al === "right" || al === "end" ? x - 40 : W - x - 40;
    const wOld = this.measureText(t).width, wNew = this.measureText(nt).width;
    let lim = Math.max(wOld, Math.min(wNew, room)); if (maxW !== undefined) lim = Math.min(lim, Math.max(maxW, wOld));
    return wNew > lim ? orig.call(this, nt, x, y, lim) : orig.call(this, nt, x, y);
  };
  try { return { cvs: await make(), seen }; } finally { proto.fillText = orig; }
}
function textEditor(kind, seen) {
  const all = loadTxtEdits(), mine = all[kind] || {};
  const list = seen;   // 料金の数字も直せるように、全部出す
  const wrap = document.createElement("details"); wrap.className = "txtEdit";
  const n = Object.keys(mine).length;
  wrap.innerHTML = '<summary>✏️ 画像の文字を直す' + (n ? '（' + n + 'か所 直しています）' : '') + '</summary><p class="hint">直したい行を書きかえて「この文字で作り直す」。空にすると、その文字は消えます。直した内容は次に作るときも使われます。</p>';
  const rows = document.createElement("div"); rows.className = "txtRows";
  list.forEach(t => {
    const r = document.createElement("div"); r.className = "txtRow" + (Object.prototype.hasOwnProperty.call(mine, t) ? " changed" : "");
    const inp = document.createElement("input"); inp.value = Object.prototype.hasOwnProperty.call(mine, t) ? mine[t] : t; inp.dataset.orig = t; inp.placeholder = "（消す）";
    inp.oninput = () => r.classList.toggle("changed", inp.value !== t);
    const back = document.createElement("button"); back.type = "button"; back.className = "txtBack"; back.textContent = "↺"; back.title = "もとの文字に戻す";
    back.onclick = () => { inp.value = t; r.classList.remove("changed"); };
    r.appendChild(inp); r.appendChild(back); rows.appendChild(r);
  });
  wrap.appendChild(rows);
  const row = document.createElement("div"); row.className = "row";
  const go = document.createElement("button"); go.type = "button"; go.className = "btn main"; go.textContent = "この文字で作り直す";
  go.onclick = () => {
    const ed = {};
    rows.querySelectorAll("input").forEach(i => { if (i.value !== i.dataset.orig) ed[i.dataset.orig] = i.value; });
    // 今回の画像に出てこなかった、前の直し（ほかの日のメニューなど）も残しておく
    Object.keys(mine).forEach(k => { if (!list.includes(k)) ed[k] = mine[k]; });
    const a = loadTxtEdits(); if (Object.keys(ed).length) a[kind] = ed; else delete a[kind]; saveTxtEdits(a);
    makeImages(kind, true);
  };
  const reset = document.createElement("button"); reset.type = "button"; reset.className = "btn"; reset.textContent = "ぜんぶ元に戻す";
  reset.onclick = () => { if (!confirm("この画像の文字の直しを、ぜんぶ元に戻しますか？")) return; const a = loadTxtEdits(); delete a[kind]; saveTxtEdits(a); makeImages(kind, true); };
  row.appendChild(go); if (n) row.appendChild(reset); wrap.appendChild(row);
  return wrap;
}

/* ===== 日付と営業時間を画像に入れる =====
   日付（曜日つき）と「19:00〜1:00」を選んでおくと、作る画像の上に帯で入る。
   入れる・入れないと時間は、このスマホにおぼえておく（日付は毎回「今日」から）。 */
const DH_KEY = "postTool_dateHours";
const DH = (() => { try { return JSON.parse(localStorage.getItem(DH_KEY) || "{}"); } catch (e) { return {}; } })();
function dhSave() { try { localStorage.setItem(DH_KEY, JSON.stringify({ on: DH.on })); } catch (e) {} }
function dhBizDay() { const d = new Date(); if (d.getHours() < 6) d.setDate(d.getDate() - 1); return d; }
function dhParse(v) { const [y, m, d] = String(v).split("-").map(Number); return new Date(y, m - 1, d); }
function dhDefault(d) {   // カレンダーに時間が書いてあればそれ、なければ 金・土は3時まで
  const cal = (typeof DATA !== "undefined" && DATA && DATA.calendar) || [], e = cal.find(x => x.date === ymd(d));
  // 営業時間として書いてあるのは「通常営業」「短縮営業」のメモだけ（貸切・イベントの時間は別もの）
  const m = e && /営業/.test(e.type || "") && String(e.note || "").match(/(\d{1,2}):(\d{2})\s*[〜~～-]\s*(\d{1,2}):(\d{2})/);
  if (m) return [(+m[1] % 24) + ":" + m[2], (+m[3] % 24) + ":" + m[4], e];   // 25:00 → 1:00
  return ["19:00", (d.getDay() === 5 || d.getDay() === 6) ? "3:00" : "1:00", e];
}
function dhText() {
  const d = dhParse($("dhDate").value);
  return (d.getMonth() + 1) + "/" + d.getDate() + "（" + WD[d.getDay()] + "）  " + $("dhFrom").value + "〜" + $("dhTo").value + " 営業";
}
function dhStamp(cvs) {
  cvs.forEach(cv => {
    const ctx = cv.getContext("2d"), W = cv.width, s = W / 1080, t = dhText();
    ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "bold " + Math.round(40 * s) + "px " + SANS;
    const w = Math.min(W - 80 * s, ctx.measureText(t).width + 80 * s), h = 76 * s, x = (W - w) / 2, y = 36 * s;
    ctx.fillStyle = "rgba(40,26,20,.78)"; ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, h / 2); else ctx.rect(x, y, w, h);
    ctx.fill(); ctx.strokeStyle = "rgba(235,203,146,.9)"; ctx.lineWidth = 2 * s; ctx.stroke();
    ctx.fillStyle = "#F5DDB0"; ctx.fillText(t, W / 2, y + h / 2 + 2 * s, w - 40 * s);
    ctx.restore();
  });
}
(function dhSetup() {
  if (!$("dhBox")) return;
  const times = (a, b) => { const o = []; for (let m = a; m <= b; m += 30) { const h = Math.floor(m / 60) % 24; o.push(h + ":" + String(m % 60).padStart(2, "0")); } return o; };
  const fill = (sel, list) => { sel.innerHTML = list.map(t => '<option>' + t + '</option>').join(""); };
  fill($("dhFrom"), times(10 * 60, 23 * 60 + 30)); fill($("dhTo"), times(19 * 60, 30 * 60));
  const setSel = (sel, v) => { if (![...sel.options].some(o => o.value === v)) sel.insertAdjacentHTML("beforeend", "<option>" + v + "</option>"); sel.value = v; };
  const sum = () => { $("dhSum").textContent = $("dhOn").checked ? "（" + dhText().replace(" 営業", "") + "）" : "（入れない）"; };
  const byDate = () => {
    const d = dhParse($("dhDate").value), [f, t, e] = dhDefault(d);
    $("dhWd").textContent = "（" + WD[d.getDay()] + "）";
    setSel($("dhFrom"), f); setSel($("dhTo"), t);
    const closed = (e && e.type === "休業日") || (!e && d.getDay() === 3);
    $("dhHint").textContent = closed ? "※ この日はカレンダーではお休みになっています" : (e && e.type === "貸切" ? "※ この日は貸切があります：" + (e.note || "") : "");
    sum();
  };
  $("dhDate").value = ymd(dhBizDay()); $("dhOn").checked = !!DH.on;
  let touched = false;
  $("dhDate").onchange = () => { touched = false; byDate(); };
  $("dhFrom").onchange = $("dhTo").onchange = () => { touched = true; sum(); };
  // カレンダーはあとから読みこまれるので、ひらいたときに時間を合わせ直す
  $("dhBox").addEventListener("toggle", () => { if ($("dhBox").open && !touched) byDate(); });
  $("dhOn").onchange = () => { DH.on = $("dhOn").checked; dhSave(); sum(); };
  byDate();
})();

async function makeImages(kind, reopenEdit) {
  const box = $("imgOut"); box.innerHTML = '<p class="hint">画像を作っています…</p>';
  await loadCafePhoto(kind);
  const usedPhoto = (SOZAI.find(x => x.k === photoKeyFor(kind)) || SOZAI[0]).label;
  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  const MAKERS = { hlDark: () => slidesHighlight(false), hlLight: () => slidesHighlight(true), gbp: slidesGbp, price: slidesPrice, menu: slidesMenu, post: () => slidesSchedule(false), story: () => slidesSchedule(true),
    today: slidesToday, limited: slidesLimited, faq: slidesFaq, point: slidesPoint, season: slidesSeason, event: slidesEvent,
    free: () => slidesFree(false), freeStory: () => slidesFree(true),
    cal: () => slidesCalendar(0, false), calNext: () => slidesCalendar(1, false), calStory: () => slidesCalendar(0, true), board: slidesMenuBoard,
    cp: () => slidesCampaign(false), cpStory: () => slidesCampaign(true),
    lineCp: () => window.slidesLineCp(), lineEv: () => window.slidesLineEv() };
  const { cvs, seen } = await withTextEdits(kind, () => (MAKERS[kind] || slidesPrice)());
  if ($("dhOn") && $("dhOn").checked && kind !== "today") dhStamp(cvs);   // 「今夜の営業」は画像の中に入る
  const blobs = await Promise.all(cvs.map(c => new Promise(r => c.toBlob(r, "image/png"))));
  const files = blobs.map((b, i) => new File([b], "sereness-" + kind + "-" + (cvs[i].dataset.label || (i + 1)) + ".png", { type: "image/png" }));
  box.innerHTML = "";
  const grid = document.createElement("div"); grid.className = "imgGrid";
  // 1枚ずつ保存：スマホは「画像を保存」の画面（写真に入る）、パソコンはダウンロード
  async function saveOne(f) {
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      try { await navigator.share({ files: [f] }); return; } catch (e) { if (e && e.name === "AbortError") return; }
    }
    const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
  }
  files.forEach((f, i) => {
    const url = URL.createObjectURL(f);
    const cell = document.createElement("div"); cell.className = "imgCell";
    const im = document.createElement("img"); im.src = url; im.alt = (i + 1) + "枚目"; cell.appendChild(im);   // 画像を長押し →「写真に追加」でも保存できる
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "imgSave"; bt.textContent = cvs[i].dataset.label ? "「" + cvs[i].dataset.label + "」を保存" : (files.length > 1 ? (i + 1) + "枚目を" : "") + "保存";
    bt.onclick = () => saveOne(f); cell.appendChild(bt); grid.appendChild(cell);
  });
  box.appendChild(grid);
  if (seen.length) { const te = textEditor(kind, seen); if (reopenEdit) te.open = true; box.appendChild(te); }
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
  hint.textContent = "「保存」→「画像を保存」で写真に入ります。画像を長押しして「写真に追加」でも保存できます。" + (["price","point","menu","limited","today","season","faq","gbp","free","freeStory"].includes(kind) ? "（背景の写真：" + usedPhoto + "）" : "");
  box.appendChild(hint);
  if (CAPTIONS[kind]) {
    const wrapEl = document.createElement("div"); wrapEl.className = "capBox";
    wrapEl.innerHTML = '<p class="imgGroup" style="margin-top:10px">この画像と一緒に' + (kind.startsWith("line") ? "LINEで送る文（画像のあとにテキストを追加）" : "投稿する文") + (kind === "calStory" ? "（ストーリーズに文字で入れる場合）" : "") + '</p>';
    const ta = document.createElement("textarea"); ta.rows = 7; ta.value = CAPTIONS[kind](); wrapEl.appendChild(ta); if (window.tplCaption) tplCaption(kind, ta, CAPTIONS[kind]);
    const r2 = document.createElement("div"); r2.className = "row";
    const cp = document.createElement("button"); cp.className = "btn"; cp.textContent = "文をコピー";
    cp.onclick = () => { (navigator.clipboard ? navigator.clipboard.writeText(ta.value) : Promise.reject()).then(() => toast("コピーしました"), () => { ta.select(); document.execCommand("copy"); toast("コピーしました"); }); };
    const ig = document.createElement("a"); ig.className = "btn"; ig.target = "_blank"; ig.rel = "noopener";
    if (kind === "gbp") { ig.href = "https://www.google.com/search?q=" + encodeURIComponent("Cafe & Bar Sereness 秋田市大町"); ig.textContent = "プロフィールを開く"; }
    else if (kind.startsWith("line")) { ig.href = "https://manager.line.biz/"; ig.textContent = "LINEの管理画面を開く"; }
    else { ig.href = "https://www.instagram.com/"; ig.textContent = "Instagramを開く"; }
    const cnt = document.createElement("span"); cnt.className = "count"; const upd = () => cnt.textContent = ta.value.length + " / " + (kind === "gbp" ? "1500" : kind.startsWith("line") ? "500" : "2200") + "字"; ta.oninput = upd; upd();
    r2.appendChild(cp); r2.appendChild(ig); r2.appendChild(cnt); wrapEl.appendChild(r2);
    box.appendChild(wrapEl);
  }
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
// 月ごとの数字を折れ線グラフに
let chartKey = "igReach";
try { chartKey = localStorage.getItem("postTool_chartKey") || "igReach"; } catch (e) {}
function renderChart(recsAsc) {
  const box = $("recChart"); if (!box) return;
  const f = REC_FIELDS.find(x => x[0] === chartKey) || REC_FIELDS[0];
  const pts = recsAsc.filter(r => r[f[0]] !== "" && r[f[0]] != null).map(r => ({ m: r.month, v: Number(r[f[0]]) || 0, a: r.angles || monthAngles(r.month) }));
  const sel = '<select id="chartSel" class="chartSel">' + REC_FIELDS.map(([k, l]) => '<option value="' + k + '"' + (k === f[0] ? " selected" : "") + ">" + l + "</option>").join("") + "</select>";
  if (pts.length < 1) { box.innerHTML = sel + '<p class="hint">この数字の記録がまだありません。</p>'; }
  else {
    const W = 340, H = 180, L = 40, R = 14, T = 22, B = 30;
    const max = Math.max.apply(null, pts.map(p => p.v)) || 1, min = 0;
    const x = i => pts.length === 1 ? (L + (W - L - R) / 2) : L + i * (W - L - R) / (pts.length - 1);
    const y = v => T + (H - T - B) * (1 - (v - min) / (max - min || 1));
    const best = pts.reduce((a, b) => b.v > a.v ? b : a, pts[0]);
    let svg = '<svg viewBox="0 0 ' + W + " " + H + '" class="chartSvg" role="img" aria-label="' + f[1] + 'のグラフ">';
    [0, 0.5, 1].forEach(r => { const yy = T + (H - T - B) * (1 - r); svg += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + yy + '" y2="' + yy + '" stroke="#EAD9C2" stroke-width="1"/><text x="' + (L - 6) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="10" fill="#8A6A55">' + Math.round(max * r).toLocaleString() + "</text>"; });
    if (pts.length > 1) svg += '<polyline fill="none" stroke="#A0652B" stroke-width="2.5" stroke-linejoin="round" points="' + pts.map((p, i) => x(i) + "," + y(p.v)).join(" ") + '"/>';
    pts.forEach((p, i) => {
      const isBest = p === best;
      svg += '<circle cx="' + x(i) + '" cy="' + y(p.v) + '" r="' + (isBest ? 5.5 : 4) + '" fill="' + (isBest ? "#E08A00" : "#A0652B") + '"><title>' + p.m + "：" + p.v.toLocaleString() + "（" + p.a + "）</title></circle>";
      svg += '<text x="' + x(i) + '" y="' + (y(p.v) - 9) + '" text-anchor="middle" font-size="10" fill="#4A3226" font-weight="700">' + p.v.toLocaleString() + "</text>";
      svg += '<text x="' + x(i) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="10" fill="#8A6A55">' + Number(p.m.split("-")[1]) + "月</text>";
    });
    svg += "</svg>";
    box.innerHTML = sel + svg + '<p class="hint" style="margin:2px 0 0">いちばん多い月：<b>' + Number(best.m.split("-")[1]) + "月（" + best.v.toLocaleString() + "）</b>　切り口：" + best.a + "</p>";
  }
  $("chartSel").onchange = e => { chartKey = e.target.value; try { localStorage.setItem("postTool_chartKey", chartKey); } catch (er) {} renderChart(recsAsc); };
}
function renderRecs() {
  const recs = loadRecs().sort((a, b) => a.month < b.month ? 1 : -1);
  const t = $("recTable");
  renderChart(recs.slice().reverse());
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


/* ===================== ブログを SEO 向けに整える ===================== */
// 話題ごとの「狙う検索の言葉」（題名と、本文のはじめに入れる）
const SEO_KW = {
  price:  { kw: "秋田 夜カフェ 料金", must: ["秋田", "夜カフェ", "料金|円"], lead: "秋田市川反の夜カフェ「Café & Bar Sereness（セレネス）」の料金を、はじめての方にもわかりやすくご紹介します。" },
  sweets: { kw: "秋田 スイーツ 夜",   must: ["秋田", "スイーツ|フード|ホットサンド|軽食|メニュー"],       lead: "秋田市川反で、夜でもスイーツや軽食を楽しめる夜カフェ「Café & Bar Sereness（セレネス）」のメニューをご紹介します。" },
  style:  { kw: "秋田 夜カフェ",      must: ["秋田", "夜カフェ"],       lead: "秋田市川反の夜カフェ「Café & Bar Sereness（セレネス）」での過ごし方をご紹介します。お酒を飲まない方も、おひとり様も楽しめるお店です。" },
  notice: { kw: "秋田 カフェ 営業日", must: ["秋田", "夜カフェ"],           lead: "秋田市川反の夜カフェ「Café & Bar Sereness（セレネス）」の営業日・営業時間のお知らせです。" },
  free:   { kw: "秋田 夜カフェ",      must: ["秋田"],                   lead: "秋田市川反の夜カフェ「Café & Bar Sereness（セレネス）」からのお知らせです。" }
};
// SEOのねらい（業態）：カフェ・飲み屋・BAR で、題名や最初の一文の言葉を変える
const SEO_TYPES = {
  cafe:    { label: "カフェ",  word: "夜カフェ", place: "秋田市川反の夜カフェ", short: "秋田の夜カフェ", must: "夜カフェ|カフェ",        kw: "秋田 夜カフェ／秋田 カフェ 夜",   genre: "夜カフェ・カフェバー" },
  izakaya: { label: "飲み屋",  word: "飲み屋",   place: "秋田市川反の飲み屋",   short: "秋田の飲み屋",   must: "飲み屋|居酒屋|飲み放題", kw: "秋田 飲み屋／秋田 飲み放題 安い", genre: "飲み屋・飲み放題のお店" },
  bar:     { label: "BAR",     word: "バー",     place: "秋田市川反のバー",     short: "秋田のバー",     must: "バー|BAR",               kw: "秋田 バー／秋田 BAR 一人",        genre: "バー（BAR）・カフェバー" }
};
let seoType = "cafe";
try { seoType = localStorage.getItem("postTool_seoType") || "cafe"; } catch (e) {}
if (!SEO_TYPES[seoType]) seoType = "cafe";
function T() { return SEO_TYPES[seoType]; }

function seoTitle(t, id) {
  let x = String(t);
  const ty = T();
  if (seoType !== "cafe") x = x.replace(/秋田市川反の夜カフェ/g, ty.place).replace(/秋田の夜カフェ/g, ty.short).replace(/夜カフェ/g, ty.word);
  if (!/秋田/.test(x)) x = x.replace(/｜Café & Bar Sereness$/, "") + "｜" + ty.place;
  else if (x.indexOf(ty.word) < 0) x = x.replace(/｜秋田市川反$/, "") + (x.length + ty.word.length < 38 ? "｜" + ty.place : "");
  return x;
}
function seoBody(body, id, title) {
  const S = SHOP, ty = T(), parts = String(title || "").split("｜").map(x => x.trim()).filter(Boolean);
  const main = parts.find(x => !/^秋田(市川反)?の/.test(x)) || parts[0] || "";
  let b = String(body);
  // はじめのあいさつを、検索の説明文になる「どこの・何の店か・何の記事か」の一文に
  const lead = ty.place + "「Café & Bar Sereness（セレネス）」です。" + (main ? "今回は「" + main + "」をご紹介します。" : "");
  b = b.replace(/^こんにちは！Café & Bar Serenessです。\n?/, lead + "\n");
  // あいさつのあとに、記事の見出しを入れる
  if (main) b = b.replace(/\n\n/, "\n\n■ " + main + "\n");
  // 文の終わりの営業時間・住所は、下の「店舗情報」にまとめる
  b = b.replace(/\n*🕖 [^\n]*\n📍 [^\n]*/g, "").replace(/\n{3,}/g, "\n\n").trim();
  b += "\n\n■ 店舗情報\n店名：Café & Bar Sereness（セレネス）\nジャンル：" + ty.genre + "\n住所：秋田県秋田市大町5-2-7 SCビル2F\n営業時間：" + S.hours.replace("（水曜定休）", "") + "\n定休日：水曜日\n電話：" + S.tel +
       "\n\n▼ 料金はこちら\n" + SITE + "menu.html\n▼ メニューはこちら\n" + SITE + "menu_food.html?t=1&w=1\n▼ WEB予約はこちら\n" + SITE + "reserve.html";
  return b;
}
function seoCheck() {
  const id = current, k0 = SEO_KW[id] || SEO_KW.free, ty = T();
  // 業態の言葉（夜カフェ／飲み屋／バー）を、検索の言葉にする
  const k = { must: k0.must.map(w => /夜カフェ/.test(w) ? ty.must : w), kw: ty.kw };
  if (!k.must.includes(ty.must)) k.must.push(ty.must);
  const t = $("blogTitle").value, b = $("blogBody").value, head = b.slice(0, 110);
  const items = [
    [t.length >= 15 && t.length <= 40, "題名の長さ：" + t.length + "字（15〜40字がおすすめ。長いと検索結果で切れます）"],
    [k.must.every(w => w.split("|").some(x => t.indexOf(x) >= 0 || b.slice(0, 200).indexOf(x) >= 0)), "検索の言葉「" + k.must.map(w => w.split("|")[0]).join("・") + "」が、題名か本文のはじめに入っている"],
    [/秋田/.test(t), "題名に「秋田」が入っている（地域で探す人に届きやすい）"],
    [ty.must.split("|").some(x => t.indexOf(x) >= 0), "題名に「" + ty.word + "」が入っている（" + ty.label + "で探す人に届きやすい）"],
    [/秋田|大町/.test(head) && /Sereness|セレネス/.test(head), "本文のはじめ（110字）に、場所とお店の名前がある（検索結果の説明文になります）"],
    [b.length >= 500, "本文の長さ：" + b.length + "字（500字以上がおすすめ）"],
    [(b.match(/^■/gm) || []).length >= 2, "見出し（■）が2つ以上ある（記事の組み立てが伝わる）"],
    [/menu(_food)?\.html|reserve\.html/.test(b), "料金・メニュー・予約のページへのリンクがある"],
    [!!(($("blogPhoto") && $("blogPhoto").files.length) || (typeof blogPick !== "undefined" && blogPick)), "写真をつけている（ブログ一覧で目立ち、画像検索にも出ます）"]
  ];
  const ok = items.filter(x => x[0]).length;
  const wasOpen = !!$("seoBox").querySelector("details[open]");
  const ngs = items.filter(x => !x[0]).map(x => x[1].split("（")[0].split("：")[0]);
  $("seoBox").innerHTML = "<details" + (wasOpen ? " open" : "") + '><summary class="seoHead">SEOチェック ' + ok + "/" + items.length + (ok === items.length ? " 👍" : "　<small style=\"font-weight:normal;color:#B9564A\">△ " + ngs.join("・") + "</small>") + "</summary>" +
    "<ul>" + items.map(([g, txt]) => '<li class="' + (g ? "ok" : "ng") + '">' + (g ? "✓ " : "△ ") + txt + "</li>").join("") + "</ul>" +
    '<p class="hint" style="margin:4px 0 0">狙う検索の言葉：「' + k.kw + "」</p></details>";
}

/* ===================== つなぎこみ ===================== */
const IMG_FOR = { price: "price", sweets: "limited", style: "today", notice: "post", free: "free" };
const _render = render;
render = function () {
  _render();
  $("blogTitle").value = seoTitle($("blogTitle").value, current);
  $("blogBody").value = seoBody($("blogBody").value, current, $("blogTitle").value);
  seoCheck();
  const o = build(current), x = reelAndStory(current, o);
  if ($("gbpPhoto")) $("gbpPhoto").textContent = "写真のおすすめ：" + (GBP_PHOTO[current] || GBP_PHOTO.free);
  // Googleの投稿のボタン：話題・切り口に合わせて「おすすめ」と「ほかの候補」を出す（つけられるのは1つ）
  (function () {
    const link = o.gbpLink || SITE, v = ANGLES[current] ? angleOf(current) : -1;
    const B = {
      reserve: { btn: "予約", url: SITE + "reserve.html", why: "WEB予約のページに進めます" },
      call:    { btn: "今すぐ電話", url: "", why: "プロフィールの電話番号にかかります" },
      price:   { btn: "詳細", url: SITE + "menu.html", why: "料金のページに進めます" },
      menu:    { btn: "詳細", url: SITE + "menu_food.html?t=1&w=1", why: "メニューのページに進めます" },
      events:  { btn: "詳細", url: SITE + "events.html", why: "イベントのページに進めます" },
      top:     { btn: "詳細", url: SITE, why: "ホームページに進めます" }
    };
    const byLink = l => /reserve\.html$/.test(l) ? "reserve" : /menu_food/.test(l) ? "menu" : /menu\.html/.test(l) ? "price" : /events/.test(l) ? "events" : "top";
    let rec = (current === "notice" && v >= 0 && v <= 2) ? "call" : byLink(link);
    const others = {
      price:  ["reserve", "call", "menu"],
      sweets: ["call", "reserve", "price"],
      style:  ["reserve", "call", "top"],
      notice: ["reserve", "top", "call"],
      free:   ["reserve", "call", "price"]
    }[current] || ["reserve", "call", "top"];
    const list = [rec].concat(others.filter(k => k !== rec)).slice(0, 3);
    const note = { call: { sweets: "（限定スイーツのお取り置きの電話に）", notice: "", price: "（料金の問い合わせに）", style: "（当日の空き状況の問い合わせに）" } };
    $("gbpLink").innerHTML = '<p class="gbpHead">ボタン（1つ選んで追加）</p>' + list.map((k, i) => {
      const x = B[k], extra = (note[k] && note[k][current]) || "";
      return '<div class="gbpOpt' + (i === 0 ? " rec" : "") + '"><div class="gbpTop">' + (i === 0 ? '<span class="gbpRec">おすすめ</span>' : '<span class="gbpAlt">ほかの候補</span>') +
        '<b class="gbpB">' + x.btn + '</b><span class="gbpWhy">' + x.why + extra + "</span></div>" +
        (x.url ? '<div class="gbpUrlRow"><span class="gbpUrl">' + x.url + '</span><button type="button" class="btn" data-gurl="' + x.url + '">URLをコピー</button></div>' : '<div class="gbpUrlRow"><span class="gbpUrl">URLはいりません</span></div>') + "</div>";
    }).join("");
    $("gbpLink").querySelectorAll("[data-gurl]").forEach(bt => bt.onclick = () => {
      const u = bt.dataset.gurl;
      (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => toast("URLをコピーしました"), () => prompt("このURLをコピーしてください", u));
    });
  })();
  $("igSeg").style.display = x ? "" : "none"; if (!x) { $("igPost").hidden = false; $("igReel").hidden = true; $("igStory").hidden = true; }
  if (x) { $("reelBody").value = x.reel; $("storyBody").value = x.story; $("formatLabel").textContent = "おすすめの形：" + x.format; }
  document.querySelectorAll("#imgKinds button").forEach(b => b.classList.toggle("on", b.dataset.kind === IMG_FOR[current]));
};
document.querySelectorAll("#imgKinds button").forEach(b => b.addEventListener("click", () => {
  document.querySelectorAll("#imgKinds button").forEach(x => x.classList.toggle("on", x === b));
  makeImages(b.dataset.kind);
}));
setupRecs();
render();

["blogTitle", "blogBody"].forEach(id => $(id).addEventListener("input", seoCheck));
$("blogPhoto").addEventListener("change", seoCheck);
seoCheck();

document.querySelectorAll("#seoType button").forEach(b => {
  b.classList.toggle("on", b.dataset.type === seoType);
  b.addEventListener("click", () => {
    seoType = b.dataset.type; try { localStorage.setItem("postTool_seoType", seoType); } catch (e) {}
    document.querySelectorAll("#seoType button").forEach(x => x.classList.toggle("on", x === b));
    render();
  });
});

/* ===================== 背景の写真の選択・素材写真の一覧 ===================== */
// 端末から追加した写真は、この端末の中（IndexedDB）に保存する。ほかの端末には出ない
const SOZAI_BASE = SOZAI.length;
const upDB = () => new Promise((res, rej) => {
  const rq = indexedDB.open("postToolPhotos", 1);
  rq.onupgradeneeded = () => rq.result.createObjectStore("photos", { keyPath: "k" });
  rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error);
});
async function upAll() {
  try { const db = await upDB(); return await new Promise(res => { const r = db.transaction("photos").objectStore("photos").getAll(); r.onsuccess = () => res(r.result || []); r.onerror = () => res([]); }); } catch (e) { return []; }
}
async function upPut(rec) { const db = await upDB(); return new Promise((res, rej) => { const t = db.transaction("photos", "readwrite"); t.objectStore("photos").put(rec); t.oncomplete = res; t.onerror = () => rej(t.error); }); }
async function upDel(k) { const db = await upDB(); return new Promise(res => { const t = db.transaction("photos", "readwrite"); t.objectStore("photos").delete(k); t.oncomplete = res; t.onerror = res; }); }
// 大きすぎる写真は長い辺 2000px に縮めて保存する（画像づくりには十分な大きさ）
function shrinkPhoto(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const m = 2000, s = Math.min(1, m / Math.max(im.width, im.height));
      const cv = document.createElement("canvas"); cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s);
      cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
      cv.toBlob(b => b ? res(b) : rej(new Error("変換できませんでした")), "image/jpeg", 0.88);
    };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error("この写真は読み込めませんでした")); };
    im.src = url;
  });
}
(function () {
  const sel = $("photoSel"), gal = $("sozaiGrid"), cnt = $("sozaiCount");
  function draw() {
    if (sel) {
      sel.innerHTML = '<option value="auto">おまかせ（話題に合わせる）</option>' + SOZAI.map(x => '<option value="' + x.k + '">' + (x.mine ? "📱 " : "") + x.label + "</option>").join("");
      if (!SOZAI.some(x => x.k === photoChoice)) photoChoice = "auto";
      sel.value = photoChoice;
    }
    if (cnt) cnt.textContent = SOZAI.length;
    if (gal) gal.innerHTML = '<label class="imgCell sozaiAdd"><input type="file" id="sozaiFile" accept="image/*" multiple hidden><span class="sozaiPlus">＋</span><span class="sozaiLabel">端末から写真を追加</span></label>' +
      SOZAI.slice(SOZAI_BASE).reverse().concat(SOZAI.slice(0, SOZAI_BASE)).map(x => '<div class="imgCell"><img src="' + x.file + '" alt="' + x.label + '" loading="lazy"><button type="button" class="imgSave" data-file="' + x.file + '" data-name="' + (x.mine ? x.k + ".jpg" : "") + '">保存</button>' +
        (x.mine ? '<button type="button" class="imgSave sozaiDel" data-del="' + x.k + '">削除</button>' : "") + '<span class="sozaiLabel">' + (x.mine ? "📱 " : "") + x.label + "</span></div>").join("");
  }
  function addRec(r) { SOZAI.push({ k: r.k, file: URL.createObjectURL(r.blob), label: r.label, mine: true }); }
  if (sel) sel.onchange = () => { photoChoice = sel.value; try { localStorage.setItem("postTool_photo", photoChoice); } catch (e) {} if (window.toast) toast("背景の写真を変えました。画像をもう一度作ってください"); };
  draw();
  upAll().then(list => { if (!list.length) return; list.sort((a, b) => a.t - b.t).forEach(addRec); try { photoChoice = localStorage.getItem("postTool_photo") || photoChoice; } catch (e) {} draw(); });
  if (!gal) return;
  gal.addEventListener("change", async e => {
    if (e.target.id !== "sozaiFile") return;
    const files = [...e.target.files]; if (!files.length) return;
    let n = 0, last = null;
    for (const f of files) {
      try {
        const blob = await shrinkPhoto(f), now = new Date();
        const rec = { k: "u" + now.getTime() + "_" + n, t: now.getTime(), blob, label: "追加した写真 " + (now.getMonth() + 1) + "/" + now.getDate() };
        await upPut(rec); addRec(rec); last = rec.k; n++;
      } catch (er) { window.toast ? toast(er.message || "写真を追加できませんでした") : alert(er.message); }
    }
    if (last) {
      photoChoice = last; try { localStorage.setItem("postTool_photo", photoChoice); } catch (er) {}
      draw(); window.toast && toast(n + "枚追加しました。背景の写真に選んであります");
    }
  });
  gal.addEventListener("click", async e => {
    const d = e.target.closest("[data-del]");
    if (d) {
      if (!confirm("この写真を消しますか？（この端末からだけ消えます）")) return;
      await upDel(d.dataset.del);
      const i = SOZAI.findIndex(x => x.k === d.dataset.del); if (i >= SOZAI_BASE) { URL.revokeObjectURL(SOZAI[i].file); SOZAI.splice(i, 1); }
      delete photoCache[d.dataset.del];
      if (photoChoice === d.dataset.del) { photoChoice = "auto"; try { localStorage.setItem("postTool_photo", "auto"); } catch (er) {} }
      draw(); return;
    }
    const b = e.target.closest("[data-file]"); if (!b) return;
    const r = await fetch(b.dataset.file), blob = await r.blob();
    const f = new File([blob], b.dataset.name || b.dataset.file.split("/").pop(), { type: blob.type || "image/webp" });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (er) { if (er && er.name === "AbortError") return; } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
  });
})();
