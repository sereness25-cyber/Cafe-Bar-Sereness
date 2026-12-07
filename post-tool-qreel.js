/* 投稿づくりツール：質問型リール（5本）のひな形
   いちばん見られたリール「秋田の夜更かしカフェ、いくらで遊べる？」と同じ「質問 → 答え」の形。
   料金・営業時間は SHOP（post-tool.html）から入れるので、料金を変えたらそちらを直す。
   台本・投稿文・表紙の画像を作れる。投稿したかどうかは、この端末に覚えておく。 */
(function () {
  const S = SHOP, $ = id => document.getElementById(id);
  const ADDR = "📍秋田市大町5-2-7 SCビル2F（川反）\n🕖19:00〜1:00（金・土・祝前日は3:00まで）／水曜定休\n📅予約・料金はプロフィールのリンクから";
  const TAGS = "#秋田カフェ #秋田市カフェ #川反 #秋田夜カフェ #夜カフェ #秋田バー #秋田飲み放題 #秋田カラオケ #秋田グルメ #セレネス";
  const num = s => String(s).replace(/^[^0-9]*/, "");            // 「時間無制限 1,100円」→「1,100円」
  const REELS = [
    { id: "solo", title: "ひとりで夜カフェ", photo: "solo",
      hook: "秋田で、ひとり夜カフェって行ける？",
      cover: ["秋田で、", "ひとり夜カフェって", "行ける？"],
      aim: "ひとりで来たい人の「入りにくさ」をなくす",
      scenes: [
        ["0〜2秒", "窓辺かカウンターの席。コーヒーが置いてある", "秋田で、ひとり夜カフェって行ける？"],
        ["2〜5秒", "カップに手を伸ばす手元", "ひとりでも、ぜんぜん大丈夫。"],
        ["5〜9秒", "本やスマホを見ながら過ごす様子（顔は映さない）", "コーヒー1杯で、ゆっくり夜ふかし"],
        ["9〜12秒", "店内の灯り・外の夜景", "月・火・木・日は1時まで／金・土は3時まで"],
        ["12〜15秒", "看板かお店のロゴ", "川反 Café & Bar Sereness"]],
      post: "ひとりで夜カフェ、ちょっと勇気いりますよね☕️\nセレネスは、ひとりでゆっくり過ごすのも大歓迎です。\n仕事帰りの1杯や、眠れない夜の寄り道にどうぞ🌙" },
    { id: "nondrink", title: "お酒が飲めなくても", photo: "drinks",
      hook: "お酒飲めなくても、夜のバーって楽しめる？",
      cover: ["お酒飲めなくても、", "夜のバーって", "楽しめる？"],
      aim: "飲まない人・運転する人を呼ぶ",
      scenes: () => [
        ["0〜2秒", "カラフルなソフトドリンクのアップ", "お酒飲めなくても、夜のバーって楽しめる？"],
        ["2〜6秒", "いちごミルクやラテを作る様子", "ソフトドリンクも飲み放題"],
        ["6〜10秒", "料金の文字", "女性 " + num(S.cafe.softFemale) + "（時間無制限）／男性 " + num(S.cafe.softMale) + "（90分）"],
        ["10〜13秒", "カラオケ・ボードゲーム", "カラオケもボードゲームも無料"],
        ["13〜15秒", "乾杯（ソフトドリンクで）", "飲まない夜も、セレネスで"]],
      post: "「お酒飲めないから、夜のお店はちょっと…」という方へ🍓\nCafe Planなら、ソフトドリンクが飲み放題。\nカラオケもボードゲームも、どのプランでも無料です🎤🎲\n運転して帰る日も、気にせず遊べます。" },
    { id: "female", title: "女性の飲み放題・時間無制限", photo: "drinks",
      hook: () => "女性" + num(S.bar.female) + "で飲み放題・時間無制限って本当？",
      cover: () => ["女性" + num(S.bar.female) + "で", "飲み放題・時間無制限", "って本当？"],
      aim: "いちばんインパクトのある料金で止める（伸びた動画の続編）",
      scenes: () => [
        ["0〜2秒", "お酒を注ぐアップ", "女性" + num(S.bar.female) + "で飲み放題・時間無制限って本当？"],
        ["2〜4秒", "乾杯のグラス", "本当です。"],
        ["4〜9秒", "カクテルを2〜3種類、テンポよく", "Bar Plan　女性 " + num(S.bar.female) + "（時間無制限）"],
        ["9〜12秒", "店内の様子", "男性は " + num(S.bar.male) + "（90分）"],
        ["12〜15秒", "ロゴ", "秋田・川反 Café & Bar Sereness"]],
      post: () => "女性はBar Planで、お酒もソフトドリンクも時間無制限の飲み放題" + num(S.bar.female) + "🍸\n女子会や二次会にもどうぞ。\nカラオケ・ボードゲームも無料です🎤" },
    { id: "late", title: "夜中3時まで", photo: "counter",
      hook: "秋田で、夜中3時まで開いてるカフェある？",
      cover: ["秋田で、", "夜中3時まで", "開いてるカフェある？"],
      aim: "二次会や終電後の行き場所を探している人に見つけてもらう",
      scenes: [
        ["0〜2秒", "夜の川反の通り、または時計（深夜）", "秋田で、夜中3時まで開いてるカフェある？"],
        ["2〜5秒", "ビルの入口から階段を上る", "あります。"],
        ["5〜9秒", "ドアを開けて店内へ", "金・土・祝前日は 深夜3:00まで"],
        ["9〜12秒", "ホットサンドかスイーツ", "夜食のホットサンドも"],
        ["12〜15秒", "店内の灯り", "川反 SCビル2F"]],
      post: "二次会のあと、もう少しだけ話したい夜に🌙\n金・土・祝前日は深夜3時まで営業しています。\nあたたかいコーヒーと夜食で、ゆっくり締めくくり☕️" },
    { id: "karaoke", title: "カラオケ無料", photo: "play",
      hook: "カラオケ無料のカフェ、どんな感じ？",
      cover: ["カラオケ無料の", "カフェ、", "どんな感じ？"],
      aim: "「楽しそう」を見せて、グループでの来店を増やす",
      scenes: [
        ["0〜2秒", "マイクを置いたテーブル、モニター", "カラオケ無料のカフェ、どんな感じ？"],
        ["2〜6秒", "歌っている手元とマイク（顔はなし）", "どのプランでも、カラオケ無料"],
        ["6〜10秒", "ボードゲームを広げる手元", "ボードゲームも遊び放題"],
        ["10〜13秒", "盛り上がっているテーブル（後ろ姿）", "二次会・誕生日会にも"],
        ["13〜15秒", "予約画面かロゴ", "ご予約はプロフィールから"]],
      post: "セレネスは、カラオケもボードゲームも無料🎤🎲\n二次会や誕生日会、忘年会にもどうぞ。\nご予約はプロフィールのリンクから📅" }
  ];
  const ORDER = ["female", "solo", "late", "nondrink", "karaoke"];   // おすすめの投稿順（3→1→4→2→5）
  const v = x => typeof x === "function" ? x() : x;
  const DONE = "postTool_qreelDone";
  let done = {}; try { done = JSON.parse(localStorage.getItem(DONE) || "{}"); } catch (e) {}
  let cur = ORDER.find(id => !done[id]) || ORDER[0];

  function script(r) {
    return "【" + r.title + "】ねらい：" + r.aim + "\n\n" +
      v(r.scenes).map(s => "【" + s[0] + "】\n映すもの：" + s[1] + "\n画面の文字：" + s[2]).join("\n\n") +
      "\n\n※最初の2秒の文字は大きく、画面の真ん中に。答えは3〜5秒で出す。お客さんの顔は映さない。";
  }
  function post(r) { return v(r.post) + "\n\n" + ADDR + "\n\n" + TAGS; }

  // 画面
  const box = document.createElement("div");
  box.className = "qrBox";
  box.innerHTML =
    '<style>.qrBox{border:1px solid #E6CFAE;border-radius:16px;padding:12px 12px 14px;margin:0 0 14px;background:#FFFBF6}' +
    '.qrBox .qrTitle{margin:0 0 4px;font-size:15px;font-weight:700}.qrBox .hint{margin:0 0 8px}' +
    '.qrBox{overflow:hidden}.qrList{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;margin-bottom:10px}.qrItem{display:flex;align-items:center;gap:8px;border:1px solid #E6CFAE;border-radius:12px;padding:8px 10px;background:#fff;cursor:pointer;font-size:13.5px}' +
    '.qrItem.on{border-color:#5E4A42;box-shadow:0 0 0 1px #5E4A42}.qrItem .n{flex:none;width:22px;height:22px;border-radius:50%;background:#5E4A42;color:#fff;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center}' +
    '.qrItem .t{flex:1;min-width:0}.qrItem .t small{display:block;color:#8A6A55;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.qrItem label{flex:none;white-space:nowrap;font-size:12px;color:#8A6A55;display:flex;align-items:center;gap:3px}.qrItem.done .n{background:#5ba68c}' +
    '.qrBox textarea{width:100%;box-sizing:border-box}.qrBox .lb{font-size:12.5px;font-weight:700;color:#A0652B;margin:10px 0 4px}' +
    '.qrCover{display:none;width:150px;border-radius:12px;margin-top:8px;box-shadow:0 3px 10px rgba(0,0,0,.15)}</style>' +
    '<div class="qrTitle">🎬 質問型リール（5本）</div>' +
    '<p class="hint">いちばん見られたリールと同じ「質問 → 答え」の形です。上から順に、2〜3日おきに出すのがおすすめ。料金はツールのお店の料金から入ります。</p>' +
    '<div class="qrList" id="qrList"></div>' +
    '<div class="lb">台本（15秒）</div><textarea id="qrScript" rows="10"></textarea>' +
    '<div class="row"><button type="button" class="btn" id="qrCopyS">台本をコピー</button></div>' +
    '<div class="lb">投稿文</div><textarea id="qrPost" rows="9"></textarea>' +
    '<div class="row"><button type="button" class="btn" id="qrCopyP">投稿文をコピー</button><button type="button" class="btn main" id="qrCover">表紙の画像を作る</button></div>' +
    '<img class="qrCover" id="qrCoverImg" alt="リールの表紙">';
  const pane = $("igReel");
  if (!pane) return;
  pane.insertBefore(box, pane.firstChild);

  function list() {
    $("qrList").innerHTML = ORDER.map((id, i) => {
      const r = REELS.find(x => x.id === id);
      return '<div class="qrItem' + (id === cur ? " on" : "") + (done[id] ? " done" : "") + '" data-id="' + id + '"><span class="n">' + (done[id] ? "✓" : i + 1) + '</span>' +
        '<span class="t"><b>' + r.title + '</b><small>' + v(r.hook) + '</small></span>' +
        '<label><input type="checkbox" data-done="' + id + '"' + (done[id] ? " checked" : "") + '>投稿した</label></div>';
    }).join("");
  }
  function show() {
    const r = REELS.find(x => x.id === cur);
    $("qrScript").value = script(r);
    $("qrPost").value = post(r);
    $("qrCoverImg").style.display = "none";
    list();
  }
  $("qrList").addEventListener("change", e => {
    const cb = e.target.closest("[data-done]"); if (!cb) return;
    done[cb.dataset.done] = cb.checked; try { localStorage.setItem(DONE, JSON.stringify(done)); } catch (er) {}
    list();
  });
  $("qrList").addEventListener("click", e => {
    if (e.target.closest("label")) return;
    const it = e.target.closest(".qrItem"); if (!it) return;
    cur = it.dataset.id; show();
  });
  function copy(id, msg) {
    const t = $(id).value;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => window.toast && toast(msg), () => { $(id).select(); document.execCommand("copy"); window.toast && toast(msg); });
  }
  $("qrCopyS").onclick = () => copy("qrScript", "台本をコピーしました");
  $("qrCopyP").onclick = () => copy("qrPost", "投稿文をコピーしました");

  // 表紙（1080×1920）：写真の上に、質問を大きく真ん中に
  function cover(r) {
    const W = 1080, H = 1920;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const c = cv.getContext("2d");
    const it = (typeof SOZAI !== "undefined" && SOZAI.find(x => x.k === r.photo)) || null;
    return new Promise(res => {
      const draw = im => {
        c.fillStyle = "#3E2A20"; c.fillRect(0, 0, W, H);
        if (im) { const s = Math.max(W / im.width, H / im.height), w = im.width * s, h = im.height * s; c.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); }
        const g = c.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, "rgba(30,18,12,.35)"); g.addColorStop(.5, "rgba(30,18,12,.55)"); g.addColorStop(1, "rgba(30,18,12,.75)");
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        const F = '"Hiragino Sans","Noto Sans JP","Noto Sans CJK JP","Yu Gothic",sans-serif';
        c.textAlign = "center"; c.fillStyle = "#fff";
        let fs = 112, lines;
        // 行の区切りは台本ごとに決めてある。いちばん長い行が幅に入る大きさにする
        lines = v(r.cover);
        do { c.font = "bold " + fs + "px " + F; fs -= 4; } while (lines.some(l => c.measureText(l).width > W - 140) && fs > 60);
        fs += 4;
        const lh = fs * 1.42, top = H / 2 - (lines.length * lh) / 2 + fs * 0.6;
        c.lineJoin = "round"; c.lineWidth = 16; c.strokeStyle = "rgba(40,24,16,.85)";
        lines.forEach((l, i) => { c.strokeText(l, W / 2, top + i * lh); c.fillText(l, W / 2, top + i * lh); });
        c.font = "italic 54px Georgia,serif"; c.fillStyle = "#F3DDB3"; c.fillText("Café & Bar Sereness", W / 2, H - 230);
        c.font = "36px " + F; c.fillStyle = "#fff"; c.fillText("秋田・川反の夜カフェ", W / 2, H - 170);
        res(cv);
      };
      if (!it) return draw(null);
      const im = new Image(); im.onload = () => draw(im); im.onerror = () => draw(null); im.src = it.file;
    });
  }
  $("qrCover").onclick = async () => {
    const r = REELS.find(x => x.id === cur);
    const cv = await cover(r);
    const blob = await new Promise(res => cv.toBlob(res, "image/png"));
    const f = new File([blob], "reel-cover-" + r.id + ".png", { type: "image/png" });
    const img = $("qrCoverImg"); img.src = URL.createObjectURL(blob); img.style.display = "block";
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (er) { if (er && er.name === "AbortError") return; } }
    const a = document.createElement("a"); a.href = img.src; a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
    window.toast && toast("表紙の画像を保存しました");
  };
  show();
})();
