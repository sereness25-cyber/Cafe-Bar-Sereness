// 会のメンバー向けの項目と、日別に集計してよい項目を分離する。
const NomiProfile = (() => {
  const options = {
    hobbies: ["カラオケ","音楽","映画","アニメ","ゲーム","ボードゲーム","ダーツ","スポーツ観戦","旅行","カフェ巡り","食べ歩き","料理","読書","アウトドア","動物"],
    traits: ["聞き上手","話し好き","人見知り","マイペース","好奇心旺盛","穏やか"],
    style: ["ゆっくり話したい","わいわい派","ゲームで交流","カラオケ好き","どちらでも"],
    tolerance: ["飲まない","少しだけ","ほどほど","強いほう"],
    smoking: ["吸わない","吸う","加熱式のみ"],
    avatar: ["wave","smile","heart","bow","cheer","wait","sleep"]
  };
  function fields(p) {
    return Object.fromEntries(Object.entries(options).map(([key,values]) => [key,
      key === "hobbies" || key === "traits" ?
        values.filter(v => Array.isArray(p[key]) && p[key].includes(v)) :
        values.includes(p[key]) ? p[key] : ""
    ]));
  }
  const publicTags = ["カラオケ好き","わいわい派","ゆっくり話したい","ゲームで交流","初参加者あり"];
  // 公開データには、選択肢の固定文言以外を含めない。
  function summarize(marks, users, tables) {
    const groups = new Map(), result = {};
    for (const {uid,date} of marks) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || users[uid]?.shareMood !== true || users[uid].banned) continue;
      if (!groups.has(date)) groups.set(date,new Set());
      groups.get(date).add(uid);
    }
    for (const [date,ids] of groups) {
      if (ids.size < 3) continue;
      const votes = new Map();
      for (const uid of ids) {
        const p = fields(users[uid]), tags = new Set([p.style]);
        if (p.hobbies.includes("カラオケ")) tags.add("カラオケ好き");
        if (users[uid].firstVisit === true && !tables.some(t => t.date < date && t.st !== "cancelled" && t.uids.includes(uid) && !t.noshow?.includes(uid))) tags.add("初参加者あり");
        for (const tag of tags) votes.set(tag,(votes.get(tag) || 0)+1);
      }
      const tags = publicTags.filter(tag => votes.get(tag) >= 2);
      if (tags.length) result[date] = tags;
    }
    return result;
  }
  return {options,fields,publicTags,summarize};
})();
