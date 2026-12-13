// プロフィールの選択肢と保存項目。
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
  return {options,fields};
})();
