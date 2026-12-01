/* 投稿づくりツール：Googleの口コミへの返信文を作る
   星の数・口コミの内容・お名前を選ぶと、返信文ができる。「別の言い回し」で文を変えられる */
(function () {
  const $ = id => document.getElementById(id);
  const TEL = "070-1147-9049";
  // 口コミの内容（よい内容／気になった内容）
  const TAGS = [
    { k: "first", label: "初めて", good: true }, { k: "regular", label: "常連さん", good: true },
    { k: "sweets", label: "スイーツ", good: true, item: true }, { k: "drink", label: "ドリンク・お酒", good: true, item: true },
    { k: "mood", label: "雰囲気", good: true }, { k: "staff", label: "スタッフ・会話", good: true },
    { k: "play", label: "カラオケ・ゲーム", good: true }, { k: "group", label: "女子会・グループ", good: true },
    { k: "solo", label: "ひとりで", good: true }, { k: "price", label: "料金が安い", good: true },
    { k: "wait", label: "混雑・待ち時間", good: false }, { k: "taste", label: "味・量", good: false, item: true },
    { k: "service", label: "接客", good: false }, { k: "priceBad", label: "料金がわかりにくい", good: false },
    { k: "noise", label: "にぎやか・うるさい", good: false }
  ];
  const GOOD = {
    first: ["初めてのご来店で、楽しんでいただけて何よりです。", "初めてお越しいただいたとのこと、とても嬉しいです。"],
    regular: ["いつもご来店いただき、本当にありがとうございます。", "いつも足を運んでいただき、心から感謝しています。"],
    sweets: ["{item}を気に入っていただけて嬉しいです🍓", "{item}をおいしいと言っていただけて、とても励みになります🍓"],
    drink: ["{item}を楽しんでいただけて嬉しいです☕️", "{item}を気に入っていただけて何よりです🍸"],
    mood: ["ゆっくりくつろげる空間を大切にしているので、そう言っていただけて励みになります。", "落ち着く雰囲気と言っていただけて、とても嬉しいです。"],
    staff: ["スタッフとの会話も楽しんでいただけたようで、とても嬉しいです。", "スタッフ一同、そのお言葉がとても励みになります。"],
    play: ["カラオケやボードゲームも楽しんでいただけて良かったです🎲🎤", "ゲームで盛り上がっていただけたようで、嬉しいです🎲"],
    group: ["皆さまで楽しい時間を過ごしていただけて嬉しいです🥂", "お仲間との楽しいひとときに選んでいただき、ありがとうございます🥂"],
    solo: ["おひとりでも気軽に立ち寄れるお店を目指しているので、とても嬉しいお言葉です。", "おひとりでもくつろいでいただけたとのこと、何よりです。"],
    price: ["これからも気軽に楽しめる料金で続けていきます。", "気軽に寄っていただけるお店であり続けたいと思っています。"]
  };
  const BAD = {
    wait: "混雑時にお待たせしてしまい、申し訳ございませんでした。ご案内の仕方を見直してまいります。",
    taste: "{item}がお口に合わなかったとのこと、申し訳ございません。いただいたご意見をもとに、メニューを見直してまいります。",
    service: "スタッフの対応でご不快な思いをおかけし、申し訳ございません。スタッフ全員で共有し、改善に努めます。",
    priceBad: "料金のご説明が分かりにくく、申し訳ございません。ご来店時やホームページで、より分かりやすくお伝えできるようにいたします。",
    noise: "にぎやかな時間帯で、ゆっくりお過ごしいただけなかったこと、申し訳ございません。落ち着いて過ごしたい方にも心地よい空間になるよう工夫してまいります。"
  };
  const OPEN = {
    high: ["{name}このたびはご来店、そして素敵な口コミをありがとうございます！", "{name}嬉しい口コミをありがとうございます☺️", "{name}ご来店ありがとうございました！口コミを拝見して、スタッフ一同とても嬉しく思っています。"],
    mid: ["{name}ご来店と口コミをありがとうございます。", "{name}率直なご感想をありがとうございます。", "{name}このたびはご来店いただき、ありがとうございました。"],
    low: ["{name}このたびはご来店いただき、ありがとうございました。ご期待に沿えず、申し訳ございません。", "{name}貴重なご意見をありがとうございます。ご不快な思いをおかけし、申し訳ございませんでした。", "{name}口コミをお寄せいただき、ありがとうございます。せっかくお越しいただいたのに、残念な思いをさせてしまい申し訳ございません。"]
  };
  const SEASON_CLOSE = ["寒い日が続きますので、あたたかい一杯を飲みにまたお越しください☕️", "寒い日が続きますので、あたたかい一杯を飲みにまたお越しください☕️", "春の夜も、ゆっくり過ごしにいらしてください🌸", "新しい季節の夜も、ほっとひと息つきにいらしてください🌸", "過ごしやすい夜に、またふらっとお立ち寄りください🌿", "雨の夜の寄り道にも、ぜひご利用ください☔️", "夏の夜、冷たいドリンクを飲みにまたお越しください🧊", "暑い日が続きますので、涼みにまたお越しください🧊", "秋の夜長も、ゆっくり過ごしにいらしてください🍂", "秋の夜も、ほっとひと息つきにいらしてください🍁", "寒くなってきましたので、あたたかい一杯を飲みにまたお越しください☕️", "忘年会やクリスマスの夜にも、ぜひご利用ください🎄"];
  const CLOSE_GOOD = ["またのご来店を、心よりお待ちしております。", "秋田市川反の夜カフェ、セレネスでまたお待ちしております🌙", "{season}"];
  const CLOSE_BAD = "もしよろしければ、お店（" + TEL + "）まで直接お声をお聞かせください。またの機会をいただけましたら、より心地よい時間を過ごしていただけるよう努めます。";

  let star = 5, picked = new Set(), variant = 0;
  const fill = (t, o) => t.replace("{name}", o.name).replace("{item}", o.item).replace("{season}", SEASON_CLOSE[new Date().getMonth()]);

  function build() {
    const name = ($("rvName").value.trim() ? $("rvName").value.trim().replace(/様$/, "") + "様、" : "");
    const itemRaw = $("rvItem").value.trim();
    const o = { name, item: itemRaw ? "「" + itemRaw + "」" : "" };
    const noText = $("rvNoText").checked;
    if (noText) {
      return [name + (star >= 4 ? "星の評価をありがとうございます！" : "評価をいただき、ありがとうございます。"),
        star >= 4 ? "またのご来店を、心よりお待ちしております☕️" : "より楽しんでいただけるお店になるよう、努めてまいります。またのご来店をお待ちしております。",
        "Café & Bar Sereness"].join("\n");
    }
    const lv = star >= 4 ? "high" : star === 3 ? "mid" : "low";
    const L = [];
    L.push(fill(OPEN[lv][variant % OPEN[lv].length], o));
    TAGS.filter(t => picked.has(t.k)).forEach((t, i) => {
      if (GOOD[t.k]) { const arr = GOOD[t.k]; let line = arr[(variant + i) % arr.length]; if (!o.item) line = line.replace("{item}を", t.k === "sweets" ? "スイーツを" : "ドリンクを"); L.push(fill(line, o)); }
      if (BAD[t.k]) { let line = BAD[t.k]; if (!o.item) line = line.replace("{item}が", "お料理が"); L.push(fill(line, o)); }
    });
    const hasBad = TAGS.some(t => picked.has(t.k) && !t.good);
    if (lv === "low" || hasBad) L.push(CLOSE_BAD);
    if (lv !== "low") L.push(fill(CLOSE_GOOD[variant % CLOSE_GOOD.length], o));
    L.push("Café & Bar Sereness");
    return L.join("\n");
  }
  function render() {
    $("rvOut").value = build();
    $("rvCount").textContent = $("rvOut").value.length + "字";
    document.querySelectorAll("#rvStars button").forEach(b => b.classList.toggle("on", Number(b.dataset.s) <= star));
    $("rvStarLabel").textContent = "★" + star + (star >= 4 ? "（よい口コミ）" : star === 3 ? "（ふつう）" : "（よくない口コミ）");
    document.querySelectorAll("#rvTags button").forEach(b => b.classList.toggle("on", picked.has(b.dataset.k)));
    $("rvItemRow").hidden = !TAGS.some(t => t.item && picked.has(t.k));
    $("rvTipLow").hidden = star >= 3 && !TAGS.some(t => picked.has(t.k) && !t.good);
  }

  function setup() {
    $("rvStars").innerHTML = [1, 2, 3, 4, 5].map(n => '<button type="button" data-s="' + n + '" aria-label="星' + n + '">★</button>').join("");
    $("rvTags").innerHTML = '<p class="rvSub">よかったところ</p>' + TAGS.filter(t => t.good).map(t => '<button type="button" data-k="' + t.k + '">' + t.label + "</button>").join("") +
      '<p class="rvSub">気になったところ</p>' + TAGS.filter(t => !t.good).map(t => '<button type="button" class="bad" data-k="' + t.k + '">' + t.label + "</button>").join("");
    $("rvStars").onclick = e => { const b = e.target.closest("button"); if (!b) return; star = Number(b.dataset.s); render(); };
    $("rvTags").onclick = e => { const b = e.target.closest("button"); if (!b) return; picked.has(b.dataset.k) ? picked.delete(b.dataset.k) : picked.add(b.dataset.k); render(); };
    ["rvName", "rvItem"].forEach(id => $(id).addEventListener("input", render));
    $("rvNoText").addEventListener("change", render);
    $("rvNext").onclick = () => { variant++; render(); };
    $("rvClear").onclick = () => { star = 5; picked.clear(); variant = 0; $("rvName").value = ""; $("rvItem").value = ""; $("rvNoText").checked = false; render(); };
    $("rvCopy").onclick = () => { const t = $("rvOut").value; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => window.toast && toast("コピーしました"), () => { $("rvOut").select(); document.execCommand("copy"); }); };
    $("rvOut").addEventListener("input", () => { $("rvCount").textContent = $("rvOut").value.length + "字"; });
    // Googleタブの「投稿」と「口コミ返信」の切りかえ
    document.querySelectorAll("#gbpSeg button").forEach(b => b.addEventListener("click", () => {
      document.querySelectorAll("#gbpSeg button").forEach(x => x.classList.toggle("on", x === b));
      $("gbpPostPane").hidden = b.dataset.pane !== "gbpPostPane"; $("gbpReviewPane").hidden = b.dataset.pane !== "gbpReviewPane";
    }));
    render();
  }
  setup();
})();
