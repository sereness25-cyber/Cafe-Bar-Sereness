/* 投稿づくりツール：配信スケジュール（追加・編集・削除・完了チェック）
   保存先：この端末（localStorage）。「書き出し／読み込み」で別の端末に移せる */
(function () {
  const KEY = "postTool_schedule";
  const CH = {
    blog:  { label: "ブログ",       color: "#A0652B" },
    gbp:   { label: "Google",       color: "#4285F4" },
    igp:   { label: "インスタ投稿", color: "#D6249F" },
    reel:  { label: "リール",       color: "#8A3FC4" },
    story: { label: "ストーリーズ", color: "#E1306C" },
    prep:  { label: "撮影・準備",   color: "#7A8A55" },
    other: { label: "その他",       color: "#8A6A55" }
  };
  const TOPICS = { "": "（なし）", price: "料金・はじめての方へ", sweets: "スイーツ・フード", style: "お店の過ごし方", notice: "お知らせ・営業日", free: "自由に書く" };
  const WDJ = ["日", "月", "火", "水", "木", "金", "土"];
  const $ = id => document.getElementById(id);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  // ===== 最初に入れておく予定（相談して決めた配信スケジュール） =====
  function seed() {
    const L = [
      // 12月1週：料金・はじめての方へ
      ["2026-12-01", "", "blog", "ブログ：はじめての方へ（料金のご案内）", "投稿づくりツールの「料金」の文で投稿", "price"],
      ["2026-12-01", "", "gbp", "Google：料金のご案内", "ブログと同じ話題を短く。ボタンは「詳細」→料金のページ", "price"],
      ["2026-12-03", "18:30", "igp", "インスタ：料金まとめ（5枚）を投稿して固定", "画像タブ「料金まとめ」。投稿後プロフィールに固定・ハイライト「料金」にも", "price"],
      ["2026-12-04", "17:00", "story", "ストーリーズ：今夜の営業＋週末の営業", "画像タブ「今夜の営業」", "notice"],
      ["2026-12-05", "19:00", "reel", "リール：料金編「秋田の夜カフェ、いくらで遊べる？」", "インスタタブ→リール台本", "price"],
      ["2026-12-06", "18:30", "igp", "インスタ：12月の予告（今年もあと少し・限定メニュー準備中）", "飾りつけなしの文（クリスマス①）", "free"],
      // 12月2週：スイーツ
      ["2026-12-07", "", "prep", "撮影：フルーツサンド・フレンチトースト・コーヒー", "営業前に断面のアップ・湯気を撮っておく", ""],
      ["2026-12-08", "", "blog", "ブログ：夜に食べたいスイーツ（フルーツサンド・1日数量限定）", "", "sweets"],
      ["2026-12-08", "", "gbp", "Google：夜でもスイーツを楽しめます", "ボタン→フード＆スイーツのメニュー", "sweets"],
      ["2026-12-10", "18:30", "reel", "リール：スイーツ（断面・切る瞬間）", "", "sweets"],
      ["2026-12-11", "17:00", "story", "ストーリーズ：今夜の営業（21:15〜23:15は貸切）", "", "notice"],
      ["2026-12-13", "18:30", "igp", "インスタ：年末年始の営業のお知らせ", "画像タブ「営業日」。ホームページのNewsにも掲載済み", "notice"],
      // 12月3週：忘年会・女子会・クリスマス
      ["2026-12-14", "", "prep", "撮影：グループ席・乾杯の手元・ボードゲーム", "", ""],
      ["2026-12-15", "", "blog", "ブログ：忘年会・女子会・クリスマスに", "", "style"],
      ["2026-12-15", "", "gbp", "Google：忘年会・クリスマスのご予約受付中", "ボタン「予約」→WEB予約のページ", "style"],
      ["2026-12-15", "18:30", "igp", "インスタ：忘年会・新年会のご予約受付中", "", "style"],
      ["2026-12-17", "18:30", "igp", "インスタ：クリスマスのご予約・女子会のご案内", "", "style"],
      ["2026-12-18", "17:00", "story", "ストーリーズ：週末の営業＋12/20（日）は臨時休業", "", "notice"],
      ["2026-12-19", "17:00", "story", "ストーリーズ：明日12/20は臨時休業です", "", "notice"],
      // 12月4週：クリスマス・年末
      ["2026-12-21", "", "prep", "撮影：コーヒー・灯り・カウンター（イブのリール用）", "", ""],
      ["2026-12-22", "", "blog", "ブログ：今年もありがとうございました（年末年始の営業）", "", "notice"],
      ["2026-12-22", "", "gbp", "Google：年内は12/30まで・新年は1/4から", "「特別営業時間」に12/31〜1/3も入れる", "notice"],
      ["2026-12-22", "18:30", "igp", "インスタ：クリスマスの営業日（12/23水も営業・24は1時・25は3時まで）", "クリスマス④（訂正版）", "notice"],
      ["2026-12-24", "18:00", "reel", "リール：イブの夜（コーヒー・灯り・スイーツ）", "クリスマス⑤", "style"],
      ["2026-12-25", "17:00", "story", "ストーリーズ：今夜は1時まで営業（クリスマス）", "", "notice"],
      ["2026-12-26", "18:30", "igp", "インスタ：クリスマスのお礼", "クリスマス⑥", "free"],
      ["2026-12-28", "", "gbp", "Google：特別営業時間（12/31〜1/3）を確認", "", ""],
      ["2026-12-29", "18:30", "igp", "インスタ：1月の営業日", "画像タブ「営業日 来月」＋一緒に投稿する文", "notice"],
      ["2026-12-30", "17:00", "igp", "インスタ：本日、年内最終営業", "年末年始③。ストーリーズにも", "notice"],
      ["2026-12-31", "", "other", "効果の記録（12月分）", "記録タブに数字を入れる", ""],
      // 年始
      ["2027-01-01", "09:00", "igp", "インスタ：あけましておめでとうございます", "年末年始④。Googleの投稿にも", "free"],
      ["2027-01-04", "17:00", "story", "ストーリーズ：本日から通常営業", "年末年始⑤", "notice"],
      ["2027-01-05", "", "blog", "ブログ：1月の料金の話題（女性向けの切り口）", "1月は切り口が自動で変わります", "price"]
    ];
    return L.map(([date, time, ch, title, memo, topic]) => ({ id: uid(), date, time, ch, title, memo, topic, done: false }));
  }

  function load() {
    try { const a = JSON.parse(localStorage.getItem(KEY) || "null"); if (Array.isArray(a)) { const b = a.filter(x => !/^kb:/.test(x.topic || "")); if (b.length !== a.length) save(b); return addJan(patchNewYear(patch1204(fixXmasHours(addKaitei(b))))); } } catch (e) {}
    const a = seed(); save(a); return addJan(patchNewYear(patch1204(addKaitei(a))));
  }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  // ===== 料金改定（12/10〜 男性ワンドリンク制）の告知：決めた文をそのまま入れる =====
  const KT_BLOG_TITLE = "12/10からCafe Planの料金改定｜男性も30分330円から気軽に（秋田市川反の夜カフェ）";
  const KT_BLOG = "秋田市川反の夜カフェ「Café & Bar Sereness（セレネス）」です。\n今回は「Cafe Planの料金改定」についてお知らせします。\n\n■ 料金改定の内容\n12月10日（木）から、Cafe Planに男性向けの「ワンドリンク制」が新しく加わります☕️\n\n・ワンドリンク制（男性）30分 330円＋ドリンク1杯\n　コーヒー（250円）やカフェオレ（300円）、お酒など、お好きなドリンクを1杯どうぞ。\n\n「仕事帰りに少しだけ寄りたい」\n「コーヒーや一杯だけ飲んで、ほっとひと息つきたい」\nそんな方にぴったりのプランです。\n\n■ 12月10日からのCafe Plan（ソフトドリンク中心・お酒は単品で注文OK）\n・ワンドリンク制（男性）30分 330円＋ドリンク\n・ソフトドリンク飲み放題\n　男性 90分 1,100円\n　女性 時間無制限 550円\n※男性の延長は30分ごと550円です\n※Cafe Planでも、お酒は単品でご注文いただけます\n\n■ Bar Plan（お酒の飲み放題）\n・男性 90分 2,650円\n・女性 時間無制限 1,100円\n（Bar Planの料金は変わりません）\n\nどのプランでも、カラオケ・ボードゲーム・ダーツを楽しめます🎤🎲\n\nこれまでより気軽に立ち寄れるようになります。\nおひとり様も大歓迎です。お待ちしております🌙\n\n■ 店舗情報\n店名：Café & Bar Sereness（セレネス）\nジャンル：夜カフェ・カフェバー\n住所：秋田県秋田市大町5-2-7 SCビル2F\n営業時間：月〜木・日 19:00〜1:00／金・土・祝前日 19:00〜3:00\n定休日：水曜日\n電話：070-1147-9049\n\n▼ 料金はこちら\nhttps://sereness25-cyber.github.io/Cafe-Bar-Sereness/menu.html\n▼ メニューはこちら\nhttps://sereness25-cyber.github.io/Cafe-Bar-Sereness/menu_food.html?t=1&w=1\n▼ WEB予約はこちら\nhttps://sereness25-cyber.github.io/Cafe-Bar-Sereness/reserve.html";
  const KT_IG = "【12/10〜 料金改定のお知らせ】☕️\n\n12月10日（木）から、Cafe Planに\n男性向けの「ワンドリンク制」ができます！\n\n☕ ワンドリンク制（男性）\n　30分 330円＋ドリンク1杯\n\n仕事帰りに、コーヒーや一杯だけ。\n30分だけの寄り道も、気軽にどうぞ🌙\n\n―――――――\n☕ Cafe Plan（お酒は単品で注文OK）\n・ワンドリンク制（男性）30分 330円＋ドリンク\n・ソフトドリンク飲み放題\n　男性 90分 1,100円／女性 時間無制限 550円\n\n🍸 Bar Plan（お酒の飲み放題）\n・男性 90分 2,650円／女性 時間無制限 1,100円\n―――――――\n\n来店前に【保存】しておくと便利です📌\nご予約・料金はプロフィールのリンクから。\n\n#秋田夜カフェ #秋田カフェ #秋田市 #川反 #夜カフェ #セレネス #料金改定 #仕事帰り #一人カフェ";
  const KT_GBP = "12月10日（木）から、Cafe Planに男性向けの「ワンドリンク制（30分330円＋ドリンク）」ができます☕️\n仕事帰りの30分だけの寄り道にもどうぞ。\nソフトドリンク飲み放題（男性90分1,100円・女性時間無制限550円）も、これまでどおりご利用いただけます。Cafe Planでも、お酒は単品でご注文いただけます。";
  const KT_ST_PRE = "【12/10〜】男性も30分330円から☕️\nCafe Planにワンドリンク制ができます\nくわしくは投稿をチェック👆";
  const KT_ST_EVE = "明日12/10から☕️\n男性のワンドリンク制（30分330円＋ドリンク）がはじまります\n仕事帰りに、気軽にどうぞ🌙";
  const KT_ST_DAY = "本日から、男性のワンドリンク制スタート☕️\n30分330円＋ドリンクで、気軽にどうぞ🌙";
  const KAITEI = [
    { id: "kaitei-blog", date: "2026-12-02", time: "", ch: "blog", title: "ブログ（News）：12/10からCafe Planの料金改定", memo: "✍️で決めた文が入ります。種類は「News」で投稿", topic: "price", text: { blogTitle: KT_BLOG_TITLE, blogBody: KT_BLOG, blogType: "news" } },
    { id: "kaitei-gbp", date: "2026-12-02", time: "", ch: "gbp", title: "Google：12/10から男性ワンドリンク制", memo: "ボタンは「詳細」→料金のページ。写真は料金ワンポイント（男性向け）", topic: "price", text: { gbpBody: KT_GBP } },
    { id: "kaitei-igp", date: "2026-12-02", time: "18:30", ch: "igp", title: "インスタ：12/10〜 料金改定のお知らせ", memo: "画像タブ「料金ワンポイント」の男性向けの画像と一緒に", topic: "price", text: { igBody: KT_IG } },
    { id: "kaitei-st1", date: "2026-12-07", time: "17:00", ch: "story", title: "ストーリーズ：【12/10〜】男性も30分330円から", memo: "料金改定の投稿をシェアして", topic: "price", text: { storyBody: KT_ST_PRE } },
    { id: "kaitei-st2", date: "2026-12-09", time: "17:00", ch: "story", title: "ストーリーズ：明日12/10からワンドリンク制", memo: "", topic: "price", text: { storyBody: KT_ST_EVE } },
    { id: "kaitei-st3", date: "2026-12-10", time: "17:00", ch: "story", title: "ストーリーズ：本日から男性のワンドリンク制スタート", memo: "", topic: "price", text: { storyBody: KT_ST_DAY } }
  ];
  // まだ入っていなければ、一度だけ足す（ほかの予定はそのまま。消した予定は戻さない）
  function fixXmasHours(a) {
    let ch = false;
    a.forEach(x => {
      if (/24\/25は(1|3)時まで/.test(x.title)) { x.title = x.title.replace(/24\/25は(1|3)時まで/, "24は1時・25は3時まで"); ch = true; }
      if (x.date === "2026-12-25" && /今夜は1時まで営業/.test(x.title)) { x.title = "ストーリーズ：今夜は3時まで営業（クリスマス）"; ch = true; }
    });
    if (ch) save(a);
    return a;
  }
  // 予定の「投稿する文」を入れる欄（どこに投稿するかで決まる）
  const TEXT_KEY = { story: "storyBody", igp: "igBody", reel: "reelBody", gbp: "gbpBody", blog: "blogBody" };
  // 12/4（金）のストーリーズ：決めた文を一度だけ入れる
  const ST_1204 = "【1枚目】今夜の営業（画像タブ「今夜の営業」）\n今夜も営業します🌙\n\n12/4（金）\n19:00〜3:00\n\n金曜の夜は、ゆっくり遅くまで☕️🍸\n→ スタンプ：位置情報（セレネス）／リンク（WEB予約）\n\n【2枚目】週末の営業（店内やコーヒーの写真）\n週末の営業\n━━━━━━━━\n12/5（土）19:00〜3:00\n12/6（日）19:00〜1:00\n━━━━━━━━\n※12/9（水）は定休日です\n\n【3枚目】問いかけ（コーヒーかお酒のアップ）\n今夜の一杯は、どっち？\n→ スタンプ：アンケート「☕️ コーヒー」／「🍸 お酒」";
  function patch1204(a) {
    try { if (localStorage.getItem("postTool_p1204")) return a; } catch (e) {}
    const x = a.find(y => y.date === "2026-12-04" && y.ch === "story");
    if (x) { x.text = Object.assign({}, x.text, { storyBody: ST_1204 }); x.memo = "3枚（今夜の営業・週末の営業・アンケート）。✎で文を見る／✍️でストーリーズの欄に入る"; save(a); }
    try { localStorage.setItem("postTool_p1204", "1"); } catch (e) {}
    return a;
  }
  // 年末年始の投稿：決めた文を入れる（文がまだ入っていない予定だけ。自分で書いた文は上書きしない）
  const NY_TEXT = [
    ["2026-12-26", "igp", "【クリスマスのお礼】🎄\n\nクリスマスにご来店くださった皆さま、\n本当にありがとうございました！\n\nおひとりでゆっくり過ごされた方、\nおふたりで来てくださった方、\nお友だち同士でにぎやかに楽しんでくださった方。\nたくさんの笑顔に会えて、\nとてもうれしい夜になりました☕️🍸\n\n今年も残りわずかとなりました。\n年内は12/30（水）まで営業しています。\n忘年会や、一年のしめくくりの一杯に、\nぜひお立ち寄りください🌙\n\n年末年始の営業日は、\nプロフィールのリンクからご確認いただけます。\n\n#セレネス #秋田 #川反 #秋田市 #夜カフェ #秋田カフェ #カフェバー #クリスマス #ありがとうございました #年末"],
    ["2026-12-30", "igp", "【本日、年内最終営業です】🌙\n\n今年も Café & Bar Sereness に\nご来店いただき、本当にありがとうございました。\n\n今夜が年内最後の営業です。\n一年のしめくくりに、ゆっくり一杯いかがですか☕️🍸\n\n新年は1/4（月）から営業いたします。\n来年もどうぞよろしくお願いいたします。\n\n皆さま、よいお年をお迎えください🎍\n\n#セレネス #秋田 #川反 #秋田市 #夜カフェ #秋田カフェ #カフェバー #年内最終営業 #よいお年を"],
    ["2027-01-01", "igp", "【あけましておめでとうございます】🎍\n\n旧年中は、Café & Bar Sereness に\nご来店いただき、本当にありがとうございました。\n\n今年も、ほっとひと息つける夜の居場所として、\nおいしいドリンクとスイーツ、\n楽しい時間をご用意してお待ちしています☕️🌙\n\n新年は1/4（月）から営業いたします。\n本年もどうぞよろしくお願いいたします。\n\n#セレネス #秋田 #川反 #秋田市 #夜カフェ #秋田カフェ #カフェバー #謹賀新年 #あけましておめでとうございます #2027"],
    ["2027-01-04", "story", "本日から通常営業です🎍\n\n今年もよろしくお願いいたします☕️🌙\n新年最初の一杯に、ぜひお立ち寄りください\n\n→ スタンプ：位置情報（セレネス）"]
  ];
  function patchNewYear(a) {
    let ch = false;
    NY_TEXT.forEach(([date, chn, body]) => {
      const x = a.find(y => y.date === date && y.ch === chn);
      const k = TEXT_KEY[chn];
      if (!x || (x.text && x.text[k])) return;
      x.text = Object.assign({}, x.text, { [k]: body });
      if (!/✍️/.test(x.memo || "")) x.memo = (x.memo ? x.memo + "。" : "") + "✍️で文が入ります";
      ch = true;
    });
    if (ch) save(a);
    return a;
  }
  // ===== 1月の配信スケジュール（一度だけ足す。消した予定は戻さない） =====
  const JAN = [
    // 1週：新年の営業スタート・新年会
    ["2027-01-05", "", "gbp", "Google：新年の営業スタート・1月の営業日", "水曜定休（1/6・13・20・27）。ボタン「詳細」→営業日のページ", "notice"],
    ["2027-01-07", "18:30", "igp", "インスタ：新年会・女子会のご予約受付中", "グループ席・乾杯の写真で", "style"],
    ["2027-01-08", "17:00", "story", "ストーリーズ：今夜の営業＋週末の営業", "画像タブ「今夜の営業」", "notice"],
    ["2027-01-09", "19:00", "reel", "リール：新年最初の一杯（乾杯・カウンターの灯り）", "インスタタブ→リール台本", "style"],
    ["2027-01-10", "17:00", "story", "ストーリーズ：今夜は祝前日・3時まで営業（明日1/11成人の日も営業）", "", "notice"],
    // 2週：冬のあったかメニュー
    ["2027-01-11", "", "prep", "撮影：おしるこ・ホットドリンク（湯気・注ぐ瞬間）", "営業前に。湯気は暗い背景で撮るときれい", ""],
    ["2027-01-12", "", "blog", "ブログ：冬の夜に、あたたかい一杯を（ホットドリンク・おしるこ）", "", "sweets"],
    ["2027-01-12", "", "gbp", "Google：冬のあったかメニュー", "ボタン→フード＆スイーツのメニュー", "sweets"],
    ["2027-01-14", "18:30", "igp", "インスタ：冬のあったかメニュー", "", "sweets"],
    ["2027-01-15", "17:00", "story", "ストーリーズ：今夜の営業", "", "notice"],
    ["2027-01-16", "19:00", "reel", "リール：湯気と灯り（ホットドリンクを注ぐ瞬間）", "", "sweets"],
    // 3週：雪の日は屋内で遊ぶ
    ["2027-01-18", "", "prep", "撮影：ダーツ・レトロゲーム・ボードゲーム・カラオケ", "手元のアップと、遊んでいる雰囲気", ""],
    ["2027-01-19", "", "blog", "ブログ：雪の夜は屋内で遊ぼう（カラオケ・ダーツ・ボード・レトロゲーム）", "", "style"],
    ["2027-01-19", "", "gbp", "Google：カラオケ歌い放題・ダーツ無料の夜カフェ", "ボタン「詳細」→料金のページ", "style"],
    ["2027-01-21", "18:30", "igp", "インスタ：遊べる夜カフェ（カラオケ・ダーツ・ゲーム）", "写真3〜5枚", "style"],
    ["2027-01-22", "17:00", "story", "ストーリーズ：今夜の営業", "", "notice"],
    ["2027-01-23", "19:00", "reel", "リール：ダーツ・レトロゲームで遊ぶ夜", "", "style"],
    // 4週：おひとりさま・2月の予告
    ["2027-01-26", "", "blog", "ブログ：おひとりさまの夜カフェ（仕事帰りの30分から）", "", "price"],
    ["2027-01-26", "", "gbp", "Google：おひとりさまも気軽に", "", "price"],
    ["2027-01-28", "18:30", "igp", "インスタ：2月の予告（バレンタイン準備中）", "", "free"],
    ["2027-01-29", "17:00", "story", "ストーリーズ：今夜の営業＋週末の営業", "", "notice"],
    ["2027-01-30", "18:30", "igp", "インスタ：2月の営業日", "画像タブ「営業日 来月」＋一緒に投稿する文", "notice"],
    ["2027-01-31", "", "other", "効果の記録（1月分）", "記録タブに数字を入れる", ""]
  ];
  // 1月の予定の「投稿する文」（JAN の番号ごと）
  const JAN_TEXT = {"0": {"gbpBody": "新年は1/4（月）から営業しています🎍\n1月も水曜定休（1/6・13・20・27）、19:00からの営業です。\n月〜木・日は翌1:00まで、金・土・祝前日は翌3:00まで。\n今年も、ほっとひと息つける夜の居場所として、お待ちしています☕️🌙"}, "1": {"igBody": "【新年会・女子会のご予約受付中】🥂\n\n新しい年のはじまりに、\nみんなで集まる夜はセレネスで。\n\n☕ 女性は時間無制限 550円〜\n🎤 カラオケ歌い放題\n🎯 ダーツ無料\n🎲 ボード・レトロゲームも\n\nお酒が飲めない方も、\nソフトドリンク飲み放題で一緒に楽しめます。\n\nご予約は、プロフィールのリンクから📅\n\n#セレネス #秋田 #川反 #秋田市 #夜カフェ #秋田カフェ #秋田夜カフェ #カフェバー #新年会 #女子会 #秋田女子会"}, "2": {"storyBody": "【1枚目】今夜の営業（画像タブ「今夜の営業」）\n今夜も営業します🌙\n\n1/8（金）\n19:00〜翌3:00\n\n【2枚目】週末の営業\n1/9（土）19:00〜翌3:00\n1/10（日）19:00〜翌3:00（祝前日）\n\n→ スタンプ：位置情報（セレネス）／リンク（予約）"}, "3": {"reelBody": "【リール台本：新年最初の一杯】（15秒）\n\n① カウンターの灯り・キャンドル（2秒）\n文字：新年最初の一杯は\n② グラスに注ぐ／コーヒーの湯気（3秒）\n文字：ここで、ゆっくり\n③ 乾杯の手元（3秒）\n文字：今年もよろしくお願いします\n④ 店内の全体・入口（3秒）\n文字：秋田・川反の夜カフェ セレネス\n\n【投稿文】\n新年最初の一杯は、セレネスで🥂☕️\n今年もほっとひと息つける夜を、ご用意してお待ちしています。\n\n🕖 19:00〜（水曜定休）\n📍 秋田市大町 SCビル2F\n\n#セレネス #秋田 #川反 #秋田市 #夜カフェ #秋田カフェ #秋田夜カフェ #カフェバー #新年 #乾杯"}, "4": {"storyBody": "今夜は祝前日なので\n翌3:00まで営業します🌙\n\n1/10（日）19:00〜翌3:00\n明日1/11（月・成人の日）も\n19:00から営業しています\n\n→ スタンプ：位置情報（セレネス）"}, "6": {"blogTitle": "冬の夜に、あたたかい一杯を｜おしること温かいドリンク（秋田市川反の夜カフェ）", "blogBody": "秋田市川反の夜カフェ「Café & Bar Sereness（セレネス）」です。\n1月の秋田は、雪の日が多く、夜はぐっと冷えこみます。\nそんな夜に、ほっと体があたたまるメニューをご紹介します。\n\n■ おしるこ（300円）\nあたたかいおしるこは、冬の夜のおやつにぴったり。\n仕事帰りや、飲んだあとのしめにもどうぞ。\n\n■ あたたかいドリンク\nコーヒーなど、温かいドリンクもご用意しています。\nCafe Planなら、ソフトドリンクが飲み放題（女性は時間無制限550円、男性は90分1,100円）。\n男性は30分330円＋ドリンク1杯の「ワンドリンク制」もあります。\n\n■ 雪の日のお出かけに\n店内はあたたかく、カラオケやダーツ、ボード・レトロゲームでゆっくり過ごせます。\n\n■ 営業時間\n月〜木・日 19:00〜翌1:00／金・土・祝前日 19:00〜翌3:00（水曜定休）\n秋田市大町 SCビル2F\n\n冬の夜、あたたかい一杯で、ほっとひと息つきに来てください。"}, "7": {"gbpBody": "冬の夜に、あたたかいメニューはいかがですか☕️\nおしるこ（300円）や温かいドリンクをご用意しています。\n雪の日も、店内でゆっくり過ごしてください。\n19:00〜（水曜定休）"}, "8": {"igBody": "【冬のあったかメニュー】☕️❄️\n\n雪の夜は、あたたかい一杯で\nほっとひと息つきませんか。\n\n🥣 おしるこ 300円\n☕ 温かいドリンクも\n\n仕事帰りのひと休みや、\n飲んだあとのしめにもどうぞ。\n\n🕖 19:00〜（水曜定休）\n📍 秋田市大町 SCビル2F\n\n#セレネス #秋田 #川反 #秋田市 #夜カフェ #秋田カフェ #秋田夜カフェ #カフェバー #おしるこ #冬スイーツ #ホットドリンク"}, "9": {"storyBody": "今夜も営業します🌙\n\n1/15（金）\n19:00〜翌3:00\n\n寒い夜は、あたたかい一杯を☕️\n→ スタンプ：位置情報（セレネス）"}, "10": {"reelBody": "【リール台本：湯気と灯り】（10秒）\n\n① 暗い店内にキャンドルの灯り（2秒）\n② 温かいドリンクを注ぐ・湯気のアップ（4秒）\n文字：雪の夜は、あたたかい一杯を\n③ おしるこのアップ（2秒）\n文字：おしるこ 300円\n④ カップを両手で持つ手元（2秒）\n文字：秋田・川反の夜カフェ セレネス\n\n【投稿文】\n雪の夜は、あたたかい一杯で☕️❄️\nおしるこ（300円）や温かいドリンクで、ほっとひと息。\n\n🕖 19:00〜（水曜定休）\n\n#セレネス #秋田 #川反 #秋田市 #夜カフェ #秋田カフェ #秋田夜カフェ #カフェバー #湯気 #冬の夜"}, "12": {"blogTitle": "雪の夜は屋内で遊ぼう｜カラオケ歌い放題・ダーツ無料の夜カフェ（秋田市川反）", "blogBody": "秋田市川反の夜カフェ「Café & Bar Sereness（セレネス）」です。\n雪で外を歩くのがおっくうな季節。そんな夜は、あたたかい店内で遊びませんか。\n\n■ カラオケ歌い放題\n料金の中で、カラオケが歌い放題です。おひとりでも、グループでもどうぞ。\n\n■ ダーツ無料\nダーツも無料で遊べます。はじめての方も、スタッフに気軽に声をかけてください。\n\n■ ボード・レトロゲーム\nボードゲームは遊び放題。レトロゲームは30分100円で遊べます。\n\n■ スポーツ観戦も\nスポーツ観戦もできます。\n\n■ 料金\nCafe Plan：女性は時間無制限550円、男性は30分330円＋ドリンク1杯（ソフトドリンク飲み放題は90分1,100円）\nBar Plan：女性は時間無制限1,100円、男性は90分2,650円（お酒も飲み放題・有料メニューを除く）\n\n■ 営業時間\n月〜木・日 19:00〜翌1:00／金・土・祝前日 19:00〜翌3:00（水曜定休）\n秋田市大町 SCビル2F\n\n雪の夜も、セレネスで楽しい時間をお過ごしください。"}, "13": {"gbpBody": "カラオケ歌い放題・ダーツ無料の夜カフェです🎤🎯\nボードゲームは遊び放題、レトロゲームは30分100円。\n雪の夜も、あたたかい店内で遊べます。\n女性は時間無制限550円〜。19:00〜（水曜定休）"}, "14": {"igBody": "【遊べる夜カフェ】🎤🎯🎲\n\n雪の夜は、あたたかい店内で\nたくさん遊びませんか？\n\n🎤 カラオケ歌い放題\n🎯 ダーツ無料\n🎲 ボードゲーム遊び放題\n🕹 レトロゲーム（30分100円）\n\nおひとりでも、お友だちとでも。\nはじめての方も、遊び方はスタッフに\n気軽に聞いてください😊\n\n🕖 19:00〜（水曜定休）\n📍 秋田市大町 SCビル2F\n\n#セレネス #秋田 #川反 #秋田市 #夜カフェ #秋田カフェ #秋田夜カフェ #カフェバー #秋田カラオケ #ダーツ #ボードゲーム #レトロゲーム"}, "15": {"storyBody": "今夜も営業します🌙\n\n1/22（金）\n19:00〜翌3:00\n\n🎤カラオケ・🎯ダーツで遊べます\n→ スタンプ：位置情報（セレネス）"}, "16": {"reelBody": "【リール台本：遊ぶ夜】（15秒）\n\n① ダーツを投げる手元（3秒）\n文字：ダーツ無料\n② レトロゲームの画面・コントローラー（3秒）\n文字：レトロゲームも\n③ ボードゲームを囲む手元（3秒）\n文字：ボードゲーム遊び放題\n④ マイク・カラオケの画面（3秒）\n文字：カラオケ歌い放題\n⑤ 店内の全体（3秒）\n文字：秋田・川反の夜カフェ セレネス\n\n【投稿文】\n雪の夜は、屋内で遊ぼう🎤🎯🎲\nカラオケ歌い放題・ダーツ無料・ボードゲーム・レトロゲーム（30分100円）\n\n🕖 19:00〜（水曜定休）\n\n#セレネス #秋田 #川反 #秋田市 #夜カフェ #秋田カフェ #秋田夜カフェ #カフェバー #秋田カラオケ #ダーツ #レトロゲーム"}, "17": {"blogTitle": "おひとりさまの夜カフェ｜仕事帰りの30分から（秋田市川反）", "blogBody": "秋田市川反の夜カフェ「Café & Bar Sereness（セレネス）」です。\n「ひとりで入っても大丈夫？」と聞かれることがあります。もちろん大丈夫です。おひとりさまも、たくさん来てくださっています。\n\n■ 男性は30分330円から\nCafe Planの「ワンドリンク制」なら、30分330円＋ドリンク1杯。仕事帰りに、30分だけ寄り道するのにぴったりです。\nゆっくりしたい日は、ソフトドリンク飲み放題（90分1,100円）もあります。\n\n■ 女性は時間無制限550円\n女性はソフトドリンク飲み放題で、時間無制限550円。好きなだけ、ゆっくり過ごせます。\n\n■ ひとりでも過ごしやすい\nカウンターで、スタッフとおしゃべりしながら。カラオケを歌ったり、ダーツをしたり、ひとりの時間も楽しめます。\n\n■ 営業時間\n月〜木・日 19:00〜翌1:00／金・土・祝前日 19:00〜翌3:00（水曜定休）\n秋田市大町 SCビル2F\n\nひとりの夜に、ふらっと立ち寄れる場所として、お待ちしています。"}, "18": {"gbpBody": "おひとりさまも、気軽にどうぞ☕️\n男性は30分330円＋ドリンク1杯から、女性は時間無制限550円。\n仕事帰りの30分だけの寄り道にも。\n19:00〜（水曜定休）"}, "19": {"igBody": "【2月の予告】💝\n\n2月はバレンタインの季節。\nセレネスでも、ただいま準備中です🍫\n\nくわしくは、また投稿でお知らせします。\nお楽しみに！\n\n#セレネス #秋田 #川反 #秋田市 #夜カフェ #秋田カフェ #秋田夜カフェ #カフェバー #バレンタイン #予告"}, "20": {"storyBody": "【1枚目】今夜の営業\n今夜も営業します🌙\n\n1/29（金）\n19:00〜翌3:00\n\n【2枚目】週末の営業\n1/30（土）19:00〜翌3:00\n1/31（日）19:00〜翌1:00\n\n→ スタンプ：位置情報（セレネス）／リンク（予約）"}, "21": {"igBody": "【2月の営業日】📅\n\n2月の営業日のお知らせです。\n（画像タブ「営業日 来月」の画像と一緒に投稿）\n\n🕖 19:00〜\n月〜木・日 翌1:00まで\n金・土・祝前日 翌3:00まで\n水曜定休\n\n臨時のお休みは、ストーリーズでもお知らせします。\n2月も、どうぞよろしくお願いいたします☕️🌙\n\n#セレネス #秋田 #川反 #秋田市 #夜カフェ #秋田カフェ #秋田夜カフェ #カフェバー #営業日"}};
  function addJan(a) {
    try { if (localStorage.getItem("postTool_jan2027")) return addJanText(a); } catch (e) {}
    let added = false;
    JAN.forEach(([date, time, ch, title, memo, topic], i) => {
      const id = "jan27-" + i;
      if (a.some(x => x.id === id || (x.date === date && x.ch === ch && x.title === title))) return;
      a.push({ id, date, time, ch, title, memo, topic, done: false }); added = true;
    });
    try { localStorage.setItem("postTool_jan2027", "1"); } catch (e) {}
    if (added) save(a);
    return addJanText(a);
  }
  // 1月の予定に文を入れる（文がまだ入っていない予定だけ。自分で書いた文は上書きしない）
  function addJanText(a) {
    let ch = false;
    JAN.forEach(([date, time, chn, title], i) => {
      const t = JAN_TEXT[i]; if (!t) return;
      const x = a.find(y => y.id === "jan27-" + i) || a.find(y => y.date === date && y.ch === chn && y.title === title);
      const k = TEXT_KEY[chn];
      if (!x || (x.text && x.text[k])) return;
      x.text = Object.assign({}, x.text, t);
      if (!/✍️/.test(x.memo || "")) x.memo = (x.memo ? x.memo + "。" : "") + "✍️で文が入ります";
      ch = true;
    });
    if (ch) save(a);
    return a;
  }
  function addKaitei(a) {
    let added = false;
    try { if (localStorage.getItem("postTool_kaiteiAdded")) return a; } catch (e) {}
    KAITEI.forEach(k => { if (!a.some(x => x.id === k.id)) { a.push(Object.assign({ done: false }, k)); added = true; } });
    try { localStorage.setItem("postTool_kaiteiAdded", "1"); } catch (e) {}
    if (added) save(a);
    return a;
  }

  const ymdS = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  let view = "soon", editing = null;

  function render() {
    const all = load().sort((a, b) => (a.date + (a.time || "99")) < (b.date + (b.time || "99")) ? -1 : 1);
    const today = ymdS(new Date());
    const d14 = new Date(); d14.setDate(d14.getDate() + 13); const until = ymdS(d14);
    const list = all.filter(x => view === "all" ? true : view === "todo" ? !x.done : view === "soon" ? ((x.date >= today && x.date <= until) || (!x.done && x.date < today)) : (x.date >= today || !x.done));
    const box = $("schedList");
    const late = all.filter(x => !x.done && x.date < today).length;
    $("schedSummary").innerHTML = "全" + all.length + "件・済み " + all.filter(x => x.done).length + "件" + (late ? '　<b style="color:#B9564A">期限すぎ ' + late + "件</b>" : "");
    if (!list.length) { box.innerHTML = '<p class="hint">' + (view === "soon" ? "2週間以内の予定はありません。" : "予定はありません。") + "「＋ 追加」で入れてください。</p>"; renderToday(); return; }
    let html = "", lastDate = "";
    list.forEach(x => {
      if (x.date !== lastDate) {
        const d = new Date(x.date + "T00:00:00");
        html += '<div class="sDate' + (x.date === today ? " today" : "") + '">' + (d.getMonth() + 1) + "/" + d.getDate() + "（" + WDJ[d.getDay()] + "）" + (x.date === today ? "　今日" : "") + "</div>";
        lastDate = x.date;
      }
      const c = CH[x.ch] || CH.other, isLate = !x.done && x.date < today;
      html += '<div class="sItem' + (x.done ? " done" : "") + (isLate ? " late" : "") + '" data-id="' + x.id + '">' +
        '<label class="sCheck"><input type="checkbox" ' + (x.done ? "checked" : "") + ' data-act="done"></label>' +
        '<div class="sBody"><div class="sTop"><span class="sCh" style="background:' + c.color + '">' + c.label + "</span>" + (x.time ? '<span class="sTime">' + esc(x.time) + "</span>" : "") + "</div>" +
        '<div class="sTitle">' + esc(String(x.title).replace(/^(ブログ|Google|インスタ|リール|ストーリーズ|撮影)：/, "")) + "</div>" + (x.memo ? '<div class="sMemo">' + esc(x.memo) + "</div>" : "") + "</div>" +
        '<div class="sBtns">' + (x.topic || x.text ? '<button type="button" data-act="make" aria-label="この話題で文を作る" title="この話題で文を作る">✍️</button>' : "") +
        '<button type="button" data-act="edit" aria-label="編集">✎</button><button type="button" data-act="del" aria-label="削除">🗑</button></div></div>';
    });
    box.innerHTML = html;
    renderToday();
  }

  // ===== ① 今日やること（今日の予定＋過ぎたのにまだの予定） =====
  let todayOpenedOnce = false;
  function renderToday() {
    const box = $("todayBox"); if (!box) return;
    const today = ymdS(new Date());
    const all = load().sort((a, b) => (a.date + (a.time || "99")) < (b.date + (b.time || "99")) ? -1 : 1);
    const items = all.filter(x => x.date === today || (x.date < today && !x.done));
    const rest = items.filter(x => !x.done).length;
    if (!items.length) { box.hidden = true; return; }
    box.hidden = false;
    const det = box.querySelector("details"), wasOpen = det ? det.open : null;
    const open = wasOpen === null ? rest > 0 : wasOpen;
    box.innerHTML = "<details" + (open ? " open" : "") + '><summary class="tdHead">📌 今日やること <b>' + rest + "</b>件" + (items.length > rest ? "（済み " + (items.length - rest) + "）" : "") + (rest === 0 ? "　👍 ぜんぶ済みました" : "") + "</summary>" +
      items.map(x => {
        const c = CH[x.ch] || CH.other, late = x.date < today;
        const d = new Date(x.date + "T00:00:00");
        return '<div class="tdItem' + (x.done ? " done" : "") + '" data-id="' + x.id + '"><div class="sBody"><div class="sTop"><span class="sCh" style="background:' + c.color + '">' + c.label + "</span>" +
          (late ? '<span class="tdLate">' + (d.getMonth() + 1) + "/" + d.getDate() + "の分</span>" : "") + (x.time ? '<span class="sTime">' + esc(x.time) + "</span>" : "") + "</div>" +
          '<div class="sTitle">' + esc(String(x.title).replace(/^(ブログ|Google|インスタ|リール|ストーリーズ|撮影)：/, "")) + "</div></div>" +
          '<div class="tdBtns">' + (x.topic && !x.done ? '<button type="button" class="btn" data-act="make">✍️ 文を作る</button>' : "") +
          '<button type="button" class="btn' + (x.done ? "" : " main") + '" data-act="toggle">' + (x.done ? "戻す" : "✓ やった") + "</button></div></div>";
      }).join("") + "</details>";
  }

  // ===== ② iPhone のカレンダーに入れる（.ics・通知つき） =====
  function icsText(items) {
    const pad = n => String(n).padStart(2, "0");
    const stamp = d => d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + "T" + pad(d.getHours()) + pad(d.getMinutes()) + "00";
    const escI = t => String(t || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/[,;]/g, m => "\\" + m);
    const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Sereness//PostTool//JA", "CALSCALE:GREGORIAN", "X-WR-CALNAME:セレネス 配信スケジュール"];
    const now = new Date();
    items.forEach(x => {
      const [y, m, d] = x.date.split("-").map(Number), [hh, mm] = (x.time || "10:00").split(":").map(Number);
      const st = new Date(y, m - 1, d, hh, mm), en = new Date(st.getTime() + 30 * 60000);
      const c = CH[x.ch] || CH.other;
      L.push("BEGIN:VEVENT", "UID:" + x.id + "@sereness-post-tool", "DTSTAMP:" + stamp(now), "DTSTART:" + stamp(st), "DTEND:" + stamp(en),
        "SUMMARY:" + escI("【" + c.label + "】" + String(x.title).replace(/^(ブログ|Google|インスタ|リール|ストーリーズ|撮影)：/, "")),
        "DESCRIPTION:" + escI((x.memo ? x.memo + "\n" : "") + "投稿づくりツール：https://sereness25-cyber.github.io/Cafe-Bar-Sereness/post-tool.html"),
        "URL:https://sereness25-cyber.github.io/Cafe-Bar-Sereness/post-tool.html",
        "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + escI(c.label + "の時間です"), "TRIGGER:PT0M", "END:VALARM", "END:VEVENT");
    });
    L.push("END:VCALENDAR");
    return L.join("\r\n");
  }
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  // iPhone：予定ファイルを Safari で直接開く →「カレンダーに追加」の画面が出る
  // パソコンなど：ファイルをダウンロード（開くとカレンダーに入る）
  // iPhone：予定ファイルをお店の Apps Script に一時保存して、そのURLを Safari で開く →「カレンダーに追加」の画面が出る
  // パソコンなど：ファイルをダウンロード（開くとカレンダーに入る）
  const GAS = "https://script.google.com/macros/s/AKfycbzQRAhDa8-BhxaB6IqsQ-hTmkAYLlu_x-5VK44U20hibIarUrgLSGz7wmZDgPgFsQKD6g/exec";
  async function openIcs(text, name) {
    if (!isIOS) {
      const file = new File([text], name, { type: "text/calendar" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); a.remove();
      return;
    }
    // 押したすぐあとに窓を開いておく（あとから開くと iPhone にブロックされるため）
    let w = null; try { w = window.open("", "_blank"); } catch (e) {}
    if (w) { try { w.document.write('<meta name="viewport" content="width=device-width"><p style="font:16px sans-serif;padding:24px">カレンダーの準備中です…</p>'); } catch (e) {} }
    if (window.toast) toast("カレンダーの準備中…");
    try {
      const r = await fetch(GAS, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ type: "ics_save", ics: text }) });
      const j = await r.json();
      if (j.status !== "success" || !j.id) throw new Error(j.message || "ng");
      const url = GAS + "?ics=" + encodeURIComponent(j.id);
      if (w) w.location.href = url; else location.href = url;
    } catch (e) {
      if (w) try { w.close(); } catch (er) {}
      alert("カレンダーに入れられませんでした。\n\nお店の Apps Script に「カレンダー連携」のコードが入っていないか、新しいバージョンでデプロイされていない可能性があります。\n（入れ方は、チャットでお送りした手順を見てください）");
    }
  }
  function exportIcs() {
    const today = ymdS(new Date());
    const items = load().filter(x => !x.done && x.date >= today);
    if (!items.length) { alert("これからの予定がありません"); return; }
    if (!confirm("これからの予定 " + items.length + " 件を、カレンダーに入れます。\n予定の時間（時間がない予定は10:00）に通知が来ます。\n\n次の画面で「すべて追加」を押してください。\n※同じ予定をもう一度入れると、2つずつ並ぶことがあります。")) return;
    openIcs(icsText(items), "sereness-schedule.ics");
  }
  function exportOne(x) {
    openIcs(icsText([x]), "sereness-" + x.date + ".ics");
  }

  function openForm(item) {
    editing = item ? item.id : null;
    const f = $("schedForm");
    f.hidden = false;
    $("sfHead").textContent = item ? "予定を編集" : "予定を追加";
    $("sfDate").value = item ? item.date : ymdS(new Date());
    $("sfTime").value = item ? (item.time || "") : "";
    $("sfCh").value = item ? item.ch : "igp";
    $("sfTitle").value = item ? item.title : "";
    $("sfMemo").value = item ? (item.memo || "") : "";
    $("sfTopic").value = item ? (item.topic || "") : "";
    $("sfText").value = item && item.text ? (item.text[TEXT_KEY[item.ch]] || "") : "";
    $("sfTitle").focus({ preventScroll: true });
    f.scrollIntoView({ block: "start" });
  }
  function closeForm() { $("schedForm").hidden = true; editing = null; }

  function setup() {
    $("sfCh").innerHTML = Object.keys(CH).map(k => '<option value="' + k + '">' + CH[k].label + "</option>").join("");
    $("sfTopic").innerHTML = Object.keys(TOPICS).map(k => '<option value="' + k + '">' + TOPICS[k] + "</option>").join("");
    $("schedAdd").onclick = () => openForm(null);
    $("sfCancel").onclick = closeForm;
    $("sfSave").onclick = () => {
      const date = $("sfDate").value, title = $("sfTitle").value.trim();
      if (!date || !title) { alert("日にちと内容を入れてください"); return; }
      const a = load(), rec = { date, time: $("sfTime").value, ch: $("sfCh").value, title, memo: $("sfMemo").value.trim(), topic: $("sfTopic").value };
      const tv = $("sfText").value.replace(/\r/g, "").trim(), tk = TEXT_KEY[rec.ch];
      if (editing) {
        const x = a.find(y => y.id === editing);
        if (x) {
          Object.assign(x, rec);
          if (tk) { x.text = Object.assign({}, x.text); if (tv) x.text[tk] = tv; else delete x.text[tk]; if (!Object.keys(x.text).length) delete x.text; }
        }
      }
      else a.push(Object.assign({ id: uid(), done: false }, rec, tv && tk ? { text: { [tk]: tv } } : {}));
      save(a); closeForm(); render(); if (window.toast) toast(editing ? "直しました" : "追加しました");
    };
    document.querySelectorAll("#schedView button").forEach(b => b.onclick = () => {
      view = b.dataset.view; document.querySelectorAll("#schedView button").forEach(x => x.classList.toggle("on", x === b)); render();
    });
    const onAct = e => {
      const el = e.target.closest("[data-act]"); if (!el) return;
      const row = e.target.closest(".sItem, .tdItem"), id = row && row.dataset.id, a = load(), x = a.find(y => y.id === id);
      if (!x) return;
      const act = el.dataset.act;
      if (act === "done") { x.done = el.checked; save(a); render(); }
      else if (act === "toggle") { x.done = !x.done; save(a); render(); if (window.toast && x.done) toast("おつかれさまです☕️"); }
      else if (act === "edit") openForm(x);
      else if (act === "cal") exportOne(x);
      else if (act === "del") { if (confirm("「" + x.title + "」を削除しますか？")) { save(a.filter(y => y.id !== id)); render(); } }
      else if (act === "make") {
        if (typeof current !== "undefined" && (x.topic || x.text)) {
          if (x.topic) { current = x.topic; if (typeof angleShift !== "undefined") angleShift = 0; window.render(); }
          const go = x.ch === "blog" ? "blog" : x.ch === "gbp" ? "gbp" : (x.ch === "igp" || x.ch === "reel" || x.ch === "story") ? "ig" : "topic";
          if (window.ptShowTab) window.ptShowTab(go); else { const btn = document.querySelector('#tabs button[data-tab="' + go + '"]'); if (btn) btn.click(); }
          if (go === "ig") { const pane = x.ch === "reel" ? "igReel" : x.ch === "story" ? "igStory" : "igPost"; const pb = document.querySelector('#igSeg button[data-pane="' + pane + '"]'); if (pb) pb.click(); }
          if (go === "gbp") { const pb = document.querySelector('#gbpSeg button[data-pane="gbpPostPane"]'); if (pb) pb.click(); }
          // 決めた文がある予定は、その文をそのまま入れる
          if (x.text) {   // テンプレとしては保存しない（いつもの「料金」の文はそのまま）
            Object.entries(x.text).forEach(([id, v]) => { const el = document.getElementById(id); if (el) el.value = v; });
            if (typeof counts === "function") counts(); if (typeof seoCheck === "function") seoCheck();
            if (window.toast) toast("決めた文を入れました");
          }
        }
      }
    };
    $("schedList").addEventListener("click", onAct);
    if ($("todayBox")) $("todayBox").addEventListener("click", onAct);
    if ($("schedIcs")) $("schedIcs").onclick = exportIcs;
    $("schedReset").onclick = () => {
      if (!confirm("相談して決めた配信スケジュールに入れ直します。いまの予定（追加・編集した分も）は消えます。よろしいですか？")) return;
      try { localStorage.removeItem("postTool_kaiteiAdded"); } catch (e) {} save(seed()); render(); if (window.toast) toast("入れ直しました");
    };
    $("schedExport").onclick = () => {
      const t = JSON.stringify(load());
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => alert("予定をコピーしました。別の端末で「読み込み」を押して貼り付けてください。"), () => prompt("この文字をコピーしてください", t));
    };
    $("schedImport").onclick = () => {
      const t = prompt("「書き出し」でコピーした文字を貼り付けてください"); if (!t) return;
      try { const a = JSON.parse(t); if (!Array.isArray(a)) throw 0; save(a); render(); alert("読み込みました（" + a.length + "件）"); } catch (e) { alert("読み込めませんでした。コピーした文字をそのまま貼り付けてください。"); }
    };
    render();
  }
  setup();
})();
