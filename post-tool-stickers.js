/* 投稿づくりツール：ストーリーズのスタンプ（アンケート・クイズ・質問など）と、投稿・リールの問いかけの案
   ・話題と切り口に合わせて作る。メニューの名前・値段、カレンダーの日にちを使う */
(function () {
  const $ = id => document.getElementById(id);
  const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const M = f => ((typeof DATA !== "undefined" && DATA && DATA.menu) || []).filter(f);
  const yen = p => Number(String(p || "").replace(/[^\d]/g, "")) || 0;

  function nextSpecial() {
    const cal = (typeof DATA !== "undefined" && DATA && DATA.calendar) || [], t = new Date(); t.setHours(0, 0, 0, 0);
    const ev = cal.filter(e => e.type === "イベント" && new Date(e.date + "T00:00:00") >= t).sort((a, b) => a.date < b.date ? -1 : 1)[0];
    if (ev) return { title: String(ev.note || "イベント").replace(/[（(].*$/, "").slice(0, 16) + "まで", date: ev.date };
    const off = cal.filter(e => e.type === "休業日" && !/^定休日$/.test(e.note || "") && new Date(e.date + "T00:00:00") >= t).sort((a, b) => a.date < b.date ? -1 : 1)[0];
    if (off) return { title: (off.note || "お休み").slice(0, 12) + "まで", date: off.date };
    return null;
  }
  const md = s => { const d = new Date(s + "T00:00:00"); return (d.getMonth() + 1) + "/" + d.getDate() + "（" + "日月火水木金土"[d.getDay()] + "）"; };

  function ideas(id, v) {
    const sand = M(i => i.timeMode === "sweets" && i.category === "フルーツサンド");
    const lim = M(i => i.timeMode === "sweets" && /限定/.test(i.category));
    const hot = M(i => i.category === "ホットサンド");
    const coffee = M(i => i.timeMode === "premium" && i.category === "コーヒー");
    const s1 = (sand[0] || lim[0] || { name: "フルーツサンド" }).name, s2 = (sand[1] || lim[1] || { name: "スイーツ" }).name;
    const h1 = (hot[0] || { name: "ホットサンド" }).name, l1 = (lim[0] || sand[0] || { name: "限定スイーツ" }).name;
    const q = sand[1] || sand[0];
    const S = [], C = [];   // S: スタンプ、C: 投稿・リールの問いかけ
    const site = typeof SITE !== "undefined" ? SITE : "";
    const ns = nextSpecial();

    if (id === "price") {
      S.push({ type: "クイズ", q: "女性のソフトドリンク飲み放題、時間は？", opts: ["90分", "時間無制限 ⭕️", "60分"], tip: "正解は「時間無制限」。答えを次のストーリーズで発表すると盛り上がります" });
      S.push({ type: "アンケート", q: "はじめてならどっち？", opts: ["Cafe Plan☕️", "Bar Plan🍸"], tip: "結果で多かったプランの紹介を、次の投稿にすると反応が上がります" });
      S.push({ type: "質問", q: "料金のこと、気軽に聞いてください💬", tip: "届いた質問は、答えといっしょにストーリーズで紹介" });
      S.push({ type: "リンク", q: "料金はこちら", url: site + "menu.html" });
      C.push("来店前に【保存】しておくと便利です📌", "Cafe PlanとBar Plan、どっちが気になりますか？コメントで教えてください☺️", "はじめての方の質問も、コメントやDMでお待ちしています💬");
    } else if (id === "sweets") {
      S.push({ type: "アンケート", q: "今夜はどっち？", opts: [s1 + "🍓", h1 + "🥪"], tip: "結果を見て、人気のほうを次のリールに" });
      S.push({ type: "絵文字スライダー", q: "「" + l1 + "」食べたい度は？", emoji: "🍓", tip: "限定・新メニューの前にやると、楽しみにしてもらえます" });
      if (q && yen(q.price)) { const p = yen(q.price); S.push({ type: "クイズ", q: "「" + q.name + "」はいくら？", opts: [(p - 100) + "円", p + "円 ⭕️", (p + 100) + "円"], tip: "正解は " + q.price + "。値段を覚えてもらえます" }); }
      S.push({ type: "お題（Add Yours）", q: "#セレネスで頼んだもの", tip: "来店したお客さんが、自分の写真で参加できます。最初に自分で1枚出しておく" });
      S.push({ type: "リンク", q: "メニューはこちら", url: site + "menu_food.html?t=1&w=1" });
      C.push("みなさんは" + ((coffee[0] && coffee[0].name) || "コーヒー") + "派？" + ((coffee[1] && coffee[1].name) || "カフェオレ") + "派？コメントで教えてください☕️", "「" + s1 + "」と「" + s2 + "」、どっちが気になりますか？🍓", "食べたいメニューは【保存】しておいてね📌");
    } else if (id === "style") {
      const P = [
        { q: "ひとりでカフェに入れる？", opts: ["入れる！", "ちょっと緊張…"], ques: "ひとりの夜、何して過ごす？" },
        { q: "女子会するならどっち？", opts: ["カフェでまったり☕️", "カラオケでわいわい🎤"], ques: "女子会でやりたいこと、教えてください🥂" },
        { q: "どれで遊びたい？", opts: ["ボードゲーム🎲", "カラオケ🎤"], ques: "好きなボードゲーム、教えてください🎲" },
        { q: "今日のおつかれ度は？", slider: "😮‍💨", ques: "仕事帰りのごほうび、何にしてる？" },
        { q: "お祝いするならどっち？", opts: ["みんなで歌う🎤", "ゆっくり乾杯🥂"], ques: "お祝いしたい人、いますか？🎂" },
        { q: "今日の試合、どっちが勝つ？", opts: ["勝つ！⚽️", "ドキドキ…"], ques: "観たい試合、教えてください📺" }
      ][v] || { q: "今夜の過ごし方は？", opts: ["のんびり", "わいわい"], ques: "セレネスでやってみたいこと、教えてください" };
      if (P.slider) S.push({ type: "絵文字スライダー", q: P.q, emoji: P.slider, tip: "反応した人に「おつかれさまです☕️」とDMすると、来店のきっかけになります" });
      else S.push({ type: "アンケート", q: P.q, opts: P.opts, tip: "結果をシェアして「どちらもできます！」と伝える" });
      S.push({ type: "質問", q: P.ques, tip: "答えを紹介すると、次も参加してもらえます" });
      if (v === 1 || v === 4) S.push({ type: "リンク", q: "ご予約はこちら", url: site + "reserve.html" });
      if (v === 5) S.push({ type: "カウントダウン", q: "次の試合まで", tip: "試合の日時を入れる。当日に通知が届きます" });
      S.push({ type: "お題（Add Yours）", q: "#セレネスの夜", tip: "お店で撮った写真を、お客さんにも出してもらう" });
      C.push(v === 1 ? "女子会でやりたいこと、コメントで教えてください🥂" : v === 2 ? "好きなボードゲーム、コメントで教えてください🎲" : v === 5 ? "応援しているチーム、コメントで教えてください⚽️⚾️" : "みなさんは、ひとりでゆっくり派？みんなでわいわい派？☺️",
        "行ってみたい人は【保存】しておいてね📌", "一緒に行きたい人をタグ付けしてね👫");
    } else {
      if (ns) S.push({ type: "カウントダウン", q: ns.title, date: md(ns.date), tip: "日にちを入れておくと、その日にフォロワーへ通知が届きます" });
      if (v === 5) {
        S.push({ type: "質問", q: "セレネスの好きなところ、教えてください☺️", tip: "届いた声を「お客さまの声」として紹介（名前は出さない）" });
        S.push({ type: "お題（Add Yours）", q: "#セレネスの思い出", tip: "常連さんに参加してもらいやすいお題" });
      } else if (v === 3) {
        S.push({ type: "絵文字スライダー", q: "新メニュー、食べたい度は？", emoji: "✨" });
        S.push({ type: "アンケート", q: "次の新メニュー、どっちがいい？", opts: ["甘いもの🍓", "ごはん系🥪"] });
      } else if (v === 4) {
        S.push({ type: "アンケート", q: "イベント、行ってみたい？", opts: ["行きたい！", "気になる👀"] });
        S.push({ type: "リンク", q: "イベントの詳細", url: site + "events.html" });
      } else {
        S.push({ type: "アンケート", q: "今週、来れそう？", opts: ["行きたい！", "また今度"], tip: "「行きたい！」の人に、ひとことDMを" });
        S.push({ type: "リンク", q: "営業日", url: site });
      }
      S.push({ type: "質問", q: "営業日や予約のこと、気軽に聞いてください💬" });
      C.push("来店前に【保存】しておくと便利です📌", "気になる日があれば、DMで気軽にどうぞ☺️", v === 5 ? "みなさんの「セレネスの好きなところ」も、コメントで教えてください☺️" : "行けそうな日を、コメントで教えてください🗓");
    }
    S.push({ type: "位置情報", q: "Café & Bar Sereness", tip: "毎回つけると、地図から探している人にも出ます" });
    return { S, C };
  }

  function render() {
    const box = $("stickerBox"); if (!box) return;
    const id = typeof current !== "undefined" ? current : "price";
    const v = (typeof ANGLES !== "undefined" && ANGLES[id]) ? angleOf(id) : 0;
    const { S, C } = ideas(id === "free" ? "notice" : id, v);
    const card = x => {
      let body = '<div class="stQ">' + esc(x.q) + "</div>";
      if (x.opts) body += '<div class="stOpts">' + x.opts.map(o => "<span>" + esc(o) + "</span>").join("") + "</div>";
      if (x.emoji) body += '<div class="stOpts"><span>' + x.emoji + " を左右に動かす</span></div>";
      if (x.date) body += '<div class="stOpts"><span>日にち：' + esc(x.date) + "</span></div>";
      if (x.url) body += '<div class="stUrl">' + esc(x.url) + "</div>";
      const text = [x.q].concat(x.opts || []).concat(x.url ? [x.url] : []).join("\n");
      return '<div class="stCard"><div class="stTop"><span class="stType">' + x.type + '</span><button type="button" class="btn stCopy" data-copy-text="' + esc(text) + '">コピー</button></div>' + body + (x.tip ? '<div class="stTip">💡 ' + esc(x.tip) + "</div>" : "") + "</div>";
    };
    box.innerHTML =
      '<p class="stHead">ストーリーズのスタンプ（1枚に1つがおすすめ）</p>' + S.map(card).join("") +
      '<p class="stHead">投稿・リールの最後に入れる問いかけ</p>' +
      C.map(c => '<div class="stCap"><span>' + esc(c) + '</span><div class="stCapBtns"><button type="button" class="btn" data-add="' + esc(c) + '">投稿文に入れる</button><button type="button" class="btn" data-copy-text="' + esc(c) + '">コピー</button></div></div>').join("") +
      '<p class="stHead">アンケートの結果をシェアするとき</p><div class="stCap"><span>アンケートの結果は…「◯◯」が◯％でした！参加してくれた皆さん、ありがとうございます☺️</span><div class="stCapBtns"><button type="button" class="btn" data-copy-text="アンケートの結果は…「◯◯」が◯％でした！参加してくれた皆さん、ありがとうございます☺️">コピー</button></div></div>';
    box.querySelectorAll("[data-copy-text]").forEach(b => b.onclick = () => {
      const t = b.getAttribute("data-copy-text");
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => window.toast && toast("コピーしました"), () => prompt("コピーしてください", t));
    });
    box.querySelectorAll("[data-add]").forEach(b => b.onclick = () => {
      const t = b.getAttribute("data-add"), ta = $("igBody");
      if (ta.value.indexOf(t) >= 0) { window.toast && toast("もう入っています"); return; }
      // ハッシュタグの前に入れる
      const m = ta.value.match(/\n\n(#[^\n]*)$/);
      ta.value = m ? ta.value.slice(0, m.index) + "\n\n" + t + m[0] : ta.value + "\n\n" + t;
      ta.dispatchEvent(new Event("input"));
      const pb = document.querySelector('#igSeg button[data-pane="igPost"]'); if (pb) pb.click();
      window.toast && toast("投稿文に入れました");
    });
  }

  const prev = window.render;
  window.render = function () { prev(); render(); };
  render();
})();
